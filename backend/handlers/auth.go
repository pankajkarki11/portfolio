package handlers

import (
	"log"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"portfolio-api/middleware"
	"portfolio-api/models"
)

// GoogleAuthInput accepts either "idToken" or "credential" from Google Identity Services.
type GoogleAuthInput struct {
	IDToken    string `json:"idToken"`
	Credential string `json:"credential"`
}

// GetConfig exposes public runtime configuration to the SPA (e.g. Google OAuth Client ID).
func (h *Handler) GetConfig(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"googleClientId": h.GoogleClientID,
		"authConfigured": h.GoogleClientID != "",
	})
}

// GoogleLogin verifies a Google Identity Services ID token and issues a session JWT.
func (h *Handler) GoogleLogin(c *gin.Context) {
	if h.GoogleClientID == "" {
		c.JSON(http.StatusServiceUnavailable, gin.H{
			"error": "Google Sign-In is not configured on the server (set GOOGLE_CLIENT_ID)",
		})
		return
	}

	var input GoogleAuthInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request payload"})
		return
	}

	rawToken := strings.TrimSpace(input.IDToken)
	if rawToken == "" {
		rawToken = strings.TrimSpace(input.Credential)
	}
	if rawToken == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "idToken is required"})
		return
	}

	verifier := h.VerifyIDToken
	if verifier == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Token verifier unavailable"})
		return
	}

	payload, err := verifier(c.Request.Context(), rawToken, h.GoogleClientID)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid Google ID token"})
		return
	}

	emailVerified, _ := payload.Claims["email_verified"].(bool)
	email, _ := payload.Claims["email"].(string)
	email = strings.ToLower(strings.TrimSpace(email))
	if !emailVerified || email == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Google account email must be verified"})
		return
	}

	name, _ := payload.Claims["name"].(string)
	picture, _ := payload.Claims["picture"].(string)

	var isAdmin bool
	if len(h.AdminEmails) > 0 {
		isAdmin = h.AdminEmails[email]
	} else {
		var err error
		isAdmin, err = h.Store.EnsureOrCheckAdmin(c.Request.Context(), email)
		if err != nil {
			log.Printf("ERROR: EnsureOrCheckAdmin failed: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify admin permissions"})
			return
		}
	}

	user := &models.User{
		Sub:     payload.Subject,
		Email:   email,
		Name:    name,
		Picture: picture,
		IsAdmin: isAdmin,
	}

	if err := h.Store.UpsertUser(c.Request.Context(), user); err != nil {
		log.Printf("WARN: UpsertUser failed for %s: %v", email, err)
	}

	tokenString, err := middleware.SignSessionToken(user)
	if err != nil {
		log.Printf("ERROR: SignSessionToken failed: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to issue session token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token": tokenString,
		"user":  user,
	})
}

// GetMe returns the currently authenticated user from the session JWT.
func (h *Handler) GetMe(c *gin.Context) {
	user, ok := middleware.GetUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not authenticated"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"user": user})
}

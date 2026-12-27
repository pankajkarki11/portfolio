package middleware

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"log"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"

	"portfolio-api/models"
)

const userContextKey = "auth_user"

// SessionClaims represents the signed JWT claims for an authenticated session.
type SessionClaims struct {
	Sub     string `json:"sub"`
	Email   string `json:"email"`
	Name    string `json:"name"`
	Picture string `json:"picture"`
	IsAdmin bool   `json:"isAdmin"`
	jwt.RegisteredClaims
}

var (
	secretMu  sync.RWMutex
	jwtSecret []byte
)

// InitJWTSecret initializes the signing secret from JWT_SECRET or generates a secure ephemeral secret.
func InitJWTSecret() {
	secretMu.Lock()
	defer secretMu.Unlock()

	if envSecret := strings.TrimSpace(os.Getenv("JWT_SECRET")); envSecret != "" {
		jwtSecret = []byte(envSecret)
		return
	}

	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		log.Fatalf("failed to generate ephemeral JWT secret: %v", err)
	}
	jwtSecret = []byte(hex.EncodeToString(b))
	log.Println("WARN: JWT_SECRET not set; using ephemeral per-process secret (set JWT_SECRET in production)")
}

func getJWTSecret() []byte {
	secretMu.RLock()
	s := jwtSecret
	secretMu.RUnlock()
	if len(s) == 0 {
		InitJWTSecret()
		secretMu.RLock()
		s = jwtSecret
		secretMu.RUnlock()
	}
	return s
}

// SignSessionToken creates an HS256 JWT for the given authenticated Google user.
func SignSessionToken(u *models.User) (string, error) {
	now := time.Now().UTC()
	claims := SessionClaims{
		Sub:     u.Sub,
		Email:   u.Email,
		Name:    u.Name,
		Picture: u.Picture,
		IsAdmin: u.IsAdmin,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   u.Sub,
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(7 * 24 * time.Hour)),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(getJWTSecret())
}

// ParseSessionToken validates an HS256 session JWT and returns its claims.
func ParseSessionToken(tokenString string) (*SessionClaims, error) {
	claims := &SessionClaims{}
	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
		if token.Method != jwt.SigningMethodHS256 {
			return nil, errors.New("unexpected signing method")
		}
		return getJWTSecret(), nil
	})
	if err != nil || !token.Valid {
		return nil, errors.New("invalid or expired token")
	}
	return claims, nil
}

// GetUser retrieves the authenticated user from the Gin context.
func GetUser(c *gin.Context) (*models.User, bool) {
	val, ok := c.Get(userContextKey)
	if !ok {
		return nil, false
	}
	u, ok := val.(*models.User)
	return u, ok
}

func extractBearerUser(c *gin.Context) (*models.User, bool) {
	authHeader := strings.TrimSpace(c.GetHeader("Authorization"))
	if authHeader == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Authorization header required"})
		c.Abort()
		return nil, false
	}

	parts := strings.SplitN(authHeader, " ", 2)
	if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") || strings.TrimSpace(parts[1]) == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid authorization format"})
		c.Abort()
		return nil, false
	}

	claims, err := ParseSessionToken(strings.TrimSpace(parts[1]))
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired session token"})
		c.Abort()
		return nil, false
	}

	user := &models.User{
		Sub:     claims.Sub,
		Email:   claims.Email,
		Name:    claims.Name,
		Picture: claims.Picture,
		IsAdmin: claims.IsAdmin,
	}
	return user, true
}

// AuthRequired ensures the request carries a valid session JWT.
func AuthRequired() gin.HandlerFunc {
	return func(c *gin.Context) {
		user, ok := extractBearerUser(c)
		if !ok {
			return
		}
		c.Set(userContextKey, user)
		c.Next()
	}
}

// AdminRequired ensures the request carries a valid session JWT belonging to an authorized admin.
func AdminRequired() gin.HandlerFunc {
	return func(c *gin.Context) {
		user, ok := extractBearerUser(c)
		if !ok {
			return
		}
		if !user.IsAdmin {
			c.JSON(http.StatusForbidden, gin.H{"error": "Admin privileges required"})
			c.Abort()
			return
		}
		c.Set(userContextKey, user)
		c.Next()
	}
}

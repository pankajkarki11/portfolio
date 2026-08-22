package handlers

import (
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

type LoginInput struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

func Login(c *gin.Context) {
	var input LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Please provide email and password"})
		return
	}

	expectedEmail := "pankajkarki805@gmail.com"
	expectedPassword := "123456789"

	if input.Email == expectedEmail && input.Password == expectedPassword {
		token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
			"user_id":  1,
			"email":   expectedEmail,
			"role":    "admin",
			"exp":     time.Now().Add(time.Hour * 24 * 7).Unix(),
		})

		tokenString, _ := token.SignedString([]byte(os.Getenv("JWT_SECRET")))

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"token":   tokenString,
			"admin": gin.H{
				"id":    1,
				"email": expectedEmail,
			},
		})
		return
	}

	c.JSON(http.StatusUnauthorized, gin.H{
		"error": "Invalid email or password. Use: pankajkarki805@gmail.com / 123456789",
	})
}
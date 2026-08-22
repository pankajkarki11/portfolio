package main

import (
	"log"
	"net/http"
	"os"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"portfolio-api/handlers"
	"portfolio-api/middleware"
	"portfolio-api/models"
)

func main() {
	godotenv.Load()

	r := gin.Default()

	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "https://*.vercel.app"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Authorization"}
	r.Use(cors.New(config))

	models.ConnectDatabase()

	r.GET("/api/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok", "timestamp": time.Now().Unix()})
	})

	api := r.Group("/api")
	{
		auth := api.Group("/auth")
		{
			auth.POST("/login", handlers.Login)
		}

		api.GET("/projects", handlers.GetProjects)
		api.GET("/blogs", handlers.GetBlogs)

		protected := api.Group("/admin")
		protected.Use(middleware.AuthRequired())
		{
			protected.POST("/projects", handlers.CreateProject)
			protected.PUT("/projects/:id", handlers.UpdateProject)
			protected.DELETE("/projects/:id", handlers.DeleteProject)
			protected.POST("/blogs", handlers.CreateBlog)
			protected.PUT("/blogs/:id", handlers.UpdateBlog)
			protected.DELETE("/blogs/:id", handlers.DeleteBlog)
			protected.POST("/upload", handlers.Upload)
			protected.GET("/stats", handlers.GetStats)
		}
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server running on http://localhost:%s", port)
	log.Printf("API Endpoints:")
	log.Printf("  GET  /api/health")
	log.Printf("  POST /api/auth/login")
	log.Printf("  GET  /api/projects (public)")
	log.Printf("  GET  /api/blogs (public)")
	log.Printf("  POST /api/admin/* (protected)")
	r.Run(":" + port)
}
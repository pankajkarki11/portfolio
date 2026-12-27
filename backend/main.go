package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"portfolio-api/handlers"
	"portfolio-api/middleware"
	"portfolio-api/store"
)

func setupRouter(h *handlers.Handler, staticDir string) *gin.Engine {
	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery())

	allowedOrigins := []string{
		"http://localhost:5173",
		"http://localhost:5174",
		"http://localhost:3000",
		"http://127.0.0.1:5173",
	}
	if extra := strings.TrimSpace(os.Getenv("CORS_ORIGINS")); extra != "" {
		for _, o := range strings.Split(extra, ",") {
			if trimmed := strings.TrimSpace(o); trimmed != "" {
				allowedOrigins = append(allowedOrigins, trimmed)
			}
		}
	}

	corsCfg := cors.Config{
		AllowOrigins:     allowedOrigins,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization", "Accept"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}
	r.Use(cors.New(corsCfg))

	// Serve uploaded files if any
	if h.UploadDir != "" {
		r.Static("/uploads", h.UploadDir)
	}

	api := r.Group("/api")
	{
		api.GET("/health", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{
				"status":    "ok",
				"storage":   h.Store.Mode(),
				"timestamp": time.Now().UTC().Unix(),
			})
		})
		api.GET("/config", h.GetConfig)

		auth := api.Group("/auth")
		{
			auth.POST("/google", h.GoogleLogin)
			auth.GET("/me", middleware.AuthRequired(), h.GetMe)
		}

		api.GET("/projects", h.GetProjects)
		api.GET("/projects/:id", h.GetProject)
		api.GET("/blogs", h.GetBlogs)
		api.GET("/blogs/:id", h.GetBlog)

		protected := api.Group("/admin")
		protected.Use(middleware.AdminRequired())
		{
			protected.POST("/projects", h.CreateProject)
			protected.PUT("/projects/:id", h.UpdateProject)
			protected.DELETE("/projects/:id", h.DeleteProject)
			protected.POST("/blogs", h.CreateBlog)
			protected.PUT("/blogs/:id", h.UpdateBlog)
			protected.DELETE("/blogs/:id", h.DeleteBlog)
			protected.POST("/upload", h.Upload)
			protected.GET("/stats", h.GetStats)
		}
	}

	// Serve built frontend static SPA when STATIC_DIR contains index.html.
	indexPath := ""
	if staticDir != "" {
		candidate := filepath.Join(staticDir, "index.html")
		if info, err := os.Stat(candidate); err == nil && !info.IsDir() {
			indexPath = candidate
		}
	}

	r.NoRoute(func(c *gin.Context) {
		reqPath := c.Request.URL.Path
		if reqPath == "/api" || strings.HasPrefix(reqPath, "/api/") {
			c.JSON(http.StatusNotFound, gin.H{"error": "API endpoint not found"})
			return
		}

		if indexPath == "" {
			c.JSON(http.StatusNotFound, gin.H{"error": "Not found"})
			return
		}

		// Safely resolve requested static file inside staticDir.
		rel := strings.TrimPrefix(filepath.Clean("/"+reqPath), string(filepath.Separator))
		if rel != "" && rel != "." {
			fullPath := filepath.Join(staticDir, rel)
			if info, err := os.Stat(fullPath); err == nil && !info.IsDir() {
				c.File(fullPath)
				return
			}
		}

		// SPA fallback for client-side routes (/, /projects, /blog, /admin, etc.)
		c.File(indexPath)
	})

	return r
}

func main() {
	_ = godotenv.Load()
	middleware.InitJWTSecret()

	ctx := context.Background()
	st := store.NewStore(ctx)
	defer func() {
		if err := st.Close(); err != nil {
			log.Printf("WARN: error closing store: %v", err)
		}
	}()

	h := handlers.NewHandler(st)

	staticDir := strings.TrimSpace(os.Getenv("STATIC_DIR"))
	if staticDir == "" {
		staticDir = "./static"
	}

	r := setupRouter(h, staticDir)

	port := strings.TrimSpace(os.Getenv("PORT"))
	if port == "" {
		port = "8080"
	}

	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           r,
		ReadHeaderTimeout: 10 * time.Second,
	}

	go func() {
		log.Printf("Server listening on :%s (storage=%s, staticDir=%s)", port, st.Mode(), staticDir)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Printf("WARN: server shutdown error: %v", err)
	}
}

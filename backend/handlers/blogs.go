package handlers

import (
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"portfolio-api/middleware"
	"portfolio-api/models"
	"portfolio-api/store"
)

type BlogInput struct {
	Title     string `json:"title" binding:"required"`
	Excerpt   string `json:"excerpt" binding:"required"`
	Content   string `json:"content" binding:"required"`
	Category  string `json:"category"`
	Image     string `json:"image"`
	Author    string `json:"author"`
	Slug      string `json:"slug"`
	Published *bool  `json:"published"`
}

func (h *Handler) GetBlogs(c *gin.Context) {
	blogs, err := h.Store.ListBlogs(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch blogs"})
		return
	}

	category := strings.TrimSpace(c.Query("category"))
	if category != "" {
		filtered := make([]models.Blog, 0, len(blogs))
		for _, b := range blogs {
			if strings.EqualFold(b.Category, category) {
				filtered = append(filtered, b)
			}
		}
		blogs = filtered
	}

	c.JSON(http.StatusOK, blogs)
}

func (h *Handler) GetBlog(c *gin.Context) {
	idOrSlug := strings.TrimSpace(c.Param("id"))
	if idOrSlug == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Blog ID is required"})
		return
	}

	blog, err := h.Store.GetBlog(c.Request.Context(), idOrSlug)
	if err != nil {
		if errors.Is(err, store.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch blog"})
		return
	}
	c.JSON(http.StatusOK, blog)
}

func (h *Handler) CreateBlog(c *gin.Context) {
	var input BlogInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	author := strings.TrimSpace(input.Author)
	if author == "" {
		if user, ok := middleware.GetUser(c); ok && user.Name != "" {
			author = user.Name
		} else {
			author = "Admin"
		}
	}

	published := true
	if input.Published != nil {
		published = *input.Published
	}

	slug := strings.TrimSpace(input.Slug)
	if slug == "" {
		slug = models.Slugify(input.Title)
	}

	blog := &models.Blog{
		Title:     strings.TrimSpace(input.Title),
		Excerpt:   strings.TrimSpace(input.Excerpt),
		Content:   strings.TrimSpace(input.Content),
		Category:  strings.TrimSpace(input.Category),
		Image:     strings.TrimSpace(input.Image),
		Author:    author,
		Slug:      slug,
		Published: published,
	}

	if err := h.Store.CreateBlog(c.Request.Context(), blog); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create blog"})
		return
	}
	c.JSON(http.StatusCreated, blog)
}

func (h *Handler) UpdateBlog(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	if id == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Blog ID is required"})
		return
	}

	var input BlogInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	existing, err := h.Store.GetBlog(c.Request.Context(), id)
	if err != nil {
		if errors.Is(err, store.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch blog"})
		return
	}

	published := existing.Published
	if input.Published != nil {
		published = *input.Published
	}

	updated, err := h.Store.UpdateBlog(c.Request.Context(), existing.ID, &models.Blog{
		Title:     strings.TrimSpace(input.Title),
		Excerpt:   strings.TrimSpace(input.Excerpt),
		Content:   strings.TrimSpace(input.Content),
		Category:  strings.TrimSpace(input.Category),
		Image:     strings.TrimSpace(input.Image),
		Author:    strings.TrimSpace(input.Author),
		Slug:      strings.TrimSpace(input.Slug),
		Published: published,
	})
	if err != nil {
		if errors.Is(err, store.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update blog"})
		return
	}
	c.JSON(http.StatusOK, updated)
}

func (h *Handler) DeleteBlog(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	if id == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Blog ID is required"})
		return
	}

	if err := h.Store.DeleteBlog(c.Request.Context(), id); err != nil {
		if errors.Is(err, store.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete blog"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Blog deleted", "id": id})
}

var (
	safeFilenameRe = regexp.MustCompile(`[^a-zA-Z0-9._-]+`)
	allowedExts    = map[string]bool{
		".jpg":  true,
		".jpeg": true,
		".png":  true,
		".gif":  true,
		".webp": true,
		".svg":  true,
	}
)

const maxUploadBytes = 5 << 20 // 5 MB

func (h *Handler) Upload(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File is required"})
		return
	}
	if file.Size > maxUploadBytes {
		c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "File exceeds 5MB limit"})
		return
	}

	base := filepath.Base(file.Filename)
	ext := strings.ToLower(filepath.Ext(base))
	if !allowedExts[ext] {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Unsupported file type (allowed: jpg, jpeg, png, gif, webp, svg)"})
		return
	}

	cleanName := safeFilenameRe.ReplaceAllString(base, "-")
	filename := fmt.Sprintf("%d-%s", time.Now().Unix(), cleanName)

	if err := os.MkdirAll(h.UploadDir, 0o755); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to prepare upload directory"})
		return
	}

	dst := filepath.Join(h.UploadDir, filename)
	if err := c.SaveUploadedFile(file, dst); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"url":      "/uploads/" + filename,
		"filename": filename,
	})
}

func (h *Handler) GetStats(c *gin.Context) {
	projectCount, blogCount, err := h.Store.CountStats(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch stats"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"projects": projectCount,
		"blogs":    blogCount,
		"storage":  h.Store.Mode(),
	})
}

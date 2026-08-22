package handlers

import (
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"portfolio-api/models"
)

type BlogInput struct {
	Title    string  `json:"title" binding:"required"`
	Excerpt string  `json:"excerpt" binding:"required"`
	Content string  `json:"content" binding:"required"`
	Category string  `json:"category"`
	Image   string  `json:"image"`
	Slug    string  `json:"slug"`
}

func GetBlogs(c *gin.Context) {
	if models.DB != nil {
		var blogs []models.Blog
		models.DB.Order("created_at DESC").Find(&blogs)
		c.JSON(http.StatusOK, blogs)
		return
	}
	c.JSON(http.StatusOK, mockblogs)
}

func GetBlog(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	
	if models.DB != nil {
		var blog models.Blog
		if err := models.DB.First(&blog, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
			return
		}
		words := len(strings.Fields(blog.Content))
		readTime := (words / 200) + 1
		c.JSON(http.StatusOK, gin.H{
			"id":        blog.ID,
			"title":     blog.Title,
			"excerpt":   blog.Excerpt,
			"content":   blog.Content,
			"category":  blog.Category,
			"image":     blog.Image,
			"author":    blog.Author,
			"date":      blog.CreatedAt.Format("Jan 2, 2006"),
			"readTime":  fmt.Sprintf("%d min read", readTime),
		})
		return
	}
	
	for _, b := range mockblogs {
		if uint(id) == b.ID {
			words := len(strings.Fields(b.Content))
			readTime := (words / 200) + 1
			c.JSON(http.StatusOK, gin.H{
				"id":        b.ID,
				"title":     b.Title,
				"excerpt":   b.Excerpt,
				"content":   b.Content,
				"category":  b.Category,
				"image":     b.Image,
				"author":    b.Author,
				"date":      b.CreatedAt.Format("Jan 2, 2006"),
				"readTime":  fmt.Sprintf("%d min read", readTime),
			})
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
}

func CreateBlog(c *gin.Context) {
	var input BlogInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	blog := models.Blog{
		Title:    input.Title,
		Excerpt: input.Excerpt,
		Content: input.Content,
		Category: input.Category,
		Image:   input.Image,
		Author:  "Admin",
		Slug:    input.Slug,
	}

	if blog.Slug == "" {
		blog.Slug = strings.ToLower(strings.ReplaceAll(blog.Title, " ", "-"))
	}

	if models.DB != nil {
		if err := models.DB.Create(&blog).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create blog"})
			return
		}
		c.JSON(http.StatusCreated, blog)
		return
	}

	blog.ID = uint(len(mockblogs) + 1)
	mockblogs = append(mockblogs, blog)
	c.JSON(http.StatusCreated, blog)
}

func UpdateBlog(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	
	var input BlogInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if models.DB != nil {
		var blog models.Blog
		if err := models.DB.First(&blog, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
			return
		}
		blog.Title = input.Title
		blog.Excerpt = input.Excerpt
		blog.Content = input.Content
		blog.Category = input.Category
		blog.Image = input.Image
		blog.Slug = input.Slug
		models.DB.Save(&blog)
		c.JSON(http.StatusOK, blog)
		return
	}

	for i, b := range mockblogs {
		if uint(id) == b.ID {
			mockblogs[i].Title = input.Title
			mockblogs[i].Excerpt = input.Excerpt
			mockblogs[i].Content = input.Content
			mockblogs[i].Category = input.Category
			mockblogs[i].Image = input.Image
			mockblogs[i].Slug = input.Slug
			c.JSON(http.StatusOK, mockblogs[i])
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
}

func DeleteBlog(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	
	if models.DB != nil {
		if err := models.DB.Delete(&models.Blog{}, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "Blog deleted"})
		return
	}

	for i, b := range mockblogs {
		if uint(id) == b.ID {
			mockblogs = append(mockblogs[:i], mockblogs[i+1:]...)
			c.JSON(http.StatusOK, gin.H{"message": "Blog deleted"})
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "Blog not found"})
}

func Upload(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File required"})
		return
	}

	filename := fmt.Sprintf("%d-%s", time.Now().Unix(), file.Filename)

	if err := c.SaveUploadedFile(file, "uploads/"+filename); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"url":      "/uploads/" + filename,
		"filename": filename,
	})
}

func GetStats(c *gin.Context) {
	var projectCount int64
	var blogCount int64
	
	if models.DB != nil {
		models.DB.Model(&models.Project{}).Count(&projectCount)
		models.DB.Model(&models.Blog{}).Count(&blogCount)
	} else {
		projectCount = int64(len(mockProjects))
		blogCount = int64(len(mockblogs))
	}
	
	c.JSON(http.StatusOK, gin.H{
		"projects": projectCount,
		"blogs":    blogCount,
	})
}
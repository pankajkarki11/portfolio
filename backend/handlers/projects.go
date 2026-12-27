package handlers

import (
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"portfolio-api/models"
	"portfolio-api/store"
)

type ProjectInput struct {
	Title       string   `json:"title" binding:"required"`
	Description string   `json:"description" binding:"required"`
	Category    string   `json:"category" binding:"required"`
	Year        string   `json:"year"`
	TechStack   []string `json:"techStack"`
	Image       string   `json:"image"`
	Link        string   `json:"link"`
	Github      string   `json:"github"`
	Featured    bool     `json:"featured"`
}

func (h *Handler) GetProjects(c *gin.Context) {
	projects, err := h.Store.ListProjects(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch projects"})
		return
	}

	category := strings.TrimSpace(c.Query("category"))
	featuredParam := strings.TrimSpace(c.Query("featured"))
	if category != "" || featuredParam != "" {
		filtered := make([]models.Project, 0, len(projects))
		for _, p := range projects {
			if category != "" && !strings.EqualFold(p.Category, category) {
				continue
			}
			if featuredParam == "true" && !p.Featured {
				continue
			}
			filtered = append(filtered, p)
		}
		projects = filtered
	}

	c.JSON(http.StatusOK, projects)
}

func (h *Handler) GetProject(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	if id == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project ID is required"})
		return
	}

	project, err := h.Store.GetProject(c.Request.Context(), id)
	if err != nil {
		if errors.Is(err, store.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch project"})
		return
	}
	c.JSON(http.StatusOK, project)
}

func (h *Handler) CreateProject(c *gin.Context) {
	var input ProjectInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	year := strings.TrimSpace(input.Year)
	if year == "" {
		year = strconv.Itoa(time.Now().UTC().Year())
	}

	tech := input.TechStack
	if tech == nil {
		tech = []string{}
	}

	project := &models.Project{
		Title:       strings.TrimSpace(input.Title),
		Description: strings.TrimSpace(input.Description),
		Category:    strings.TrimSpace(input.Category),
		Year:        year,
		TechStack:   tech,
		Image:       strings.TrimSpace(input.Image),
		Link:        strings.TrimSpace(input.Link),
		Github:      strings.TrimSpace(input.Github),
		Featured:    input.Featured,
	}

	if err := h.Store.CreateProject(c.Request.Context(), project); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create project"})
		return
	}
	c.JSON(http.StatusCreated, project)
}

func (h *Handler) UpdateProject(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	if id == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project ID is required"})
		return
	}

	var input ProjectInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tech := input.TechStack
	if tech == nil {
		tech = []string{}
	}

	updated, err := h.Store.UpdateProject(c.Request.Context(), id, &models.Project{
		Title:       strings.TrimSpace(input.Title),
		Description: strings.TrimSpace(input.Description),
		Category:    strings.TrimSpace(input.Category),
		Year:        strings.TrimSpace(input.Year),
		TechStack:   tech,
		Image:       strings.TrimSpace(input.Image),
		Link:        strings.TrimSpace(input.Link),
		Github:      strings.TrimSpace(input.Github),
		Featured:    input.Featured,
	})
	if err != nil {
		if errors.Is(err, store.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update project"})
		return
	}
	c.JSON(http.StatusOK, updated)
}

func (h *Handler) DeleteProject(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	if id == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project ID is required"})
		return
	}

	if err := h.Store.DeleteProject(c.Request.Context(), id); err != nil {
		if errors.Is(err, store.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete project"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Project deleted", "id": id})
}

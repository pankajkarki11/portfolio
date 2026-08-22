package handlers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"portfolio-api/models"
)

type ProjectInput struct {
	Title       string   `json:"title" binding:"required"`
	Description string   `json:"description" binding:"required"`
	Category    string   `json:"category" binding:"required"`
	TechStack   []string `json:"techStack"`
	Image       string   `json:"image"`
	Link        string   `json:"link"`
	Github      string   `json:"github"`
	Featured   bool      `json:"featured"`
}

func GetProjects(c *gin.Context) {
	if models.DB != nil {
		var projects []models.Project
		models.DB.Order("created_at DESC").Find(&projects)
		c.JSON(http.StatusOK, projects)
		return
	}
	c.JSON(http.StatusOK, mockProjects)
}

func GetProject(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if models.DB != nil {
		var project models.Project
		if err := models.DB.First(&project, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusOK, project)
		return
	}
	for _, p := range mockProjects {
		if uint(id) == p.ID {
			c.JSON(http.StatusOK, p)
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
}

func CreateProject(c *gin.Context) {
	var input ProjectInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	project := models.Project{
		Title:       input.Title,
		Description: input.Description,
		Category:    input.Category,
		TechStack:   input.TechStack,
		Image:       input.Image,
		Link:        input.Link,
		Github:      input.Github,
		Featured:    input.Featured,
	}

	if models.DB != nil {
		if err := models.DB.Create(&project).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create project"})
			return
		}
		c.JSON(http.StatusCreated, project)
		return
	}

	mockProjects = append(mockProjects, project)
	c.JSON(http.StatusCreated, project)
}

func UpdateProject(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	
	var input ProjectInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if models.DB != nil {
		var project models.Project
		if err := models.DB.First(&project, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		project.Title = input.Title
		project.Description = input.Description
		project.Category = input.Category
		project.TechStack = input.TechStack
		project.Image = input.Image
		project.Link = input.Link
		project.Github = input.Github
		project.Featured = input.Featured
		models.DB.Save(&project)
		c.JSON(http.StatusOK, project)
		return
	}

	for i, p := range mockProjects {
		if uint(id) == p.ID {
			mockProjects[i].Title = input.Title
			mockProjects[i].Description = input.Description
			mockProjects[i].Category = input.Category
			mockProjects[i].TechStack = input.TechStack
			mockProjects[i].Image = input.Image
			mockProjects[i].Link = input.Link
			mockProjects[i].Github = input.Github
			mockProjects[i].Featured = input.Featured
			c.JSON(http.StatusOK, mockProjects[i])
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
}

func DeleteProject(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	
	if models.DB != nil {
		if err := models.DB.Delete(&models.Project{}, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "Project deleted"})
		return
	}

	for i, p := range mockProjects {
		if uint(id) == p.ID {
			mockProjects = append(mockProjects[:i], mockProjects[i+1:]...)
			c.JSON(http.StatusOK, gin.H{"message": "Project deleted"})
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
}
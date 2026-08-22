package handlers

import (
	"time"

	"portfolio-api/models"
)

var mockProjects = []models.Project{
	{
		Title:       "E-Commerce Platform",
		Description: "A full-featured online store with cart, checkout, and payment integration.",
		Category:    "Web App",
		TechStack:   []string{"React", "Node.js", "PostgreSQL", "Stripe"},
		Image:      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop",
		Featured:   true,
	},
	{
		Title:       "Task Manager App",
		Description: "Productivity app with drag-and-drop boards, team collaboration, and notifications.",
		Category:    "Mobile App",
		TechStack:   []string{"React Native", "Firebase", "Redux"},
		Image:      "https://images.unsplash.com/photo-1611224923853-80b023f02d6d?w=600&h=400&fit=crop",
		Featured:   true,
	},
	{
		Title:       "Portfolio Website",
		Description: "Modern portfolio with animations, blog integration, and admin dashboard.",
		Category:    "Web App",
		TechStack:   []string{"React", "TailwindCSS", "Golang"},
		Image:      "https://images.unsplash.com/photo-1467232004584-a241de8b5d5d?w=600&h=400&fit=crop",
	},
	{
		Title:       "Weather Dashboard",
		Description: "Real-time weather tracking with forecasts, maps, and historical data.",
		Category:    "Dashboard",
		TechStack:   []string{"React", "OpenWeather API", "Chart.js"},
		Image:      "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=600&h=400&fit=crop",
	},
	{
		Title:       "Social Media App",
		Description: "Full social platform with posts, likes, comments, and real-time messaging.",
		Category:    "Mobile App",
		TechStack:   []string{"React Native", "Socket.io", "MongoDB"},
		Image:      "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&h=400&fit=crop",
		Featured:   true,
	},
	{
		Title:       "Analytics Dashboard",
		Description: "Business intelligence tool with customizable reports and data visualization.",
		Category:    "Dashboard",
		TechStack:   []string{"React", "D3.js", "Python"},
		Image:      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop",
	},
}

var mockblogs = []models.Blog{
	{
		Title:     "Getting Started with React and TypeScript",
		Excerpt:   "Learn how to set up a modern React project with TypeScript and best practices.",
		Content:   "React with TypeScript provides excellent developer experience and helps catch errors early.",
		Category:  "Tutorial",
		Image:    "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=400&fit=crop",
		Author:    "Admin",
		Slug:      "getting-started-react-typescript",
	},
	{
		Title:     "Building Modern UIs with TailwindCSS",
		Excerpt:   "Discover how to create beautiful, responsive interfaces using TailwindCSS.",
		Content:   "TailwindCSS is a utility-first CSS framework that allows you to build custom designs.",
		Category:  "Design",
		Image:    "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=600&h=400&fit=crop",
		Author:    "Admin",
		Slug:      "modern-uis-tailwindcss",
	},
	{
		Title:     "REST API Design Best Practices",
		Excerpt:   "Learn how to design RESTful APIs that are scalable and easy to maintain.",
		Content:   "A well-designed API is crucial for your application's success.",
		Category:  "Backend",
		Image:    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop",
		Author:    "Admin",
		Slug:      "rest-api-best-practices",
	},
	{
		Title:     "Getting Started with Golang",
		Excerpt:   "A beginner-friendly guide to learning Golang for backend development.",
		Content:   "Go is a powerful language for building fast and efficient backends.",
		Category:  "Backend",
		Image:    "https://images.unsplash.com/photo-1550439062-609e1531270e?w=600&h=400&fit=crop",
		Author:    "Admin",
		Slug:      "getting-started-golang",
	},
}

func getCurrentTime() time.Time {
	return time.Now()
}
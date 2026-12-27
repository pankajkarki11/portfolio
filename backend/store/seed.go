package store

import (
	"time"

	"portfolio-api/models"
)

// DefaultProjects returns the initial portfolio projects used to seed an empty database.
func DefaultProjects() []models.Project {
	base := time.Date(2025, 1, 15, 10, 0, 0, 0, time.UTC)
	return []models.Project{
		{
			ID:          "proj-1",
			Title:       "E-Commerce Platform",
			Description: "A full-featured online store with cart, checkout, inventory management, and Stripe payment integration.",
			Category:    "Web App",
			Year:        "2025",
			TechStack:   []string{"React", "TypeScript", "Go", "Firestore", "Stripe"},
			Image:       "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=500&fit=crop",
			Link:        "https://example.com/ecommerce",
			Github:      "https://github.com",
			Featured:    true,
			CreatedAt:   base.AddDate(0, 5, 0),
			UpdatedAt:   base.AddDate(0, 5, 0),
		},
		{
			ID:          "proj-2",
			Title:       "Task Manager App",
			Description: "Collaborative productivity workspace with drag-and-drop boards, team permissions, and real-time notifications.",
			Category:    "Mobile App",
			Year:        "2025",
			TechStack:   []string{"React Native", "Firebase", "TypeScript"},
			Image:       "https://images.unsplash.com/photo-1611224923853-80b023f02d6d?w=800&h=500&fit=crop",
			Link:        "https://example.com/tasks",
			Github:      "https://github.com",
			Featured:    true,
			CreatedAt:   base.AddDate(0, 4, 0),
			UpdatedAt:   base.AddDate(0, 4, 0),
		},
		{
			ID:          "proj-3",
			Title:       "Portfolio & Editorial CMS",
			Description: "Cloud-native portfolio with editorial typography, blog publishing, Google Sign-In, and Native Firestore persistence.",
			Category:    "Web App",
			Year:        "2025",
			TechStack:   []string{"React", "TailwindCSS", "Go", "Cloud Run"},
			Image:       "https://images.unsplash.com/photo-1467232004584-a241de8b5d5d?w=800&h=500&fit=crop",
			Link:        "https://example.com/portfolio",
			Github:      "https://github.com",
			Featured:    true,
			CreatedAt:   base.AddDate(0, 3, 0),
			UpdatedAt:   base.AddDate(0, 3, 0),
		},
		{
			ID:          "proj-4",
			Title:       "Weather Intelligence Dashboard",
			Description: "Real-time meteorological tracking with multi-day forecasts, interactive radar maps, and historical climate charts.",
			Category:    "Dashboard",
			Year:        "2024",
			TechStack:   []string{"React", "OpenWeather API", "Chart.js"},
			Image:       "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=800&h=500&fit=crop",
			Link:        "https://example.com/weather",
			Github:      "https://github.com",
			Featured:    false,
			CreatedAt:   base.AddDate(0, 2, 0),
			UpdatedAt:   base.AddDate(0, 2, 0),
		},
		{
			ID:          "proj-5",
			Title:       "Social Community Platform",
			Description: "Full social platform featuring feeds, reactions, threaded discussions, and low-latency direct messaging.",
			Category:    "Mobile App",
			Year:        "2024",
			TechStack:   []string{"React Native", "WebSockets", "Go"},
			Image:       "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&h=500&fit=crop",
			Link:        "https://example.com/social",
			Github:      "https://github.com",
			Featured:    false,
			CreatedAt:   base.AddDate(0, 1, 0),
			UpdatedAt:   base.AddDate(0, 1, 0),
		},
		{
			ID:          "proj-6",
			Title:       "Analytics & BI Studio",
			Description: "Business intelligence suite with customizable KPI boards, funnel exploration, and automated CSV/PDF exports.",
			Category:    "Dashboard",
			Year:        "2024",
			TechStack:   []string{"React", "D3.js", "Python", "BigQuery"},
			Image:       "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop",
			Link:        "https://example.com/analytics",
			Github:      "https://github.com",
			Featured:    false,
			CreatedAt:   base,
			UpdatedAt:   base,
		},
	}
}

// DefaultBlogs returns the initial blog posts used to seed an empty database.
func DefaultBlogs() []models.Blog {
	base := time.Date(2025, 2, 10, 9, 0, 0, 0, time.UTC)
	blogs := []models.Blog{
		{
			ID:       "blog-1",
			Title:    "Getting Started with React and TypeScript",
			Excerpt:  "Learn how to set up a modern React project with strict TypeScript types and maintainable component patterns.",
			Content:  "React paired with TypeScript gives teams fast feedback loops and strong contracts across components and API boundaries. Start by enabling strict mode in tsconfig, modeling your API payloads explicitly, and keeping state transitions predictable. When your types mirror the backend contract, refactoring becomes safe and effortless.",
			Category: "Tutorial",
			Image:    "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=500&fit=crop",
			Author:   "Pankaj Karki",
			Slug:     "getting-started-react-typescript",
			Published: true,
			CreatedAt: base.AddDate(0, 3, 0),
			UpdatedAt: base.AddDate(0, 3, 0),
		},
		{
			ID:       "blog-2",
			Title:    "Building Modern UIs with TailwindCSS",
			Excerpt:  "Discover how to craft responsive, cohesive interfaces with utility-first styling and disciplined spacing scales.",
			Content:  "TailwindCSS shines when paired with a deliberate design token system. Define a small palette of surface, ink, and accent colors, keep typography scales tight, and design mobile-first layouts at 375px before scaling up to desktop. Utility classes let you iterate quickly without accumulating dead CSS.",
			Category: "Design",
			Image:    "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800&h=500&fit=crop",
			Author:   "Pankaj Karki",
			Slug:     "modern-uis-tailwindcss",
			Published: true,
			CreatedAt: base.AddDate(0, 2, 0),
			UpdatedAt: base.AddDate(0, 2, 0),
		},
		{
			ID:       "blog-3",
			Title:    "REST API Design Best Practices",
			Excerpt:  "Practical principles for designing predictable, secure, and evolvable RESTful APIs in production.",
			Content:  "A great REST API is boring in the best way: consistent camelCase JSON schemas, accurate HTTP status codes, strict input validation, and clear error payloads. Protect mutating endpoints with verified identity tokens, never leak internals in error messages, and keep health and config endpoints lightweight.",
			Category: "Backend",
			Image:    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=500&fit=crop",
			Author:   "Pankaj Karki",
			Slug:     "rest-api-best-practices",
			Published: true,
			CreatedAt: base.AddDate(0, 1, 0),
			UpdatedAt: base.AddDate(0, 1, 0),
		},
		{
			ID:       "blog-4",
			Title:    "Shipping Go Services to Google Cloud Run",
			Excerpt:  "A concise guide to packaging Go APIs and static SPAs into a single container backed by Native Firestore.",
			Content:  "Go compiles to a single static binary with tiny memory overhead, making it ideal for serverless containers on Cloud Run. Combine a multi-stage Dockerfile that builds your frontend bundle and Go binary, serve static assets with an SPA fallback, and use Application Default Credentials to talk to Native Firestore with zero secret keys in your repository.",
			Category: "Backend",
			Image:    "https://images.unsplash.com/photo-1550439062-609e1531270e?w=800&h=500&fit=crop",
			Author:   "Pankaj Karki",
			Slug:     "shipping-go-services-cloud-run",
			Published: true,
			CreatedAt: base,
			UpdatedAt: base,
		},
	}
	for i := range blogs {
		blogs[i].Enrich()
	}
	return blogs
}

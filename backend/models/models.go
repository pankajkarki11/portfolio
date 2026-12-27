package models

import (
	"fmt"
	"regexp"
	"strings"
	"time"
)

// Project represents a portfolio project stored in Firestore or memory.
type Project struct {
	ID          string    `json:"id" firestore:"id"`
	Title       string    `json:"title" firestore:"title"`
	Description string    `json:"description" firestore:"description"`
	Category    string    `json:"category" firestore:"category"`
	Year        string    `json:"year" firestore:"year"`
	TechStack   []string  `json:"techStack" firestore:"techStack"`
	Image       string    `json:"image" firestore:"image"`
	Link        string    `json:"link" firestore:"link"`
	Github      string    `json:"github" firestore:"github"`
	Featured    bool      `json:"featured" firestore:"featured"`
	CreatedAt   time.Time `json:"createdAt" firestore:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt" firestore:"updatedAt"`
}

// Blog represents a blog post stored in Firestore or memory.
type Blog struct {
	ID        string    `json:"id" firestore:"id"`
	Title     string    `json:"title" firestore:"title"`
	Excerpt   string    `json:"excerpt" firestore:"excerpt"`
	Content   string    `json:"content" firestore:"content"`
	Category  string    `json:"category" firestore:"category"`
	Image     string    `json:"image" firestore:"image"`
	Author    string    `json:"author" firestore:"author"`
	Slug      string    `json:"slug" firestore:"slug"`
	Date      string    `json:"date" firestore:"-"`
	ReadTime  string    `json:"readTime" firestore:"-"`
	Published bool      `json:"published" firestore:"published"`
	CreatedAt time.Time `json:"createdAt" firestore:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt" firestore:"updatedAt"`
}

// Enrich computes derived presentation fields (date, readTime) on a Blog.
func (b *Blog) Enrich() {
	t := b.CreatedAt
	if t.IsZero() {
		t = time.Now().UTC()
	}
	b.Date = t.Format("Jan 2, 2006")
	words := len(strings.Fields(b.Content))
	minutes := (words / 200) + 1
	b.ReadTime = fmt.Sprintf("%d min read", minutes)
}

// User represents an authenticated Google account user.
type User struct {
	Sub         string    `json:"sub" firestore:"sub"`
	Email       string    `json:"email" firestore:"email"`
	Name        string    `json:"name" firestore:"name"`
	Picture     string    `json:"picture" firestore:"picture"`
	IsAdmin     bool      `json:"isAdmin" firestore:"isAdmin"`
	LastLoginAt time.Time `json:"-" firestore:"lastLoginAt"`
}

// AdminRecord tracks bootstrapped admin emails in Firestore.
type AdminRecord struct {
	Email     string    `firestore:"email"`
	CreatedAt time.Time `firestore:"createdAt"`
}

var nonAlnumRe = regexp.MustCompile(`[^a-z0-9]+`)

// Slugify converts a title into a URL-safe lowercase slug.
func Slugify(s string) string {
	slug := strings.ToLower(strings.TrimSpace(s))
	slug = nonAlnumRe.ReplaceAllString(slug, "-")
	slug = strings.Trim(slug, "-")
	if slug == "" {
		return fmt.Sprintf("post-%d", time.Now().Unix())
	}
	return slug
}

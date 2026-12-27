package store

import (
	"context"
	"errors"
	"log"
	"os"
	"strings"
	"time"

	"portfolio-api/models"
)

// ErrNotFound is returned when a requested document does not exist.
var ErrNotFound = errors.New("not found")

// Store defines the persistence interface backed by Cloud Firestore or in-memory fallback.
type Store interface {
	Mode() string
	ListProjects(ctx context.Context) ([]models.Project, error)
	GetProject(ctx context.Context, id string) (*models.Project, error)
	CreateProject(ctx context.Context, p *models.Project) error
	UpdateProject(ctx context.Context, id string, p *models.Project) (*models.Project, error)
	DeleteProject(ctx context.Context, id string) error

	ListBlogs(ctx context.Context) ([]models.Blog, error)
	GetBlog(ctx context.Context, idOrSlug string) (*models.Blog, error)
	CreateBlog(ctx context.Context, b *models.Blog) error
	UpdateBlog(ctx context.Context, id string, b *models.Blog) (*models.Blog, error)
	DeleteBlog(ctx context.Context, id string) error

	CountStats(ctx context.Context) (projects int64, blogs int64, err error)

	UpsertUser(ctx context.Context, u *models.User) error
	EnsureOrCheckAdmin(ctx context.Context, email string) (bool, error)

	Close() error
}

// NewStore initializes a Native Firestore store when GCP credentials/project are available,
// or falls back cleanly to a thread-safe in-memory store seeded with default portfolio data.
func NewStore(ctx context.Context) Store {
	if strings.EqualFold(os.Getenv("STORAGE_MODE"), "memory") {
		log.Println("INFO: STORAGE_MODE=memory set; using in-memory store")
		return NewMemoryStore()
	}

	projectID := firstNonEmpty(
		os.Getenv("GOOGLE_CLOUD_PROJECT"),
		os.Getenv("GCP_PROJECT"),
		os.Getenv("FIRESTORE_PROJECT_ID"),
	)
	databaseID := os.Getenv("FIRESTORE_DATABASE_ID")

	// Try connecting to Firestore with a bounded timeout so local dev without GCP
	// credentials never hangs at startup.
	initCtx, cancel := context.WithTimeout(ctx, 6*time.Second)
	defer cancel()

	fs, err := NewFirestoreStore(initCtx, projectID, databaseID)
	if err != nil {
		log.Printf("WARN: Firestore unavailable (%v); falling back to seeded in-memory store", err)
		return NewMemoryStore()
	}

	log.Printf("INFO: Connected to Native Firestore (project=%s, database=%s)", fs.projectID, fs.databaseID)
	if err := fs.SeedIfEmpty(initCtx); err != nil {
		log.Printf("WARN: Firestore seed check failed: %v", err)
	}
	return fs
}

func firstNonEmpty(vals ...string) string {
	for _, v := range vals {
		if strings.TrimSpace(v) != "" {
			return strings.TrimSpace(v)
		}
	}
	return ""
}

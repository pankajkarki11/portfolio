package store

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"sort"
	"strings"
	"sync"
	"time"

	"portfolio-api/models"
)

// MemoryStore is a thread-safe in-memory implementation of Store used for local dev and tests.
type MemoryStore struct {
	mu       sync.RWMutex
	projects map[string]models.Project
	blogs    map[string]models.Blog
	users    map[string]models.User
	admins   map[string]models.AdminRecord
}

// NewMemoryStore creates a MemoryStore pre-seeded with default projects and blogs.
func NewMemoryStore() *MemoryStore {
	m := &MemoryStore{
		projects: make(map[string]models.Project),
		blogs:    make(map[string]models.Blog),
		users:    make(map[string]models.User),
		admins:   make(map[string]models.AdminRecord),
	}
	for _, p := range DefaultProjects() {
		m.projects[p.ID] = p
	}
	for _, b := range DefaultBlogs() {
		m.blogs[b.ID] = b
	}
	return m
}

func (m *MemoryStore) Mode() string { return "memory" }

func (m *MemoryStore) Close() error { return nil }

func generateID(prefix string) string {
	b := make([]byte, 8)
	_, _ = rand.Read(b)
	return prefix + "-" + hex.EncodeToString(b)
}

func (m *MemoryStore) ListProjects(_ context.Context) ([]models.Project, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()

	out := make([]models.Project, 0, len(m.projects))
	for _, p := range m.projects {
		if p.TechStack == nil {
			p.TechStack = []string{}
		}
		out = append(out, p)
	}
	sort.Slice(out, func(i, j int) bool {
		return out[i].CreatedAt.After(out[j].CreatedAt)
	})
	return out, nil
}

func (m *MemoryStore) GetProject(_ context.Context, id string) (*models.Project, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()

	p, ok := m.projects[id]
	if !ok {
		return nil, ErrNotFound
	}
	if p.TechStack == nil {
		p.TechStack = []string{}
	}
	return &p, nil
}

func (m *MemoryStore) CreateProject(_ context.Context, p *models.Project) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	now := time.Now().UTC()
	if p.ID == "" {
		p.ID = generateID("proj")
	}
	if p.TechStack == nil {
		p.TechStack = []string{}
	}
	if p.CreatedAt.IsZero() {
		p.CreatedAt = now
	}
	p.UpdatedAt = now
	m.projects[p.ID] = *p
	return nil
}

func (m *MemoryStore) UpdateProject(_ context.Context, id string, p *models.Project) (*models.Project, error) {
	m.mu.Lock()
	defer m.mu.Unlock()

	existing, ok := m.projects[id]
	if !ok {
		return nil, ErrNotFound
	}
	existing.Title = p.Title
	existing.Description = p.Description
	existing.Category = p.Category
	if p.Year != "" {
		existing.Year = p.Year
	}
	if p.TechStack == nil {
		existing.TechStack = []string{}
	} else {
		existing.TechStack = p.TechStack
	}
	existing.Image = p.Image
	existing.Link = p.Link
	existing.Github = p.Github
	existing.Featured = p.Featured
	existing.UpdatedAt = time.Now().UTC()

	m.projects[id] = existing
	return &existing, nil
}

func (m *MemoryStore) DeleteProject(_ context.Context, id string) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if _, ok := m.projects[id]; !ok {
		return ErrNotFound
	}
	delete(m.projects, id)
	return nil
}

func (m *MemoryStore) ListBlogs(_ context.Context) ([]models.Blog, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()

	out := make([]models.Blog, 0, len(m.blogs))
	for _, b := range m.blogs {
		b.Enrich()
		out = append(out, b)
	}
	sort.Slice(out, func(i, j int) bool {
		return out[i].CreatedAt.After(out[j].CreatedAt)
	})
	return out, nil
}

func (m *MemoryStore) GetBlog(_ context.Context, idOrSlug string) (*models.Blog, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()

	if b, ok := m.blogs[idOrSlug]; ok {
		b.Enrich()
		return &b, nil
	}
	for _, b := range m.blogs {
		if b.Slug == idOrSlug {
			b.Enrich()
			return &b, nil
		}
	}
	return nil, ErrNotFound
}

func (m *MemoryStore) CreateBlog(_ context.Context, b *models.Blog) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	now := time.Now().UTC()
	if b.ID == "" {
		b.ID = generateID("blog")
	}
	if b.Slug == "" {
		b.Slug = models.Slugify(b.Title)
	}
	if b.Author == "" {
		b.Author = "Admin"
	}
	if b.CreatedAt.IsZero() {
		b.CreatedAt = now
	}
	b.UpdatedAt = now
	b.Enrich()
	m.blogs[b.ID] = *b
	return nil
}

func (m *MemoryStore) UpdateBlog(_ context.Context, id string, b *models.Blog) (*models.Blog, error) {
	m.mu.Lock()
	defer m.mu.Unlock()

	existing, ok := m.blogs[id]
	if !ok {
		return nil, ErrNotFound
	}
	existing.Title = b.Title
	existing.Excerpt = b.Excerpt
	existing.Content = b.Content
	existing.Category = b.Category
	existing.Image = b.Image
	if strings.TrimSpace(b.Slug) != "" {
		existing.Slug = strings.TrimSpace(b.Slug)
	}
	if strings.TrimSpace(b.Author) != "" {
		existing.Author = strings.TrimSpace(b.Author)
	}
	existing.Published = b.Published
	existing.UpdatedAt = time.Now().UTC()
	existing.Enrich()

	m.blogs[id] = existing
	return &existing, nil
}

func (m *MemoryStore) DeleteBlog(_ context.Context, id string) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if _, ok := m.blogs[id]; !ok {
		return ErrNotFound
	}
	delete(m.blogs, id)
	return nil
}

func (m *MemoryStore) CountStats(_ context.Context) (int64, int64, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	return int64(len(m.projects)), int64(len(m.blogs)), nil
}

func (m *MemoryStore) UpsertUser(_ context.Context, u *models.User) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	u.LastLoginAt = time.Now().UTC()
	key := strings.ToLower(strings.TrimSpace(u.Email))
	if key == "" {
		key = u.Sub
	}
	m.users[key] = *u
	return nil
}

func (m *MemoryStore) EnsureOrCheckAdmin(_ context.Context, email string) (bool, error) {
	m.mu.Lock()
	defer m.mu.Unlock()

	norm := strings.ToLower(strings.TrimSpace(email))
	if norm == "" {
		return false, nil
	}
	if len(m.admins) == 0 {
		m.admins[norm] = models.AdminRecord{
			Email:     norm,
			CreatedAt: time.Now().UTC(),
		}
		return true, nil
	}
	_, ok := m.admins[norm]
	return ok, nil
}

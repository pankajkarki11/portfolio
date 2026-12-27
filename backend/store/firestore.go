package store

import (
	"context"
	"fmt"
	"strings"
	"time"

	"cloud.google.com/go/firestore"
	"google.golang.org/api/iterator"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"

	"portfolio-api/models"
)

const (
	colProjects = "projects"
	colBlogs    = "blogs"
	colUsers    = "users"
	colAdmins   = "admins"
)

// FirestoreStore implements Store using Google Cloud Native Firestore.
type FirestoreStore struct {
	client     *firestore.Client
	projectID  string
	databaseID string
}

// NewFirestoreStore creates and verifies a Native Firestore client.
func NewFirestoreStore(ctx context.Context, projectID, databaseID string) (*FirestoreStore, error) {
	if projectID == "" {
		projectID = firestore.DetectProjectID
	}
	if databaseID == "" {
		databaseID = firestore.DefaultDatabaseID
	}

	client, err := firestore.NewClientWithDatabase(ctx, projectID, databaseID)
	if err != nil {
		return nil, fmt.Errorf("create firestore client: %w", err)
	}

	// Verify actual connectivity to Firestore so missing ADC/project fails fast
	// and allows clean fallback to MemoryStore in local development.
	iter := client.Collection(colProjects).Limit(1).Documents(ctx)
	_, err = iter.Next()
	iter.Stop()
	if err != nil && err != iterator.Done {
		_ = client.Close()
		return nil, fmt.Errorf("firestore connectivity check failed: %w", err)
	}

	return &FirestoreStore{
		client:     client,
		projectID:  projectID,
		databaseID: databaseID,
	}, nil
}

func (f *FirestoreStore) Mode() string { return "firestore" }

func (f *FirestoreStore) Close() error { return f.client.Close() }

// SeedIfEmpty populates projects and blogs collections if they currently have zero documents.
func (f *FirestoreStore) SeedIfEmpty(ctx context.Context) error {
	if empty, err := f.isCollectionEmpty(ctx, colProjects); err != nil {
		return err
	} else if empty {
		for _, p := range DefaultProjects() {
			if _, err := f.client.Collection(colProjects).Doc(p.ID).Set(ctx, p); err != nil {
				return fmt.Errorf("seed project %s: %w", p.ID, err)
			}
		}
	}

	if empty, err := f.isCollectionEmpty(ctx, colBlogs); err != nil {
		return err
	} else if empty {
		for _, b := range DefaultBlogs() {
			if _, err := f.client.Collection(colBlogs).Doc(b.ID).Set(ctx, b); err != nil {
				return fmt.Errorf("seed blog %s: %w", b.ID, err)
			}
		}
	}
	return nil
}

func (f *FirestoreStore) isCollectionEmpty(ctx context.Context, col string) (bool, error) {
	iter := f.client.Collection(col).Limit(1).Documents(ctx)
	defer iter.Stop()
	_, err := iter.Next()
	if err == iterator.Done {
		return true, nil
	}
	if err != nil {
		return false, err
	}
	return false, nil
}

func (f *FirestoreStore) ListProjects(ctx context.Context) ([]models.Project, error) {
	iter := f.client.Collection(colProjects).OrderBy("createdAt", firestore.Desc).Documents(ctx)
	defer iter.Stop()

	projects := make([]models.Project, 0)
	for {
		doc, err := iter.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			return nil, err
		}
		var p models.Project
		if err := doc.DataTo(&p); err != nil {
			return nil, err
		}
		p.ID = doc.Ref.ID
		if p.TechStack == nil {
			p.TechStack = []string{}
		}
		projects = append(projects, p)
	}
	return projects, nil
}

func (f *FirestoreStore) GetProject(ctx context.Context, id string) (*models.Project, error) {
	doc, err := f.client.Collection(colProjects).Doc(id).Get(ctx)
	if err != nil {
		if status.Code(err) == codes.NotFound {
			return nil, ErrNotFound
		}
		return nil, err
	}
	var p models.Project
	if err := doc.DataTo(&p); err != nil {
		return nil, err
	}
	p.ID = doc.Ref.ID
	if p.TechStack == nil {
		p.TechStack = []string{}
	}
	return &p, nil
}

func (f *FirestoreStore) CreateProject(ctx context.Context, p *models.Project) error {
	now := time.Now().UTC()
	var ref *firestore.DocumentRef
	if p.ID != "" {
		ref = f.client.Collection(colProjects).Doc(p.ID)
	} else {
		ref = f.client.Collection(colProjects).NewDoc()
		p.ID = ref.ID
	}
	if p.TechStack == nil {
		p.TechStack = []string{}
	}
	if p.CreatedAt.IsZero() {
		p.CreatedAt = now
	}
	p.UpdatedAt = now

	_, err := ref.Set(ctx, p)
	return err
}

func (f *FirestoreStore) UpdateProject(ctx context.Context, id string, p *models.Project) (*models.Project, error) {
	existing, err := f.GetProject(ctx, id)
	if err != nil {
		return nil, err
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

	if _, err := f.client.Collection(colProjects).Doc(id).Set(ctx, existing); err != nil {
		return nil, err
	}
	return existing, nil
}

func (f *FirestoreStore) DeleteProject(ctx context.Context, id string) error {
	if _, err := f.GetProject(ctx, id); err != nil {
		return err
	}
	_, err := f.client.Collection(colProjects).Doc(id).Delete(ctx)
	return err
}

func (f *FirestoreStore) ListBlogs(ctx context.Context) ([]models.Blog, error) {
	iter := f.client.Collection(colBlogs).OrderBy("createdAt", firestore.Desc).Documents(ctx)
	defer iter.Stop()

	blogs := make([]models.Blog, 0)
	for {
		doc, err := iter.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			return nil, err
		}
		var b models.Blog
		if err := doc.DataTo(&b); err != nil {
			return nil, err
		}
		b.ID = doc.Ref.ID
		b.Enrich()
		blogs = append(blogs, b)
	}
	return blogs, nil
}

func (f *FirestoreStore) GetBlog(ctx context.Context, idOrSlug string) (*models.Blog, error) {
	doc, err := f.client.Collection(colBlogs).Doc(idOrSlug).Get(ctx)
	if err == nil {
		var b models.Blog
		if err := doc.DataTo(&b); err != nil {
			return nil, err
		}
		b.ID = doc.Ref.ID
		b.Enrich()
		return &b, nil
	}
	if status.Code(err) != codes.NotFound {
		return nil, err
	}

	// Fallback: lookup by slug
	iter := f.client.Collection(colBlogs).Where("slug", "==", idOrSlug).Limit(1).Documents(ctx)
	defer iter.Stop()
	doc, err = iter.Next()
	if err == iterator.Done {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	var b models.Blog
	if err := doc.DataTo(&b); err != nil {
		return nil, err
	}
	b.ID = doc.Ref.ID
	b.Enrich()
	return &b, nil
}

func (f *FirestoreStore) CreateBlog(ctx context.Context, b *models.Blog) error {
	now := time.Now().UTC()
	var ref *firestore.DocumentRef
	if b.ID != "" {
		ref = f.client.Collection(colBlogs).Doc(b.ID)
	} else {
		ref = f.client.Collection(colBlogs).NewDoc()
		b.ID = ref.ID
	}
	if strings.TrimSpace(b.Slug) == "" {
		b.Slug = models.Slugify(b.Title)
	}
	if strings.TrimSpace(b.Author) == "" {
		b.Author = "Admin"
	}
	if b.CreatedAt.IsZero() {
		b.CreatedAt = now
	}
	b.UpdatedAt = now
	b.Enrich()

	_, err := ref.Set(ctx, b)
	return err
}

func (f *FirestoreStore) UpdateBlog(ctx context.Context, id string, b *models.Blog) (*models.Blog, error) {
	existing, err := f.GetBlog(ctx, id)
	if err != nil {
		return nil, err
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

	if _, err := f.client.Collection(colBlogs).Doc(existing.ID).Set(ctx, existing); err != nil {
		return nil, err
	}
	return existing, nil
}

func (f *FirestoreStore) DeleteBlog(ctx context.Context, id string) error {
	if _, err := f.GetBlog(ctx, id); err != nil {
		return err
	}
	_, err := f.client.Collection(colBlogs).Doc(id).Delete(ctx)
	return err
}

func (f *FirestoreStore) CountStats(ctx context.Context) (int64, int64, error) {
	projects, err := f.ListProjects(ctx)
	if err != nil {
		return 0, 0, err
	}
	blogs, err := f.ListBlogs(ctx)
	if err != nil {
		return 0, 0, err
	}
	return int64(len(projects)), int64(len(blogs)), nil
}

func (f *FirestoreStore) UpsertUser(ctx context.Context, u *models.User) error {
	u.LastLoginAt = time.Now().UTC()
	docID := strings.ToLower(strings.TrimSpace(u.Email))
	if docID == "" {
		docID = u.Sub
	}
	_, err := f.client.Collection(colUsers).Doc(docID).Set(ctx, u)
	return err
}

func (f *FirestoreStore) EnsureOrCheckAdmin(ctx context.Context, email string) (bool, error) {
	norm := strings.ToLower(strings.TrimSpace(email))
	if norm == "" {
		return false, nil
	}

	var isAdmin bool
	err := f.client.RunTransaction(ctx, func(ctx context.Context, tx *firestore.Transaction) error {
		docRef := f.client.Collection(colAdmins).Doc(norm)
		_, err := tx.Get(docRef)
		if err == nil {
			isAdmin = true
			return nil
		}
		if status.Code(err) != codes.NotFound {
			return err
		}

		// Check if any admin exists yet; if none, bootstrap this user as the first admin.
		q := f.client.Collection(colAdmins).Limit(1)
		iter := tx.Documents(q)
		_, nextErr := iter.Next()
		iter.Stop()
		if nextErr == iterator.Done {
			isAdmin = true
			return tx.Set(docRef, models.AdminRecord{
				Email:     norm,
				CreatedAt: time.Now().UTC(),
			})
		}
		if nextErr != nil {
			return nextErr
		}
		isAdmin = false
		return nil
	})
	return isAdmin, err
}

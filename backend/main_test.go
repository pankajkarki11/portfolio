package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"github.com/gin-gonic/gin"
	"google.golang.org/api/idtoken"

	"portfolio-api/handlers"
	"portfolio-api/middleware"
	"portfolio-api/models"
	"portfolio-api/store"
)

func init() {
	gin.SetMode(gin.TestMode)
	middleware.InitJWTSecret()
}

func newTestServer(t *testing.T, googleClientID string, adminEmails map[string]bool, staticDir string) (*gin.Engine, *handlers.Handler) {
	t.Helper()
	st := store.NewMemoryStore()
	h := &handlers.Handler{
		Store:          st,
		GoogleClientID: googleClientID,
		AdminEmails:    adminEmails,
		UploadDir:      t.TempDir(),
		VerifyIDToken: func(_ context.Context, token, audience string) (*idtoken.Payload, error) {
			if audience != googleClientID {
				return nil, errors.New("audience mismatch")
			}
			switch token {
			case "valid-admin-token":
				return &idtoken.Payload{
					Subject: "google-sub-1",
					Claims: map[string]interface{}{
						"email":          "admin@example.com",
						"email_verified": true,
						"name":           "Admin User",
						"picture":        "https://example.com/admin.png",
					},
				}, nil
			case "valid-viewer-token":
				return &idtoken.Payload{
					Subject: "google-sub-2",
					Claims: map[string]interface{}{
						"email":          "viewer@example.com",
						"email_verified": true,
						"name":           "Viewer User",
						"picture":        "https://example.com/viewer.png",
					},
				}, nil
			case "unverified-email-token":
				return &idtoken.Payload{
					Subject: "google-sub-3",
					Claims: map[string]interface{}{
						"email":          "unverified@example.com",
						"email_verified": false,
					},
				}, nil
			default:
				return nil, errors.New("invalid token")
			}
		},
	}
	return setupRouter(h, staticDir), h
}

func doJSON(t *testing.T, r http.Handler, method, path string, body interface{}, token string) *httptest.ResponseRecorder {
	t.Helper()
	var buf bytes.Buffer
	if body != nil {
		if err := json.NewEncoder(&buf).Encode(body); err != nil {
			t.Fatalf("encode body: %v", err)
		}
	}
	req := httptest.NewRequest(method, path, &buf)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w
}

func TestHealthAndConfig(t *testing.T) {
	r, _ := newTestServer(t, "test-client-id.apps.googleusercontent.com", nil, "")

	w := doJSON(t, r, http.MethodGet, "/api/health", nil, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	var health map[string]interface{}
	if err := json.Unmarshal(w.Body.Bytes(), &health); err != nil {
		t.Fatalf("decode health: %v", err)
	}
	if health["status"] != "ok" || health["storage"] != "memory" {
		t.Fatalf("unexpected health payload: %+v", health)
	}

	w = doJSON(t, r, http.MethodGet, "/api/config", nil, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	var cfg map[string]interface{}
	if err := json.Unmarshal(w.Body.Bytes(), &cfg); err != nil {
		t.Fatalf("decode config: %v", err)
	}
	if cfg["googleClientId"] != "test-client-id.apps.googleusercontent.com" || cfg["authConfigured"] != true {
		t.Fatalf("unexpected config payload: %+v", cfg)
	}
}

func TestGoogleAuthAndAdminPermissions(t *testing.T) {
	admins := map[string]bool{"admin@example.com": true}
	r, _ := newTestServer(t, "client-123", admins, "")

	// 1. Admin Google Sign-In succeeds
	w := doJSON(t, r, http.MethodPost, "/api/auth/google", map[string]string{
		"idToken": "valid-admin-token",
	}, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for admin login, got %d: %s", w.Code, w.Body.String())
	}
	var adminResp struct {
		Token string      `json:"token"`
		User  models.User `json:"user"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &adminResp); err != nil {
		t.Fatalf("decode admin auth: %v", err)
	}
	if adminResp.Token == "" || !adminResp.User.IsAdmin || adminResp.User.Email != "admin@example.com" {
		t.Fatalf("unexpected admin auth response: %+v", adminResp)
	}

	// 2. /api/auth/me works with session JWT
	w = doJSON(t, r, http.MethodGet, "/api/auth/me", nil, adminResp.Token)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for /api/auth/me, got %d", w.Code)
	}

	// 3. Non-admin Google Sign-In succeeds with isAdmin=false, gets 403 on /api/admin/*
	w = doJSON(t, r, http.MethodPost, "/api/auth/google", map[string]string{
		"idToken": "valid-viewer-token",
	}, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for viewer login, got %d", w.Code)
	}
	var viewerResp struct {
		Token string      `json:"token"`
		User  models.User `json:"user"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &viewerResp)
	if viewerResp.User.IsAdmin {
		t.Fatalf("expected viewer isAdmin=false")
	}

	w = doJSON(t, r, http.MethodGet, "/api/admin/stats", nil, viewerResp.Token)
	if w.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for viewer on /api/admin/stats, got %d", w.Code)
	}

	// 4. Unauthenticated request gets 401 on /api/admin/*
	w = doJSON(t, r, http.MethodGet, "/api/admin/stats", nil, "")
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 for unauthenticated /api/admin/stats, got %d", w.Code)
	}

	// 5. Unverified email rejected with 401
	w = doJSON(t, r, http.MethodPost, "/api/auth/google", map[string]string{
		"idToken": "unverified-email-token",
	}, "")
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 for unverified email, got %d", w.Code)
	}

	// 6. Unconfigured GOOGLE_CLIENT_ID returns 503
	rNoCfg, _ := newTestServer(t, "", nil, "")
	w = doJSON(t, rNoCfg, http.MethodPost, "/api/auth/google", map[string]string{
		"idToken": "valid-admin-token",
	}, "")
	if w.Code != http.StatusServiceUnavailable {
		t.Fatalf("expected 503 when GOOGLE_CLIENT_ID missing, got %d", w.Code)
	}
}

func TestFirstAdminBootstrap(t *testing.T) {
	// Empty adminEmails -> first signed-in Google user is bootstrapped as admin, second is not
	r, _ := newTestServer(t, "client-123", nil, "")

	w := doJSON(t, r, http.MethodPost, "/api/auth/google", map[string]string{
		"idToken": "valid-admin-token",
	}, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	var first struct {
		User models.User `json:"user"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &first)
	if !first.User.IsAdmin {
		t.Fatalf("expected first signed-in user to be bootstrapped as admin")
	}

	w = doJSON(t, r, http.MethodPost, "/api/auth/google", map[string]string{
		"idToken": "valid-viewer-token",
	}, "")
	var second struct {
		User models.User `json:"user"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &second)
	if second.User.IsAdmin {
		t.Fatalf("expected second signed-in user not to be admin")
	}
}

func TestProjectsAndBlogsCRUD(t *testing.T) {
	r, _ := newTestServer(t, "client-123", map[string]bool{"admin@example.com": true}, "")

	// Login as admin
	w := doJSON(t, r, http.MethodPost, "/api/auth/google", map[string]string{"idToken": "valid-admin-token"}, "")
	var auth struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &auth)

	// Public GET /api/projects returns seeded items with camelCase string IDs
	w = doJSON(t, r, http.MethodGet, "/api/projects", nil, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	var projects []models.Project
	if err := json.Unmarshal(w.Body.Bytes(), &projects); err != nil || len(projects) == 0 {
		t.Fatalf("expected seeded projects, got err=%v len=%d", err, len(projects))
	}
	if projects[0].ID == "" {
		t.Fatalf("expected non-empty project id")
	}

	// Create Project
	w = doJSON(t, r, http.MethodPost, "/api/admin/projects", map[string]interface{}{
		"title":       "Cloud Run Demo",
		"description": "Full stack Go + React on Cloud Run",
		"category":    "Web App",
		"year":        "2026",
		"techStack":   []string{"Go", "React", "Firestore"},
		"featured":    true,
	}, auth.Token)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201, got %d: %s", w.Code, w.Body.String())
	}
	var createdProj models.Project
	_ = json.Unmarshal(w.Body.Bytes(), &createdProj)
	if createdProj.ID == "" || createdProj.Year != "2026" {
		t.Fatalf("unexpected created project: %+v", createdProj)
	}

	// Get Project by ID
	w = doJSON(t, r, http.MethodGet, "/api/projects/"+createdProj.ID, nil, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for GET project, got %d", w.Code)
	}

	// Update Project
	w = doJSON(t, r, http.MethodPut, "/api/admin/projects/"+createdProj.ID, map[string]interface{}{
		"title":       "Cloud Run Demo v2",
		"description": "Updated description",
		"category":    "Web App",
		"year":        "2026",
		"techStack":   []string{"Go", "Firestore"},
	}, auth.Token)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for PUT project, got %d", w.Code)
	}

	// Delete Project
	w = doJSON(t, r, http.MethodDelete, "/api/admin/projects/"+createdProj.ID, nil, auth.Token)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for DELETE project, got %d", w.Code)
	}
	// Deleting again returns 404
	w = doJSON(t, r, http.MethodDelete, "/api/admin/projects/"+createdProj.ID, nil, auth.Token)
	if w.Code != http.StatusNotFound {
		t.Fatalf("expected 404 for second DELETE project, got %d", w.Code)
	}

	// Create Blog
	w = doJSON(t, r, http.MethodPost, "/api/admin/blogs", map[string]interface{}{
		"title":    "Native Firestore in Go",
		"excerpt":  "Migrating from mock data to Firestore",
		"content":  "Firestore provides serverless document storage with strong consistency.",
		"category": "Backend",
	}, auth.Token)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 for POST blog, got %d: %s", w.Code, w.Body.String())
	}
	var createdBlog models.Blog
	_ = json.Unmarshal(w.Body.Bytes(), &createdBlog)
	if createdBlog.Slug != "native-firestore-in-go" || createdBlog.Date == "" || createdBlog.ReadTime == "" {
		t.Fatalf("unexpected created blog: %+v", createdBlog)
	}

	// Lookup Blog by slug
	w = doJSON(t, r, http.MethodGet, "/api/blogs/"+createdBlog.Slug, nil, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for GET blog by slug, got %d", w.Code)
	}

	// Update Blog without slug preserves existing slug
	w = doJSON(t, r, http.MethodPut, "/api/admin/blogs/"+createdBlog.ID, map[string]interface{}{
		"title":    "Native Firestore in Go (Updated)",
		"excerpt":  "Updated excerpt",
		"content":  "Updated content body.",
		"category": "Backend",
	}, auth.Token)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for PUT blog, got %d", w.Code)
	}
	var updatedBlog models.Blog
	_ = json.Unmarshal(w.Body.Bytes(), &updatedBlog)
	if updatedBlog.Slug != "native-firestore-in-go" {
		t.Fatalf("expected slug to be preserved, got %q", updatedBlog.Slug)
	}

	// Delete Blog
	w = doJSON(t, r, http.MethodDelete, "/api/admin/blogs/"+createdBlog.ID, nil, auth.Token)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for DELETE blog, got %d", w.Code)
	}
}

func TestSPAFallbackAndAPI404(t *testing.T) {
	staticDir := t.TempDir()
	indexHTML := "<!doctype html><html><body>SPA Root</body></html>"
	if err := os.WriteFile(filepath.Join(staticDir, "index.html"), []byte(indexHTML), 0o644); err != nil {
		t.Fatalf("write index.html: %v", err)
	}
	if err := os.WriteFile(filepath.Join(staticDir, "hello.txt"), []byte("static-asset"), 0o644); err != nil {
		t.Fatalf("write hello.txt: %v", err)
	}

	r, _ := newTestServer(t, "", nil, staticDir)

	// Client-side SPA route returns index.html
	w := doJSON(t, r, http.MethodGet, "/projects/proj-1", nil, "")
	if w.Code != http.StatusOK || w.Body.String() != indexHTML {
		t.Fatalf("expected SPA index.html, got %d: %s", w.Code, w.Body.String())
	}

	// Static file returns exact asset
	w = doJSON(t, r, http.MethodGet, "/hello.txt", nil, "")
	if w.Code != http.StatusOK || w.Body.String() != "static-asset" {
		t.Fatalf("expected static asset, got %d: %s", w.Code, w.Body.String())
	}

	// Unknown /api/* route returns JSON 404, NOT index.html
	w = doJSON(t, r, http.MethodGet, "/api/nonexistent", nil, "")
	if w.Code != http.StatusNotFound {
		t.Fatalf("expected 404 for unknown /api route, got %d", w.Code)
	}
}

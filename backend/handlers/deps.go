package handlers

import (
	"context"
	"os"
	"strings"

	"google.golang.org/api/idtoken"

	"portfolio-api/store"
)

// IDTokenVerifier verifies a Google ID token against the expected OAuth client ID audience.
type IDTokenVerifier func(ctx context.Context, idToken, audience string) (*idtoken.Payload, error)

// Handler holds dependencies shared across HTTP handlers.
type Handler struct {
	Store          store.Store
	GoogleClientID string
	AdminEmails    map[string]bool
	UploadDir      string
	VerifyIDToken  IDTokenVerifier
}

// NewHandler constructs a Handler configured from environment variables.
func NewHandler(st store.Store) *Handler {
	adminEmails := make(map[string]bool)
	if raw := os.Getenv("ADMIN_EMAILS"); raw != "" {
		for _, item := range strings.Split(raw, ",") {
			if e := strings.ToLower(strings.TrimSpace(item)); e != "" {
				adminEmails[e] = true
			}
		}
	}

	uploadDir := strings.TrimSpace(os.Getenv("UPLOAD_DIR"))
	if uploadDir == "" {
		uploadDir = "./uploads"
	}

	return &Handler{
		Store:          st,
		GoogleClientID: strings.TrimSpace(os.Getenv("GOOGLE_CLIENT_ID")),
		AdminEmails:    adminEmails,
		UploadDir:      uploadDir,
		VerifyIDToken:  idtoken.Validate,
	}
}

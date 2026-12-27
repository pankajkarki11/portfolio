# Stage 1: Build React + Vite frontend
FROM node:24-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

# Stage 2: Build static Go backend binary
FROM golang:1.26-alpine AS backend-builder
WORKDIR /app/backend

ENV GOTOOLCHAIN=auto
COPY backend/go.mod backend/go.sum ./
RUN go mod download

COPY backend/ ./
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags="-s -w" -o /app/server .

# Stage 3: Minimal distroless runtime image (includes CA certs for Firestore & Google OAuth)
FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /app

COPY --from=backend-builder /app/server /app/server
COPY --from=frontend-builder /app/frontend/dist /app/static

ENV PORT=8080 \
    GIN_MODE=release \
    STATIC_DIR=/app/static \
    UPLOAD_DIR=/tmp/uploads

EXPOSE 8080

ENTRYPOINT ["/app/server"]

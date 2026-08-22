package models

import (
	"fmt"
	"log"
	"os"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func ConnectDatabase() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		log.Println("⚠️  DATABASE_URL not set. Running without database.")
		log.Println("   For local development, you can either:")
		log.Println("   - Install PostgreSQL locally")
		log.Println("   - Or deploy to Supabase and set DATABASE_URL")
		dsn = "host=localhost user=postgres password=password dbname=postgres port=5432 sslmode=disable"
	}

	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})

	if err != nil {
		DB = nil
		log.Printf("⚠️  Database connection failed: %v", err)
		log.Println("   Running in MOCK mode - data will not persist")
		log.Println("   To fix: Set DATABASE_URL environment variable")
		return
	}

	fmt.Println("✅ Database connected successfully")

	DB.AutoMigrate(&Admin{}, &Project{}, &Blog{})
}
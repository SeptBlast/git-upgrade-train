package database

import (
	"log"

	"github.com/devesh/migrate-repo-to-github/server/models"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDB() {
	var err error
	DB, err = gorm.Open(sqlite.Open("migrations.db"), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	log.Println("Database connection successful")

	// Auto-migrate models
	err = DB.AutoMigrate(
		&models.Organization{},
		&models.User{},
		&models.LinkedAccount{},
		&models.Repository{},
		&models.MigrationJob{},
		&models.UserRole{},
		&models.BranchRule{},
		&models.Secret{},
	)
	if err != nil {
		log.Fatal("Failed to auto-migrate models:", err)
	}
}

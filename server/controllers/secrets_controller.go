package controllers

import (
	"github.com/devesh/migrate-repo-to-github/server/database"
	"github.com/devesh/migrate-repo-to-github/server/models"
	"github.com/gofiber/fiber/v2"
	// "github.com/devesh/migrate-repo-to-github/server/crypto" // Assuming crypto is set up from phase 2
)

// GetSecrets lists all secret keys for a specific repository (Values are hidden)
func GetSecrets(c *fiber.Ctx) error {
	repoID := c.Params("id")
	var secrets []models.Secret
	database.DB.Where("repository_id = ?", repoID).Select("id", "repository_id", "key", "created_at", "updated_at").Find(&secrets)
	return c.JSON(secrets)
}

// CreateSecret adds a new secret for a repository securely
func CreateSecret(c *fiber.Ctx) error {
	repoID := c.Params("id")

	orgID := c.Locals("org_id").(string)
	var repo models.Repository
	if err := database.DB.Where("id = ? AND organization_id = ?", repoID, orgID).First(&repo).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Repository not found or access denied"})
	}

	type Request struct {
		Key   string `json:"key"`
		Value string `json:"value"`
	}

	var req Request
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	// Encrypt the value before storing (Mocked for current phase)
	// encryptedValue, _ := crypto.Encrypt(req.Value)
	encryptedValue := "ENCRYPTED:" + req.Value 

	secret := models.Secret{
		RepositoryID:   repo.ID,
		Key:            req.Key,
		EncryptedValue: encryptedValue,
	}

	if err := database.DB.Create(&secret).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to store secret"})
	}

	// Hide the value from response
	secret.EncryptedValue = "HIDDEN"

	return c.Status(201).JSON(secret)
}

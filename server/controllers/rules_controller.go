package controllers

import (
	"github.com/devesh/migrate-repo-to-github/server/database"
	"github.com/devesh/migrate-repo-to-github/server/models"
	"github.com/gofiber/fiber/v2"
)

// GetBranchRules lists all rules for a specific repository
func GetBranchRules(c *fiber.Ctx) error {
	repoID := c.Params("id")
	var rules []models.BranchRule
	database.DB.Where("repository_id = ?", repoID).Find(&rules)
	return c.JSON(rules)
}

// CreateBranchRule adds a new rule for a repository
func CreateBranchRule(c *fiber.Ctx) error {
	repoID := c.Params("id")

	// Ensure the repo belongs to the current user's org before modifying
	orgID := c.Locals("org_id").(string)
	var repo models.Repository
	if err := database.DB.Where("id = ? AND organization_id = ?", repoID, orgID).First(&repo).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Repository not found or access denied"})
	}

	type Request struct {
		BranchPattern    string `json:"branch_pattern"`
		RequireApprovals int    `json:"require_approvals"`
	}

	var req Request
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	rule := models.BranchRule{
		RepositoryID:     repo.ID,
		BranchPattern:    req.BranchPattern,
		RequireApprovals: req.RequireApprovals,
	}

	if err := database.DB.Create(&rule).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create rule"})
	}

	return c.Status(201).JSON(rule)
}

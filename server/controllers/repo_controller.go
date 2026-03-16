package controllers

import (
	"context"
	"encoding/json"
	"net/http"

	"github.com/devesh/migrate-repo-to-github/server/database"
	"github.com/devesh/migrate-repo-to-github/server/models"
	"github.com/gofiber/fiber/v2"
	"github.com/google/go-github/v62/github"
	"github.com/xanzy/go-gitlab"
	"strconv"
)

// ListOrgRepositories returns repositories known to the organization with filtering and pagination
func ListOrgRepositories(c *fiber.Ctx) error {
	orgID := c.Locals("org_id").(string)

	platform := c.Query("platform")
	search := c.Query("search")
	page, _ := strconv.Atoi(c.Query("page", "1"))
	pageSize, _ := strconv.Atoi(c.Query("page_size", "10"))

	if page < 1 {
		page = 1
	}
	if pageSize < 1 || pageSize > 100 {
		pageSize = 10
	}

	query := database.DB.Model(&models.Repository{}).Where("organization_id = ?", orgID)

	if platform != "" {
		query = query.Where("platform = ?", platform)
	}

	if search != "" {
		searchTerm := "%" + search + "%"
		query = query.Where("full_name LIKE ? OR remote_id LIKE ? OR url LIKE ?", searchTerm, searchTerm, searchTerm)
	}

	var total int64
	query.Count(&total)

	var repos []models.Repository
	offset := (page - 1) * pageSize
	query.Order("created_at desc").Offset(offset).Limit(pageSize).Find(&repos)

	return c.JSON(fiber.Map{
		"data": repos,
		"metadata": fiber.Map{
			"total":     total,
			"page":      page,
			"page_size": pageSize,
			"last_page": (total + int64(pageSize) - 1) / int64(pageSize),
		},
	})
}

// SyncRepositories connects to OAuth providers and fetches the latest repository list
func SyncRepositories(c *fiber.Ctx) error {
	orgID := c.Locals("org_id").(string)

	// Fetch linked accounts for this org
	var linkedAccounts []models.LinkedAccount
	database.DB.Where("organization_id = ?", orgID).Find(&linkedAccounts)

	if len(linkedAccounts) == 0 {
		return c.Status(400).JSON(fiber.Map{"error": "No platforms connected to sync"})
	}

	syncedCount := 0

	for _, account := range linkedAccounts {
		if account.Platform == "github" {
			// In production, decrypt account.AccessToken here
			client := github.NewClient(nil).WithAuthToken(account.AccessToken)
			
			// Simple Pagination for Demo
			opt := &github.RepositoryListByAuthenticatedUserOptions{
				ListOptions: github.ListOptions{PerPage: 100},
			}
			
			ghRepos, _, err := client.Repositories.ListByAuthenticatedUser(context.Background(), opt)
			if err != nil {
				continue // Skip failing platforms
			}

			// Upsert to Database
			for _, ghRepo := range ghRepos {
				var repo models.Repository
				// Use Platform + RemoteID as the unique composite key for lookup
				result := database.DB.Where("remote_id = ? AND platform = ?", ghRepo.GetNodeID(), "github").First(&repo)
				if result.Error != nil {
					// Create new record if not found
					repo = models.Repository{
						OrganizationID:  account.OrganizationID,
						LinkedAccountID: account.ID,
						Platform:        "github",
						RemoteID:        ghRepo.GetNodeID(),
						FullName:        ghRepo.GetFullName(),
						URL:             ghRepo.GetCloneURL(),
						IsPrivate:       ghRepo.GetPrivate(),
					}
					database.DB.Create(&repo)
				} else {
					// Update existing record with latest metadata
					repo.FullName = ghRepo.GetFullName()
					repo.URL = ghRepo.GetCloneURL()
					repo.IsPrivate = ghRepo.GetPrivate()
					database.DB.Save(&repo)
				}
				syncedCount++
			}
		} else if account.Platform == "gitlab" {
			client, err := gitlab.NewClient(account.AccessToken)
			if err != nil {
				continue
			}
			
			opt := &gitlab.ListProjectsOptions{
				ListOptions: gitlab.ListOptions{PerPage: 100},
				Owned:       gitlab.Ptr(true),
				Membership:  gitlab.Ptr(true),
			}
			
			glRepos, _, err := client.Projects.ListProjects(opt)
			if err != nil {
				continue
			}

			for _, glRepo := range glRepos {
				var repo models.Repository
				// Use Platform + PathWithNamespace (RemoteID) for lookup
				result := database.DB.Where("remote_id = ? AND platform = ?", glRepo.PathWithNamespace, "gitlab").First(&repo)
				if result.Error != nil {
					// Create new record
					repo = models.Repository{
						OrganizationID:  account.OrganizationID,
						LinkedAccountID: account.ID,
						Platform:        "gitlab",
						RemoteID:        glRepo.PathWithNamespace,
						FullName:        glRepo.PathWithNamespace,
						URL:             glRepo.HTTPURLToRepo,
						IsPrivate:       glRepo.Visibility == gitlab.PrivateVisibility,
					}
					database.DB.Create(&repo)
				} else {
					// Update existing record with latest metadata
					repo.FullName = glRepo.PathWithNamespace
					repo.URL = glRepo.HTTPURLToRepo
					repo.IsPrivate = glRepo.Visibility == gitlab.PrivateVisibility
					database.DB.Save(&repo)
				}
				syncedCount++
			}
		} else if account.Platform == "bitbucket" {
			// Bitbucket Sync Implementation using API v2.0
			// We need to fetch repositories for the authenticated user
			req, _ := http.NewRequest("GET", "https://api.bitbucket.org/2.0/repositories?role=member", nil)
			req.Header.Set("Authorization", "Bearer "+account.AccessToken)
			
			client := &http.Client{}
			resp, err := client.Do(req)
			if err != nil {
				continue
			}
			defer resp.Body.Close()

			if resp.StatusCode != http.StatusOK {
				continue
			}

			var result struct {
				Values []struct {
					FullName string `json:"full_name"`
					Links    struct {
						HTML struct {
							Href string `json:"href"`
						} `json:"html"`
					} `json:"links"`
					IsPrivate bool   `json:"is_private"`
					UUID      string `json:"uuid"`
				} `json:"values"`
			}

			if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
				continue
			}

			for _, bbRepo := range result.Values {
				var repo models.Repository
				// Use UUID as the unique remote_id for Bitbucket
				dbResult := database.DB.Where("remote_id = ? AND platform = ?", bbRepo.UUID, "bitbucket").First(&repo)
				if dbResult.Error != nil {
					repo = models.Repository{
						OrganizationID:  account.OrganizationID,
						LinkedAccountID: account.ID,
						Platform:        "bitbucket",
						RemoteID:        bbRepo.UUID,
						FullName:        bbRepo.FullName,
						URL:             bbRepo.Links.HTML.Href,
						IsPrivate:       bbRepo.IsPrivate,
					}
					database.DB.Create(&repo)
				} else {
					repo.FullName = bbRepo.FullName
					repo.URL = bbRepo.Links.HTML.Href
					repo.IsPrivate = bbRepo.IsPrivate
					database.DB.Save(&repo)
				}
				syncedCount++
			}
		}
	}

	return c.JSON(fiber.Map{
		"message":      "Sync complete",
		"synced_count": syncedCount,
	})
}

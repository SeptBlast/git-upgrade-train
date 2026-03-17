package routes

import (
	"encoding/json"
	"github.com/devesh/migrate-repo-to-github/server/controllers"
	"github.com/devesh/migrate-repo-to-github/server/database"
	"github.com/devesh/migrate-repo-to-github/server/engine"
	"github.com/devesh/migrate-repo-to-github/server/middlewares"
	"github.com/devesh/migrate-repo-to-github/server/models"
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/websocket/v2"
)

func Setup(app *fiber.App) {
	api := app.Group("/api")
	api.Use(middlewares.ValidateSystemConfig)

	auth := api.Group("/auth")
	auth.Get("/github/login", controllers.GithubLogin)
	auth.Get("/github/callback", controllers.GithubCallback)
	auth.Get("/bitbucket/login", controllers.BitbucketLogin)
	auth.Get("/bitbucket/callback", controllers.BitbucketCallback)

	api.Post("/migrate", triggerMigration)
	api.Get("/jobs", getJobs)
	api.Get("/jobs/:id", getJobStatus)

	// Protected Organization & Repo Management Routes
	repos := api.Group("/repos")
	repos.Use(middlewares.RequireAuth)
	repos.Get("/", controllers.ListOrgRepositories)
	repos.Post("/sync", controllers.SyncRepositories)

	// Rules API
	repos.Get("/:id/rules", controllers.GetBranchRules)
	repos.Post("/:id/rules", controllers.CreateBranchRule)

	// Secrets API
	repos.Get("/:id/secrets", controllers.GetSecrets)
	repos.Post("/:id/secrets", controllers.CreateSecret)

	// WebSocket route for real-time tracking
	app.Use("/ws", func(c *fiber.Ctx) error {
		if websocket.IsWebSocketUpgrade(c) {
			c.Locals("allowed", true)
			return c.Next()
		}
		return fiber.ErrUpgradeRequired
	})
	
	app.Get("/ws/jobs/:id", websocket.New(handleWebSocketJobTracking))
}

func handleWebSocketJobTracking(c *websocket.Conn) {
	id := c.Params("id")
	
	// In a real app, this would subscribe to a Redis channel or internal channel pubsub
	// For demo, we just poll DB and send 
	for {
		var job models.MigrationJob
		if err := database.DB.First(&job, id).Error; err != nil {
			c.WriteMessage(websocket.TextMessage, []byte(`{"error": "job not found"}`))
			break
		}
		
		out, _ := json.Marshal(job)
		if err := c.WriteMessage(websocket.TextMessage, out); err != nil {
			break
		}
		
		// If completed or failed, we can terminate the connection
		if job.Status == "completed" || job.Status == "failed" {
			break
		}

		break // Exiting loop for simplicity in demo
	}
}

func triggerMigration(c *fiber.Ctx) error {
	type Request struct {
		SourcePlatform string `json:"source_platform"`
		TargetPlatform string `json:"target_platform"`
		SourceRepo     string `json:"source_repo"`
		TargetRepo     string `json:"target_repo"`
		SourceToken    string `json:"source_token"`
		TargetToken    string `json:"target_token"`
	}

	var req Request
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": err.Error()})
	}

	job := models.MigrationJob{
		SourcePlatform: req.SourcePlatform,
		TargetPlatform: req.TargetPlatform,
		SourceRepoURL:  req.SourceRepo,
		TargetRepoURL:  req.TargetRepo,
		SourceToken:    req.SourceToken,
		TargetToken:    req.TargetToken,
		Status:         "pending",
	}

	database.DB.Create(&job)

	// Spin off async migration job
	go engine.ProcessJob(job.ID)
	
	return c.Status(201).JSON(fiber.Map{
		"message": "Migration triggered",
		"job_id":  job.ID,
	})
}

func getJobs(c *fiber.Ctx) error {
	var jobs []models.MigrationJob
	database.DB.Order("created_at desc").Find(&jobs)
	return c.JSON(jobs)
}

func getJobStatus(c *fiber.Ctx) error {
	id := c.Params("id")
	var job models.MigrationJob
	if err := database.DB.First(&job, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Job not found"})
	}
	return c.JSON(job)
}

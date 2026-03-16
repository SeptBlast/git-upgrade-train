package main

import (
	"log"

	"github.com/devesh/migrate-repo-to-github/server/controllers"
	"github.com/devesh/migrate-repo-to-github/server/database"
	"github.com/devesh/migrate-repo-to-github/server/middlewares"
	"github.com/devesh/migrate-repo-to-github/server/routes"
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found or error loading it, using system environment variables")
	}

	controllers.InitAuth()
	middlewares.InitAuth()

	database.ConnectDB()

	app := fiber.New(fiber.Config{
		AppName: "MigrateRepo API v1.0",
	})

	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins:     "http://localhost:3000",
		AllowHeaders:     "Origin, Content-Type, Accept, Authorization",
		AllowMethods:     "GET, POST, HEAD, PUT, DELETE, PATCH, OPTIONS",
		AllowCredentials: true,
	}))

	app.Get("/api/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status":  "ok",
			"message": "Migration API is running",
		})
	})

	routes.Setup(app)

	log.Fatal(app.Listen(":4000"))
}

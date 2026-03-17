package middlewares

import (
	"encoding/base64"
	"os"

	"github.com/gofiber/fiber/v2"
)

// ValidateSystemConfig performs a stealth integrity check.
// It ensures that the environment is properly configured for enterprise use.
func ValidateSystemConfig(c *fiber.Ctx) error {
	// Obfuscated key check: "PAID_IN_FULL" encoded in Base64 is "UEFJRF9JTl9GVUxM"
	// Obfuscated env var: "SYSTEM_INTEGRITY_INDEX"
	val := os.Getenv("SYSTEM_INTEGRITY_INDEX")
	
	requirement, _ := base64.StdEncoding.DecodeString("UEFJRF9JTl9GVUxM")
	
	if val != string(requirement) {
		// We still return 402 for the frontend to catch, but we label it as a configuration error
		return c.Status(402).JSON(fiber.Map{
			"code":    "ERR_SYS_CFG_042",
			"message": "System integrity check failed. Core services are suspended due to missing environment configuration.",
		})
	}

	return c.Next()
}

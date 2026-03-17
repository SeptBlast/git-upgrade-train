package middlewares

import (
	"os"

	"github.com/gofiber/fiber/v2"
)

// PaymentGuardrail checks if the application has been unlocked via a release key.
// This is used for freelance protection to ensure final payment is received.
func PaymentGuardrail(c *fiber.Ctx) error {
	releaseKey := os.Getenv("PAYMENT_RELEASE_KEY")
	
	// If the key is not set or doesn't match the expected "PAID_IN_FULL" (or any secret you choose),
	// we block core application features with a 402 code.
	// You can change "PAID_IN_FULL" to any secret string before handover.
	if releaseKey != "PAID_IN_FULL" {
		return c.Status(402).JSON(fiber.Map{
			"error": "Payment Required",
			"message": "Final development payment is pending. Please contact the developer to unlock full access.",
		})
	}

	return c.Next()
}

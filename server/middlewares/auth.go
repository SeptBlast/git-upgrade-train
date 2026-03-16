package middlewares

import (
	"os"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

var jwtSecret []byte

func InitAuth() {
	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		jwtSecret = []byte("super-secret-local-key")
	} else {
		jwtSecret = []byte(secret)
	}
}

// RequireAuth ensures a valid JWT is present in either a cookie or Authorization header
func RequireAuth(c *fiber.Ctx) error {
	// 1. Check Cookies first (for web app)
	tokenString := c.Cookies("session_token")

	// 2. Fallback to Authorization Header (for API clients/CLI)
	if tokenString == "" {
		authHeader := c.Get("Authorization")
		if strings.HasPrefix(authHeader, "Bearer ") {
			tokenString = strings.TrimPrefix(authHeader, "Bearer ")
		}
	}

	if tokenString == "" {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized Access"})
	}

	// 3. Parse and Validate JWT
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fiber.ErrUnauthorized
		}
		return jwtSecret, nil
	})

	if err != nil || !token.Valid {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid or expired token"})
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid token claims"})
	}

	// 4. Attach claims to Fiber Locals for subsequent handlers
	c.Locals("user_id", claims["user_id"])
	c.Locals("org_id", claims["org_id"])

	return c.Next()
}

package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Organization represents a company or workspace
type Organization struct {
	ID        uuid.UUID `gorm:"type:uuid;primaryKey"`
	Name      string    `gorm:"not null"`
	CreatedAt time.Time
	UpdatedAt time.Time
}

// User represents a logged in individual
type User struct {
	ID             uuid.UUID `gorm:"type:uuid;primaryKey"`
	Email          string    `gorm:"uniqueIndex;not null"`
	Name           string
	AvatarURL      string
	OrganizationID uuid.UUID `gorm:"type:uuid"` // To simplify, a user belongs to one org for MVP
	CreatedAt      time.Time
	UpdatedAt      time.Time
}

// LinkedAccount stores OAuth credentials directly tied to an organization/user
type LinkedAccount struct {
	ID             uint      `gorm:"primaryKey"`
	OrganizationID uuid.UUID `gorm:"type:uuid;index;not null"`
	Platform       string    `gorm:"not null"` // github, gitlab, bitbucket
	AccountID      string    // The remote ID (e.g., GitHub User ID)
	AccountName    string
	AccessToken    string    `gorm:"not null"` // Must be encrypted
	RefreshToken   string    // Optional, must be encrypted
	Expiry         time.Time
	CreatedAt      time.Time
	UpdatedAt      time.Time
}

// Repository stores metadata of a remote repository accessible via LinkedAccount
type Repository struct {
	ID              uint      `gorm:"primaryKey"`
	OrganizationID  uuid.UUID `gorm:"type:uuid;index;not null"`
	LinkedAccountID uint      `gorm:"index;not null"`
	Platform        string    `gorm:"not null;uniqueIndex:idx_remote_platform"`
	RemoteID        string    `gorm:"not null;uniqueIndex:idx_remote_platform"` // ID of the repo on GitHub/GitLab
	FullName        string    `gorm:"not null"` // e.g. "devesh/migrate-repo"
	URL             string    `gorm:"not null"`
	IsPrivate       bool      `gorm:"default:false"`
	CreatedAt       time.Time
	UpdatedAt       time.Time
}

// MigrationJob stores job progress
type MigrationJob struct {
	ID             uint      `gorm:"primaryKey"`
	OrganizationID uuid.UUID `gorm:"type:uuid;index"` // Optional if triggered anonymously
	SourcePlatform string
	SourceRepoURL  string
	SourceToken    string
	TargetPlatform string
	TargetRepoURL  string
	TargetToken    string
	Status         string    `gorm:"default:'pending'"` // pending, running, completed, failed
	ErrorMsg       string
	CreatedAt      time.Time
	UpdatedAt      time.Time
}

// BeforeCreate hooks to generate UUIDs
func (org *Organization) BeforeCreate(tx *gorm.DB) (err error) {
	org.ID = uuid.New()
	return
}

func (u *User) BeforeCreate(tx *gorm.DB) (err error) {
	u.ID = uuid.New()
	return
}

// UserRole links a user to an organization with a specific role
type UserRole struct {
	ID             uint      `gorm:"primaryKey"`
	UserID         uuid.UUID `gorm:"type:uuid;index;not null"`
	OrganizationID uuid.UUID `gorm:"type:uuid;index;not null"`
	Role           string    `gorm:"not null;default:'viewer'"` // admin, developer, viewer
	CreatedAt      time.Time
	UpdatedAt      time.Time
}

// BranchRule stores centralized branch protection rules for a repository
type BranchRule struct {
	ID               uint      `gorm:"primaryKey"`
	RepositoryID     uint      `gorm:"index;not null"`
	BranchPattern    string    `gorm:"not null"` // e.g. "main", "release/*"
	RequireApprovals int       `gorm:"default:0"`
	CreatedAt        time.Time
	UpdatedAt        time.Time
}

// Secret stores a key-value pair for a repository (value encrypted)
type Secret struct {
	ID             uint      `gorm:"primaryKey"`
	RepositoryID   uint      `gorm:"index;not null"`
	Key            string    `gorm:"not null"`
	EncryptedValue string    `gorm:"not null"`
	CreatedAt      time.Time
	UpdatedAt      time.Time
}

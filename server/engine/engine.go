package engine

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"

	"github.com/devesh/migrate-repo-to-github/server/database"
	"github.com/devesh/migrate-repo-to-github/server/models"
)

// ProcessJob runs the actual migration logic
func ProcessJob(jobID uint) {
	var job models.MigrationJob
	if err := database.DB.First(&job, jobID).Error; err != nil {
		return
	}

	job.Status = "running"
	database.DB.Save(&job)

	err := executeMigration(&job)
	if err != nil {
		job.Status = "failed"
		job.ErrorMsg = err.Error()
	} else {
		job.Status = "completed"
	}

	database.DB.Save(&job)
}

func executeMigration(job *models.MigrationJob) error {
	// Create a temporary workspace for this job
	workspace := filepath.Join(os.TempDir(), fmt.Sprintf("migration_job_%d", job.ID))
	
	// Clean up old workspace if it exists, then recreate
	os.RemoveAll(workspace)
	if err := os.MkdirAll(workspace, 0755); err != nil {
		return err
	}
	defer os.RemoveAll(workspace)

	// Build authenticated URLs
	// NOTE: In production, tokens are decrypted here. For now, assuming raw URLs or raw tokens.
	
	// Example mapping auth: https://<token>@github.com/user/repo.git
	sourceUrlAuth := applyTokenToURL(job.SourceRepoURL, job.SourceToken)
	targetUrlAuth := applyTokenToURL(job.TargetRepoURL, job.TargetToken)

	// Step 1: Bare clone the source repository (Gets all branches and tags)
	cloneCmd := exec.Command("git", "clone", "--bare", sourceUrlAuth, workspace)
	if err := runCommand(cloneCmd); err != nil {
		return fmt.Errorf("git clone failed: %v", err)
	}

	// Step 2: Push mirror to target repository (Pushes all branches and tags)
	pushCmd := exec.Command("git", "push", "--mirror", targetUrlAuth)
	pushCmd.Dir = workspace // Run inside the bare repo
	if err := runCommand(pushCmd); err != nil {
		return fmt.Errorf("git push mirror failed: %v", err)
	}

	return nil
}

// Helpers

func runCommand(cmd *exec.Cmd) error {
	output, err := cmd.CombinedOutput()
	if err != nil {
		return fmt.Errorf("%s: %v", string(output), err)
	}
	return nil
}

func applyTokenToURL(repoURL, token string) string {
	if token == "" {
		return repoURL
	}
	// Very naive injection. Assuming https://github.com/...
	// Real implementation needs to handle ssh:// or git@ parsing properly
	return strings.Replace(repoURL, "https://", "https://oauth2:"+token+"@", 1)
}

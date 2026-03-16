package services

import (
	"context"

	"github.com/google/go-github/v62/github"
)

// GitHubService wraps the go-github SDK
type GitHubService struct {
	client *github.Client
	ctx    context.Context
}

func NewGitHubService(token string) *GitHubService {
	client := github.NewClient(nil).WithAuthToken(token)
	return &GitHubService{
		client: client,
		ctx:    context.Background(),
	}
}

// GetBranchRules fetches protection rules for a repository
func (s *GitHubService) GetBranchRules(owner, repo string) ([]*github.Protection, error) {
	// A real implementation would paginate through branches and check protections
	// For this demo, let's just get the main branch protection as standard.
	protection, _, err := s.client.Repositories.GetBranchProtection(s.ctx, owner, repo, "main")
	if err != nil {
		return nil, err
	}
	return []*github.Protection{protection}, nil
}

// Additional functions for Secrets API would go here 
// using s.client.Actions.GetRepoSecret() etc.

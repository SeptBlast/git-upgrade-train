package services

import (
	"github.com/xanzy/go-gitlab"
)

type GitLabService struct {
	client *gitlab.Client
}

func NewGitLabService(token string) (*GitLabService, error) {
	client, err := gitlab.NewClient(token)
	if err != nil {
		return nil, err
	}
	return &GitLabService{client: client}, nil
}

// GetProtectedBranches fetches protection rules for a GitLab project
func (s *GitLabService) GetProtectedBranches(projectID interface{}) ([]*gitlab.ProtectedBranch, error) {
	branches, _, err := s.client.ProtectedBranches.ListProtectedBranches(projectID, nil)
	return branches, err
}

// Additional functions for Variables (Secrets) API would go here 
// using s.client.ProjectVariables.ListVariables()

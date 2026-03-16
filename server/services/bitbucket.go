package services

// BitbucketService placeholder for Bitbucket API logic.
// Unlike GitHub & GitLab, Bitbucket's standard Go SDK is less officially maintained.
// Often requires raw HTTP calls to https://api.bitbucket.org/2.0/

type BitbucketService struct {
	Token string
}

func NewBitbucketService(token string) *BitbucketService {
	return &BitbucketService{Token: token}
}

// GetBranchRestrictions fetches rules for a Bitbucket repo
func (s *BitbucketService) GetBranchRestrictions(workspace, repoSlug string) error {
	// Implementation requires standard net/http with Bearer/Basic auth
	return nil
}

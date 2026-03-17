# Enterprise Repository Migration Platform

A modern, minimal, and professional platform designed to centralize and automate repository migrations and management across GitHub, GitLab, and Bitbucket.

## 🚀 Overview

This platform provides a unified dashboard for enterprise organizations to discover, manage, and migrate their source code assets. It features a robust Go backend for high-performance API interactions and a sleek Next.js frontend built with Tailwind CSS.

## 🏗 Architecture

The application follows a decoupled client-server architecture:

### Backend (Go / Fiber)
- **Framework**: [Fiber](https://gofiber.io/) - A high-performance web framework inspired by Express.
- **ORM**: [GORM](https://gorm.io/) - Developer-friendly ORM for Golang.
- **Database**: PostgreSQL (via GORM).
- **Authentication**: JWT-based sessions with HTTPOnly cookies and OAuth 2.0 integration.
- **Service Layer**: Platform-specific adapters (GitHub, GitLab, Bitbucket) for repository synchronization.
- **Concurrency**: Leverages Go routines for efficient multi-platform repo syncing.

### Frontend (Next.js / Tailwind CSS)
- **Framework**: [Next.js](https://nextjs.org/) - React framework for production-grade web applications.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework for custom, modern designs.
- **Icons**: [React Icons](https://react-icons.github.io/react-icons/) (Fi, Si sets).
- **Architecture**: Component-based layout with server-side repository querying and pagination.

## 🛠 Key Features

- **Unified Dashboard**: Single pane of glass for all your repositories.
- **OAuth Integration**: Securely link GitHub, GitLab, and Bitbucket accounts.
- **Server-side Search & Pagination**: Optimized for enterprise-scale repository lists.
- **Migration Wizard**: (In Progress) Structured workflow for moving repositories between platforms.
- **RBAC & Secrets Management**: Centralized control over repository access and workflow secrets.

## 🚥 Getting Started

### Prerequisites
- Go 1.22+
- Node.js 20+
- PostgreSQL instance

### Backend Setup
1. Navigate to `/server`.
2. Copy `.env.example` to `.env` (or create one).
3. Update OAuth credentials:
   ```env
   GITHUB_CLIENT_ID=...
   GITHUB_CLIENT_SECRET=...
   BITBUCKET_CLIENT_ID=...
   BITBUCKET_CLIENT_SECRET=...
   JWT_SECRET=...
   ```
4. Run the server: `go run main.go`

### Frontend Setup
1. Navigate to `/app`.
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`

## 📄 License

This project is licensed under the [BSD 3-Clause License](LICENSE).

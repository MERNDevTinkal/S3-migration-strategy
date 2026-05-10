# MERN Auth, Posts, and AWS S3 Upload Platform

This repository contains a production-style MERN application with JWT-based authentication, protected CRUD operations for posts, and direct file storage in Amazon S3. The project is structured as a split frontend/backend workspace and is suitable for learning or extending into a real deployment.

## What This Project Solves

The application demonstrates how to build a full-stack workflow where:

- users authenticate with secure tokens
- authenticated users manage their own posts
- each post can include multiple attachments
- attachments are stored in cloud object storage (AWS S3), not on local disk

This design avoids local server storage bottlenecks and aligns with cloud-native architectures where stateless API servers and object storage are preferred.

## Core Capabilities

- JWT authentication with signup, login, logout, and current-user profile endpoint
- user-scoped post CRUD operations
- multipart file uploads for images, video, audio, and document formats
- automatic file categorization into S3 key prefixes:
  - `uploads/images/`
  - `uploads/videos/`
  - `uploads/audio/`
  - `uploads/docs/`
- attachment metadata persisted in MongoDB
- S3 cleanup logic when operations fail or when posts are updated/deleted
- React + Redux Toolkit frontend with API token injection via Axios interceptor

## Technology Stack

- frontend: React 18, Vite, React Router, Redux Toolkit, Axios
- backend: Node.js, Express, Mongoose, Multer, multer-s3, AWS SDK v3
- auth: JSON Web Tokens (JWT)
- database: MongoDB
- object storage: Amazon S3

## Architecture Overview

### Frontend

- SPA built with Vite and React
- route protection through authenticated state
- centralized auth/post state slices in Redux Toolkit
- `Authorization: Bearer <token>` added automatically to API requests

### Backend

- Express API with modular routes/controllers/middleware
- validation using `express-validator`
- user isolation: posts are always queried and mutated by authenticated user id
- global not-found and error middleware

### Data Layer

- `User` model stores identity and hashed password
- `Post` model stores title, description (`about`), and attachment metadata
- attachment metadata includes:
  - original name
  - S3 object key (`fileName`)
  - MIME type
  - size
  - URL (`s3Url`)

### Storage Layer (S3)

- upload middleware streams files directly to S3 using `multer-s3`
- no local `uploads` serving is required for runtime access
- API responses return S3-backed attachment URLs

## S3 Migration Strategy (Why It Matters)

This codebase already reflects the shift from local file storage to S3-backed storage:

- upload pipeline writes to S3 instead of filesystem paths
- post attachments are stored as S3 object metadata
- delete/update flows remove stale objects from S3 to prevent orphaned files

Benefits:

- better horizontal scalability for backend instances
- persistent storage independent of application server lifecycle
- simpler deployment on cloud hosts and container platforms

## Repository Layout

```text
frontend/
  src/
    api/
    components/
    pages/
    store/
server/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
README.md
.gitignore
```

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm 9+
- MongoDB instance
- AWS account with an S3 bucket and valid credentials

## Environment Setup

### Backend environment

Copy [server/.env.example](server/.env.example) to `server/.env` and set values.

Required variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/mern_auth_posts
JWT_SECRET=replace_with_a_long_secret
CLIENT_URL=http://localhost:5173
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_BUCKET_NAME=your_bucket_name
AWS_REGION=us-east-1
```

### Frontend environment

Copy [frontend/.env.example](frontend/.env.example) to `frontend/.env`.

```env
VITE_SERVER_URL=http://localhost:5000
VITE_API_BASE_URL=http://localhost:5000/api
```

## Local Development

Install dependencies:

```bash
cd server
npm install

cd ../frontend
npm install
```

Run backend:

```bash
cd server
npm run dev
```

Run frontend:

```bash
cd frontend
npm run dev
```

Default URLs:

- frontend: `http://localhost:5173`
- backend health: `http://localhost:5000/api/health`

## API Reference

Base URL: `http://localhost:5000/api`

Auth endpoints:

- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/logout` (protected)
- `GET /auth/me` (protected)

Post endpoints:

- `POST /posts` (protected, multipart)
- `GET /posts` (protected)
- `GET /posts/:id` (protected)
- `PUT /posts/:id` (protected, multipart)
- `DELETE /posts/:id` (protected)

Upload field name:

- `attachments`

Upload constraints:

- maximum file size: 5 MB per file
- maximum files per request: 10

## Security Notes

- passwords are hashed with bcrypt before persistence
- JWT secret should be long and random in production
- never commit real `.env` secrets
- prefer IAM roles in production over long-lived access keys

## Production Hardening Recommendations

- add rate limiting and stricter CORS policy
- add structured logging and monitoring
- enable S3 bucket policies and least-privilege IAM permissions
- consider pre-signed URL upload/download patterns for large media workflows
- add automated tests for auth and file lifecycle behavior

## Troubleshooting

- `Invalid credentials` on login: verify seeded user and password hashing flow
- upload errors: verify bucket name, region, and AWS credentials
- missing files in responses: check attachment metadata and S3 key paths
- CORS issues: confirm `CLIENT_URL` matches frontend origin exactly

## License

This project is provided for educational and development use. Add your preferred license if you plan to publish or distribute it.

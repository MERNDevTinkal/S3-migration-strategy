# MERN Auth + Posts App

A full-stack MERN project with authentication and post management.

## Features

- User auth with JWT:
  - Signup
  - Login
  - Logout
  - Profile details (`/me`)
- Post management:
  - Create post (`title`, `about`)
  - Upload multiple attachments (max 5 MB per file)
  - Fetch all posts
  - Fetch post by id (for edit)
  - Update post
- Attachment support:
  - Images
  - Videos
  - Audio
  - Documents (PDF, DOC/DOCX, TXT, ZIP)
- Upload storage separated by type in server:
  - `server/uploads/images`
  - `server/uploads/videos`
  - `server/uploads/audio`
  - `server/uploads/docs`
- Redux Toolkit state management in frontend

## Project Structure

```
frontend/
server/
README.md
.gitignore
```

## Tech Stack

- Frontend: React, Vite, Redux Toolkit, Axios
- Backend: Node.js, Express, Mongoose, JWT, Multer
- Database: MongoDB (localhost)

## Prerequisites

- Node.js (latest LTS recommended)
- npm
- MongoDB running locally (default: `mongodb://127.0.0.1:27017`)

## Environment Variables

### Server

Copy `server/.env.example` to `server/.env` and update values as needed.

Example:

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/mern_auth_posts
JWT_SECRET=replace_with_a_long_secret
CLIENT_URL=http://localhost:5173
```

### Frontend

Copy `frontend/.env.example` to `frontend/.env`.

Example:

```
VITE_SERVER_URL=http://localhost:5000
VITE_API_BASE_URL=http://localhost:5000/api
```

## Installation

Install dependencies in both apps:

```bash
cd server
npm install

cd ../frontend
npm install
```

## Run the App

### 1) Start backend

```bash
cd server
npm run dev
```

### 2) Start frontend

```bash
cd frontend
npm run dev
```

Frontend default URL: `http://localhost:5173`

## API Summary

Base URL: `http://localhost:5000/api`

### Auth

- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/logout` (Bearer token)
- `GET /auth/me` (Bearer token)

### Posts

- `POST /posts` (Bearer token, multipart form)
- `GET /posts` (Bearer token)
- `GET /posts/:id` (Bearer token)
- `PUT /posts/:id` (Bearer token, multipart form)
- `DELETE /posts/:id` (Bearer token)

## Notes

- Attachments are uploaded using form field name: `attachments`.
- Max file size is `5 MB` per file.
- Runtime uploaded files are ignored by git via `.gitignore`.

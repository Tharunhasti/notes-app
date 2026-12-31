# Notespace – Full-Stack Notes Application

A full-stack notes application built as part of my Forward Deployed Engineer (FDE) preparation.

## Features

- User registration and login
- JWT-based authentication
- Create, view, edit, and delete notes
- Search notes
- User-specific data isolation
- Input validation on frontend and backend
- Toast notifications for user actions
- PostgreSQL database integration

## Technology Stack

**Frontend**

- React
- Vite
- JavaScript
- CSS
- Axios

**Backend**

- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcryptjs

**Database & Tools**

- PostgreSQL
- Docker
- Git and GitHub

## Project Structure

```text
notes-app/
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── db.js
│   ├── server.js
│   └── .env (not committed)
├── frontend/
│   ├── src/
│   └── package.json
└── README.md
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/Tharunhasti/notes-app.git
cd notes-app
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
JWT_SECRET=your_jwt_secret
DB_USER=your_database_user
DB_HOST=localhost
DB_NAME=your_database_name
DB_PASSWORD=your_database_password
DB_PORT=5433
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint             | Description          |
| ------ | -------------------- | -------------------- |
| POST   | `/api/auth/register` | Register a user      |
| POST   | `/api/auth/login`    | Login                |
| GET    | `/api/notes`         | Get user's notes     |
| POST   | `/api/notes`         | Create a note        |
| PUT    | `/api/notes/:id`     | Update a note        |
| DELETE | `/api/notes/:id`     | Delete a note        |
| GET    | `/health`            | Backend health check |

## Security

- Passwords are hashed before storage.
- JWT authentication protects private routes.
- Notes are associated with individual users.
- Database credentials and JWT secrets are stored in environment variables.

## Project Status

Core full-stack functionality implemented. Further improvements and integrations are planned.

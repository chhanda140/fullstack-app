# Full Stack Web Application

A complete full stack web application built with React.js, Node.js, Express, and MongoDB.

## Features

- JWT Authentication (login, protected routes, auto-logout on token expiry)
- Login page with form validation (email format, empty field checks, error messages)
- Dashboard with stats overview
- Full CRUD for Leads, Tasks, and Users
- Responsive, clean UI
- Logout functionality

## Tech Stack

| Layer    | Technology                    |
|----------|-------------------------------|
| Frontend | React.js, React Router, Axios |
| Backend  | Node.js, Express.js           |
| Database | MongoDB, Mongoose             |
| Auth     | JWT, bcrypt                   |

## Project Structure

```
project/
├── backend/
│   ├── models/User.js
│   ├── routes/auth.js
│   ├── routes/dashboard.js
│   ├── middleware/authMiddleware.js
│   ├── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── api/axios.js
    │   ├── components/ProtectedRoute.jsx
    │   ├── pages/Login.jsx
    │   ├── pages/Dashboard.jsx
    │   ├── App.jsx
    │   └── index.js
    └── package.json
```

## Setup Instructions

### Prerequisites
- Node.js v16+
- MongoDB (local or MongoDB Atlas)

### Backend

```bash
cd backend
npm install
```

Edit `.env` with your MongoDB URI:
```
MONGO_URI=mongodb://localhost:27017/fsapp
JWT_SECRET=your_secret_key_here
PORT=5000
```

Start the server:
```bash
npm start
```

Seed a test user (run once):
```bash
curl -X POST http://localhost:5000/api/auth/seed
```

### Frontend

```bash
cd frontend
npm install
npm start
```

App runs at `http://localhost:3000`

## Test Credentials

```
Email:    test@example.com
Password: password123
```

## API Endpoints

| Method | Endpoint                    | Auth | Description        |
|--------|-----------------------------|------|--------------------|
| POST   | /api/auth/login             | No   | Login              |
| POST   | /api/auth/seed              | No   | Create test user   |
| GET    | /api/dashboard/leads        | Yes  | Get all leads      |
| POST   | /api/dashboard/leads        | Yes  | Create lead        |
| PUT    | /api/dashboard/leads/:id    | Yes  | Update lead        |
| DELETE | /api/dashboard/leads/:id    | Yes  | Delete lead        |
| GET    | /api/dashboard/tasks        | Yes  | Get all tasks      |
| POST   | /api/dashboard/tasks        | Yes  | Create task        |
| PUT    | /api/dashboard/tasks/:id    | Yes  | Update task        |
| DELETE | /api/dashboard/tasks/:id    | Yes  | Delete task        |
| GET    | /api/dashboard/users        | Yes  | Get all users      |
| POST   | /api/dashboard/users        | Yes  | Add user           |
| DELETE | /api/dashboard/users/:id    | Yes  | Remove user        |

## Deployment

- Frontend → [Vercel](https://vercel.com) (import GitHub repo, auto-detects React)
- Backend  → [Render](https://render.com) (new Web Service, build: `npm install`, start: `node server.js`)

After deploying backend, update `frontend/src/api/axios.js`:
```js
baseURL: 'https://your-backend.onrender.com/api'
```

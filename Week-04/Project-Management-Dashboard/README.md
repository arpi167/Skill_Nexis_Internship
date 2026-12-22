# TaskFlow - Project Management Dashboard

TaskFlow is a responsive MERN project management dashboard for organizing projects, assigning tasks, collaborating with team members, and monitoring delivery progress.

## Overview

The application provides JWT authentication, role-aware project and task access, a drag-and-drop Kanban board, calendar deadlines, team workload views, notifications, activities, and database-backed analytics.

## Technology Stack

- React 19, React Router, Vite
- Express 5, Node.js 20+
- MongoDB and Mongoose
- JWT and bcrypt
- Recharts
- dnd-kit
- Lucide React
- Jest/Supertest-compatible Node test tooling

## Features

- Registration, login, persistent sessions, logout, and protected routes
- Project CRUD, search, filtering, status, priority, and team members
- Task CRUD, assignment, status, priority, filtering, and sorting
- Three-column Kanban board with persisted drag-and-drop updates
- Monthly deadline calendar with overdue and completed task states
- Team directory and individual workloads
- Dashboard statistics and recent activities calculated from MongoDB
- Interactive status, priority, trend, project, and productivity analytics
- Notifications, activities, centralized validation, and role authorization

## Architecture

```mermaid
flowchart LR
  Browser[React SPA] -->|REST /api| API[Express API]
  API --> Auth[JWT Middleware]
  API --> Controllers[Route Handlers]
  Controllers --> Mongo[(MongoDB)]
  API --> Response[JSON Responses]
  Response --> Browser
```

```text
Project-Management-Dashboard/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   └── main.jsx
│   ├── .env.example
│   └── vite.config.js
└── server/
    ├── src/
    │   ├── config/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   └── utils/
    ├── tests/
    ├── .env.example
    └── src/server.js
```

## Database Models

- `User`: name, unique email, password hash, role, title, avatar color
- `Project`: owner, members, description, dates, priority, status
- `Task`: project, assignee, description, dates, priority, status
- `Activity`: user, project, task, activity type, message
- `Notification`: user, message, type, read state

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/projects` | List/create projects |
| GET/PUT/DELETE | `/api/projects/:id` | Project detail/update/delete |
| GET/POST | `/api/tasks` | List/create tasks |
| GET/PUT/DELETE | `/api/tasks/:id` | Task detail/update/delete |
| GET | `/api/dashboard/stats` | Live dashboard statistics |
| GET | `/api/dashboard/activities` | Recent activities |
| GET | `/api/team` | Team members |
| GET | `/api/team/:id` | Member workload |
| GET | `/api/analytics/overview` | Chart data |
| GET | `/api/calendar` | Deadline events |
| GET/PATCH | `/api/notifications` | Notifications |

## Installation

Requirements: Node.js 20+, npm, and MongoDB or MongoDB Atlas.

```powershell
Set-Location Week-04\Project-Management-Dashboard\server
npm install
Copy-Item .env.example .env
npm run dev
```

Set `MONGODB_URI` and a strong `JWT_SECRET` in `server/.env`.

In another terminal:

```powershell
Set-Location Week-04\Project-Management-Dashboard\client
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

Backend:

- `PORT`: API port, default `4104`
- `MONGODB_URI`: MongoDB connection URI
- `JWT_SECRET`: private JWT signing secret
- `CLIENT_ORIGIN`: allowed frontend origin

Frontend:

- `VITE_API_URL`: API base URL; local development uses `/api`

## Testing

```powershell
Set-Location server
npm install
npm test
```

The test suite verifies health, structured route errors, and protected-route authentication. Database-backed integration tests require a running MongoDB instance and an isolated test database.

```powershell
Set-Location client
npm run build
```

## Deployment

### Backend

Deploy `server/` to Render using `render.yaml` or a Render Web Service. Set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN` in Render environment settings. Use MongoDB Atlas for the database.

### Frontend

Deploy `client/` to Vercel. Set `VITE_API_URL` to the deployed backend URL plus `/api`, for example `https://taskflow-api.onrender.com/api`. `vercel.json` enables SPA route rewrites.

No `.env` files or credentials are committed.

## Screenshots

> Add application screenshots here:
>
> ![Dashboard](./screenshots/dashboard.png)
>
> ![Kanban Board](./screenshots/kanban.png)

## Future Enhancements

- Email and push notifications
- Comment threads and file attachments
- Fine-grained workspace permissions
- Real-time collaboration with WebSockets
- Audit logs and exportable reports

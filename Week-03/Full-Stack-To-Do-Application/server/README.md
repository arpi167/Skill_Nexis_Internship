# Full Stack To-Do API

This project copies the Week 2 To-Do REST API and connects it to a React
frontend. It adds user registration and JWT authentication so each account
can only access its own tasks.

## Requirements and setup

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB connection URI

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Set a private, random `JWT_SECRET` in `.env`. The API listens on port `4101`.
Keep `.env` private and never commit it.

## Routes

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Bearer token |
| GET | `/api/tasks?completed=false` | Bearer token |
| POST | `/api/tasks` | Bearer token |
| GET | `/api/tasks/:id` | Bearer token |
| PATCH | `/api/tasks/:id` | Bearer token |
| DELETE | `/api/tasks/:id` | Bearer token |

The task API is copied from Week 2 and extended with an owner reference,
authorization checks, and an optional completed filter. The client uses React
Router and the Fetch API; Vite proxies `/api` requests to this server.

Run the API integration tests with `npm test`. Tests use a unique temporary
database and default to `mongodb://127.0.0.1:27017`.

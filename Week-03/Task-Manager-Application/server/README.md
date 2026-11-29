# Task Manager API

A standalone Express and MongoDB API for a personal task manager. Registration
and login issue JWTs; task data is private to the account that created it.

## Setup

Requires Node.js 20+ and MongoDB.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Set a private random `JWT_SECRET` in `.env`. The API listens on port `4103`.

## Routes

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Bearer token |
| GET | `/api/tasks?status=todo&priority=high&search=report` | Bearer token |
| POST | `/api/tasks` | Bearer token |
| GET | `/api/tasks/:id` | Bearer token |
| PATCH | `/api/tasks/:id` | Bearer token |
| DELETE | `/api/tasks/:id` | Bearer token |

Task statuses are `todo`, `in-progress`, and `completed`; priorities are
`low`, `medium`, and `high`. Due dates are optional. Filtering supports status,
priority, and a short text search across title and description.

Run `npm test` with a reachable MongoDB server; tests use a unique temporary
database and default to `mongodb://127.0.0.1:27017`.

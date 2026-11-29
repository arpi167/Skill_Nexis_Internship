# Task Manager Application

A separate full-stack task manager with registration, login, owner-only task
CRUD, status and priority controls, due dates, and search/filter support.
The React client uses Context API, React Router, and the Fetch API.

## Requirements

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB connection URI

## Start the API

In the first terminal:

```powershell
Set-Location server
npm install
Copy-Item .env.example .env
npm run dev
```

Set a private, random `JWT_SECRET` in `server/.env`. The API listens on port
`4103` by default.

## Start the React client

In a second terminal:

```powershell
Set-Location client
npm install
npm run dev
```

Open `http://localhost:5175`. The task board supports status, priority, and
text-search filters. Vite proxies `/api` requests to the local API.

## Verify

Run `npm test` from `server/`; the integration test requires MongoDB and uses a
unique temporary database. Run `npm run build` from `client/`.

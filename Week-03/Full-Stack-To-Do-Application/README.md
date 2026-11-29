# Full Stack To-Do Application

The Week 2 To-Do API is copied into this project and integrated with a React
client. Users can register, sign in, and manage only their own tasks. The client
uses React Router for sign-in, registration, and protected task routes.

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
`4101` by default.

## Start the React client

In a second terminal:

```powershell
Set-Location client
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the local API.
Set `VITE_API_URL` in `client/.env` only when connecting to a separately hosted
API. The browser keeps the access token in session storage for this learning
project.

## Verify

Run `npm test` from `server/`; the integration test requires MongoDB and uses a
unique temporary database. Run `npm run build` from `client/`.

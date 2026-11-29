# To-Do List REST API

A standalone Express API that stores tasks in MongoDB with Mongoose.

## Requirements

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB connection URI

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Set `MONGODB_URI` in `.env` to your own database URI when needed. The API
listens on port `3001` by default.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get a task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Task fields: `title` (required, up to 120 characters), `description`
(optional, up to 1,000 characters), and `completed` (boolean).

Example request body:

```json
{
  "title": "Review Express routing",
  "description": "Try each endpoint in Postman",
  "completed": false
}
```

All successful responses return the resource in a `data` property. Errors use
an `error` object with a stable code and message. Invalid IDs and request bodies
return a 400 response; missing tasks return 404.

## Testing with Postman

Set the base URL to `http://localhost:3001`. Create a task with `POST
/api/tasks`, then use the returned `_id` in the GET, PATCH, and DELETE routes.
For PATCH, send only the fields to change.

Run the integration tests with `npm test`. Tests use a temporary database and
require a reachable MongoDB server at `MONGODB_URI_TEST`, or at
`mongodb://127.0.0.1:27017` by default.

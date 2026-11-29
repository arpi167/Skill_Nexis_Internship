# Notes App Backend

A standalone notes API with MongoDB persistence. Users register and log in to
receive a JWT; every notes route requires that token and only returns notes
belonging to the signed-in user.

## Requirements and setup

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB connection URI

```powershell
npm install
Copy-Item .env.example .env
```

Set a private, random `JWT_SECRET` in `.env`. For example, generate one with
`node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`.
Set `MONGODB_URI` to your own database URI when needed, then run:

```powershell
npm run dev
```

The API listens on port `3003` by default. Keep `.env` private and never commit
it.

## Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Sign in and receive a JWT |
| GET | `/api/notes` | Bearer token | List your notes |
| POST | `/api/notes` | Bearer token | Create a note |
| GET | `/api/notes/:id` | Bearer token | Get one of your notes |
| PATCH | `/api/notes/:id` | Bearer token | Update one of your notes |
| DELETE | `/api/notes/:id` | Bearer token | Delete one of your notes |

Register with `name`, `email`, and `password`; login with `email` and
`password`. Both return `data.user` and `data.token`. Send
`Authorization: Bearer <token>` with each notes request.

Note fields: `title` (required, up to 120 characters) and `content` (optional,
up to 10,000 characters). A user cannot read, update, or delete another user's
notes.

Run `npm test` with a reachable MongoDB server; tests use a unique temporary
database and default to `mongodb://127.0.0.1:27017`.

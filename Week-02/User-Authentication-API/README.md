# User Authentication API

A standalone Express API for registering users, securely hashing passwords,
and issuing JSON Web Tokens (JWTs).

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

The API listens on port `3002` by default. Keep `.env` private and never commit
it.

## Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Verify credentials and receive a JWT |
| GET | `/api/auth/me` | Bearer token | Get the signed-in user's profile |

Register and login request bodies:

```json
{
  "name": "Alex",
  "email": "alex@example.com",
  "password": "a-unique-password"
}
```

Login only requires `email` and `password`. A successful response includes
`data.user` and `data.token`. Send protected requests with
`Authorization: Bearer <token>`. Passwords are hashed with bcrypt and are never
returned by the API. Authentication endpoints are rate-limited.

For testing in Postman, start the API and use `http://localhost:3002` as the
base URL. Run `npm test` with a reachable MongoDB server; tests use a unique
temporary database and default to `mongodb://127.0.0.1:27017`.

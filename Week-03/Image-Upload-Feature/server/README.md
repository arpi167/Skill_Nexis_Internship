# Image Upload API

A Multer-powered Express API that accepts JPG, PNG, and WebP files up to 5 MB.
Files are validated and saved to local disk; MongoDB stores their display
metadata. Uploaded images are served from `/uploads`.

## Setup

Requires Node.js 20+ and MongoDB.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

The API listens on port `4102`. Local uploads are stored in `uploads/`, which
is ignored by Git. Set `MONGODB_URI` and `CLIENT_ORIGIN` in `.env` as needed.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/images` | List the latest 60 uploaded images |
| POST | `/api/images` | Upload one image using multipart field `image` |
| GET | `/uploads/:filename` | Display an uploaded image |

Use the React client to select an image, preview it before upload, and see the
saved image in the gallery. The upload route checks both the declared MIME type
and the file signature. Tests use a unique temporary database and require
MongoDB at `MONGODB_URI_TEST`, or `mongodb://127.0.0.1:27017` by default.

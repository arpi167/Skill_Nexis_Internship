# Image Upload Feature

A React client and Express API for previewing and uploading JPG, PNG, and WebP
images. Multer enforces a 5 MB limit; the server checks the file signature,
saves the image to local disk, and stores its metadata in MongoDB.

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

The API listens on port `4102`. Uploaded files are stored under `server/uploads`
and are excluded from Git; MongoDB stores their metadata.

## Start the React client

In a second terminal:

```powershell
Set-Location client
npm install
npm run dev
```

Open `http://localhost:5174`. Select an image to preview it, then upload it to
the gallery. Vite proxies the API and image requests to the local server.

## Verify

Run `npm test` from `server/`; the integration test requires MongoDB and uses a
unique temporary database. Run `npm run build` from `client/`.

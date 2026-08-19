# Snip — MERN URL Shortener

A full-stack URL shortener built with MongoDB, Express, React, and Node.js. Paste a long URL, get a short one back, with click tracking, optional custom codes, and optional expiry.

Tested end-to-end: URL creation, duplicate handling, validation, redirects, click counting, custom codes, and 404s all pass automated checks before packaging.

## Project structure

```
url-shortener/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── UrlForm.jsx       # input form (URL + optional custom code)
│   │   │   ├── ResultTicket.jsx  # shortened link result card
│   │   │   └── HistoryList.jsx   # session history
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── vercel.json         # Vercel deploy config
├── server/                 # Express + MongoDB backend
│   ├── config/db.js        # MongoDB connection
│   ├── models/Url.js       # Mongoose schema (with TTL expiry index)
│   ├── controllers/urlController.js
│   ├── routes/urlRoutes.js
│   ├── middleware/errorHandler.js
│   ├── server.js           # entry point
│   └── .env.example
├── render.yaml              # Render deploy config (backend)
└── README.md
```

## Local setup

### 1. Backend

```bash
cd server
cp .env.example .env
# edit .env and add your MongoDB connection string (see below)
npm install
npm run dev          # starts on http://localhost:5000
```

**Get a free MongoDB database:** create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas), grab the connection string, and paste it into `MONGO_URI` in `server/.env`.

### 2. Frontend

```bash
cd client
npm install
npm run dev           # starts on http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://localhost:5000` automatically (see `client/vite.config.js`), so you don't need to set `VITE_API_URL` locally.

Open `http://localhost:5173` and try shortening a link.

## API reference

| Method | Route | Description |
|---|---|---|
| POST | `/api/shorten` | Create a short URL. Body: `{ originalUrl, customCode?, expiresInDays? }` |
| GET | `/api/stats/:shortCode` | Get click count and metadata for a short code |
| GET | `/:shortCode` | Redirects to the original URL |
| GET | `/health` | Health check (used by deploy platforms) |

## Deployment

You have two options: deploy backend and frontend separately (recommended, more flexible), or deploy as a single service.

### Option A — Separate deploys (recommended)

**Backend → Render**
1. Push this repo to GitHub.
2. On [Render](https://render.com), create a new Web Service, point it at your repo, and it will pick up `render.yaml` automatically (root directory `server`).
3. Set environment variables in the Render dashboard: `MONGO_URI` (your Atlas string), `BASE_URL` (your Render URL, e.g. `https://url-shortener-api.onrender.com`), `CLIENT_URL` (your frontend URL, once deployed).

**Frontend → Vercel**
1. Import the repo into [Vercel](https://vercel.com), set the root directory to `client`.
2. Set environment variable `VITE_API_URL` to your Render backend URL.
3. Deploy. Vercel picks up `client/vercel.json` automatically.

Once both are live, update `CLIENT_URL` on Render to match your Vercel domain (for CORS).

### Option B — Single deploy (backend serves the frontend)

The Express server is already wired to serve the React build in production:

```bash
cd client && npm run build     # outputs to client/dist
cd ../server && NODE_ENV=production npm start
```

Deploy the whole repo to a single Node host (Render, Railway, Fly.io). Set `NODE_ENV=production` and `MONGO_URI`, and the Express server will serve the built React app alongside the API on one URL — no separate frontend deploy needed.

## Notes

- Short codes are 7 characters via `nanoid`, or a custom code if you provide one.
- Duplicate long URLs return the existing short code instead of creating a new one.
- Links can optionally expire (`expiresInDays` in the API) — MongoDB's TTL index cleans them up automatically.
- Rate limiting (50 requests / 15 min per IP) is applied to `/api/shorten` to prevent abuse.

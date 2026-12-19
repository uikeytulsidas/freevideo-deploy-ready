# FreeVideo.in Deployment Ready Project

This package is separated for production deployment:

```text
freevideo-deploy-ready/
  frontend/   Astro frontend only
  backend/    Express backend only
  .gitignore
  README.md
```

## Local setup

### 1. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:4321
```

Frontend environment:

```env
PUBLIC_API_BASE_URL=http://localhost:5000
PUBLIC_API_URL=https://api.freevideo.in
```

The frontend uses `PUBLIC_API_BASE_URL` in local development and `PUBLIC_API_URL` when building for production.

### 2. Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

Backend environment:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:4321,https://freevideo.in,https://www.freevideo.in
PUBLIC_BACKEND_URL=http://localhost:5000,https://freevideo.in
PUBLIC_API_URL=https://api.freevideo.in
MAX_QUALITY=4320
FILE_TTL_MINUTES=60
ALLOW_UNLISTED_SITES=false
API_RATE_LIMIT=80
DOWNLOAD_RATE_LIMIT=15
MAX_URL_LENGTH=2048
YTDLP_BIN=yt-dlp
YTDLP_TIMEOUT_MS=600000
```

Check backend:

```text
http://localhost:5000/api/health
```

## Required server tools

Install `yt-dlp` and `ffmpeg` on the backend hosting server.

Windows local:

```powershell
py -m pip install -U yt-dlp
winget install Gyan.FFmpeg
```

Check:

```powershell
yt-dlp --version
ffmpeg -version
```

If `yt-dlp` is not found, set `YTDLP_BIN` in `backend/.env` to the full path or use:

```env
YTDLP_BIN=py -m yt_dlp
```

## Production domains

Recommended deployment:

```text
https://freevideo.in      -> frontend hosting
https://www.freevideo.in  -> frontend hosting
https://api.freevideo.in  -> backend hosting
```

Cloudflare DNS:

```text
freevideo.in       A/CNAME -> frontend host
www.freevideo.in   CNAME   -> frontend host
api.freevideo.in   CNAME   -> backend host
```

## Build commands

Frontend hosting:

```bash
cd frontend
npm install
npm run build
```

Backend hosting:

```bash
cd backend
npm install
npm start
```

For production backend env, set:

```env
NODE_ENV=production
PUBLIC_API_URL=https://api.freevideo.in
FRONTEND_URL=https://freevideo.in,https://www.freevideo.in
```

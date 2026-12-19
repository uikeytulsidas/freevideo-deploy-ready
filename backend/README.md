# FreeVideo.in Backend

Express backend API only.

## Local run

```bash
npm install
npm run dev
```

## Production run

```bash
npm install
npm start
```

## Environment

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

## Check tools

```bash
npm run check:tools
```

## Health check

```text
/api/health
```

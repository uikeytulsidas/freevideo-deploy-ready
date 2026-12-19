# FreeVideo.in Frontend

Astro frontend only.

## Local run

```bash
npm install
npm run dev
```

## Environment

```env
PUBLIC_API_BASE_URL=http://localhost:5000
PUBLIC_API_URL=https://api.freevideo.in
```

- Local dev uses `PUBLIC_API_BASE_URL`.
- Production build uses `PUBLIC_API_URL`.

## Production build

```bash
npm run build
```

Deploy the generated `dist/` folder to your frontend host.

# Deployment

Car-CRM-ERP is a standard Next.js application. Demo data lives in the browser,
so no environment variables are required for a default deployment.

## Build + start (writable Node host)

```bash
npm install
npm run build
npm run start        # production server on :3000
```

A host with a persistent, writable disk is required if you want local document
PDF uploads to survive restarts.

## Vercel / serverless

1. Push the repository to Git.
2. Import the repo in Vercel.
3. Framework preset: **Next.js** (auto-detected).
4. Build command: `npm run build`.

Serverless filesystems are read-only/ephemeral, so the local PDF upload route
will not work there. Replace `app/api/documents/upload/route.ts` and
`lib/pdf-upload.ts` with object storage (for example Supabase Storage) and keep
the same `fileUrl` / `fileName` / `fileSize` metadata on documents.

## Netlify

- Build command: `npm run build`
- Publish directory: leave the Next.js default (Netlify Next plugin)

The same PDF-storage caveat applies.

## GitHub Pages (static demo)

The repository includes `.github/workflows/deploy-pages.yml`, which builds a
static export and publishes it whenever `main` is pushed.

- URL: `https://<owner>.github.io/<repo>/` (or `https://<owner>.github.io/`
  when the repo is named `<owner>.github.io`)
- Enable **Settings → Pages → Build and deployment → Source: GitHub Actions**
  once; the workflow does the rest.
- The workflow passes the correct `NEXT_PUBLIC_BASE_PATH` and
  `NEXT_PUBLIC_SITE_URL`, then runs `npm run build:pages`.
- `npm run build:pages` moves `app/api` aside for the export (Pages cannot run
  route handlers) and restores it afterwards.
- PDF upload is disabled in the static demo (`NEXT_PUBLIC_STATIC_DEMO=true`);
  seeded sample PDFs still preview. Receipts print normally.
- The demo is read-only from GitHub's perspective — edits live in the visitor's
  browser via `localStorage`, so each visitor has their own copy.

To preview the static export locally:

```bash
GITHUB_PAGES=true \
NEXT_PUBLIC_BASE_PATH=/Car-ERP-CRM \
NEXT_PUBLIC_SITE_URL=https://<owner>.github.io/Car-ERP-CRM \
npm run build:pages
npx serve out        # then open /Car-ERP-CRM/
```

## Docker (self-hosting)

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
EXPOSE 3000
CMD ["npm", "run", "start"]
```

Mount a volume over `/app/public/documents/uploads` to keep uploaded PDFs across
container restarts.

## Health check

After deploy, visit `/dashboard` and `/documents`.

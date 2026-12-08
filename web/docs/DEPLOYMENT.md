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

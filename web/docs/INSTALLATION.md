# Installation

## Requirements

- **Node.js 20+** (Next.js 16 requires it).
- **npm** — use npm for this repository; do not mix lockfiles.

## Install dependencies

```bash
npm install
```

## Start development

```bash
npm run dev
```

Open http://localhost:3000. The root route redirects to `/dashboard`.

## Production build

```bash
npm run build
npm run start
```

## Available scripts

| Script                  | Description                                |
| ----------------------- | ------------------------------------------ |
| `npm run dev`           | Start the dev server                       |
| `npm run build`         | Create an optimized production build       |
| `npm run start`         | Serve the production build                 |
| `npm run lint`          | ESLint check                               |
| `npm run typecheck`     | TypeScript type checking (`tsc --noEmit`)  |
| `npm run format`        | Format all files with Prettier             |
| `npm run release:check` | lint + typecheck + build                   |

## Local PDF uploads

Document PDFs are written to `public/documents/uploads/` by a Node route
handler. That folder is git-ignored and created on first upload. This feature
needs a writable filesystem, so it works with `npm run dev` and `npm run start`
but not on read-only/serverless hosts; see [Deployment](DEPLOYMENT.md).

## Troubleshooting

- **Port already in use** — Next.js picks the next free port; check the terminal.
- **TypeScript errors after a fresh clone** — run `npm install`, then
  `npm run build` to generate `.next/types`.
- **Upload fails with a storage error** — make sure `public/documents/uploads/`
  is writable, or run in development instead of a read-only host.

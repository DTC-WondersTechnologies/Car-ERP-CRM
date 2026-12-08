# Customization

## Brand name & metadata

Edit `config/site.ts`:

```ts
export const siteConfig = {
  name: "Car-CRM-ERP",
  description: "ERP & CRM for Bingwa Wa Magari Used Company Ltd…",
  version: "0.1.0",
  url: "https://dtc-wonderstechnologies.github.io/Car-ERP-CRM", // update when you deploy
  author: {
    name: "Bingwa Wa Magari Used Company Ltd",
    url: "https://dtc-wonderstechnologies.github.io/Car-ERP-CRM",
  },
};
```

The name feeds the sidebar wordmark, page titles (`%s | Car-CRM-ERP`), Open
Graph metadata, `robots.txt` and `sitemap.xml`. The shared demo user (name,
email, role, bio) is `demoUser` in the same file and is used by the header menu,
profile, account settings and lock screens.

Brand assets:

- `public/images/logo1.png` — source logo
- `components/ui/logo.tsx` — sidebar/auth logo mark
- `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico`,
  `app/opengraph-image.png` — generated icons and social card

## Colors & theming

Theme tokens live in `app/globals.css` under the Tailwind v4 `@theme` block,
including the chart palette. Change `--color-primary` and the related tokens to
rebrand. `next-themes` handles light/dark/system; `dark:` variants follow the
`.dark` class.

Charts read their colors from `lib/chart-theme.ts`, so a palette change flows to
the dashboard and Analytics automatically.

## Navigation / sidebar

Edit `config/navigation.ts`. The sidebar, breadcrumb and `sitemap.xml` are all
generated from it, so add only real product routes. Current items:

Dashboard · Cars · Documents · Expenses · Customers · Leads · Sales · Reports ·
Analytics, then Staff · Profile · Account Settings under Settings.

## Demo data and the live store

- `data/car-erp.ts` — types, seed cars/sales/leads/documents, formatting helpers
  (`formatTsh`, `formatDate`, `daysFromDemoToday`, …). The demo "today" is
  `2026-12-08`.
- `lib/car-store.ts` — live state persisted to `localStorage`
  (`car-crm-erp:v2`), the `useCarErp()` hook and all CRUD actions.

Module pages must render from `useCarErp().state`, not from the seed arrays, so
edits appear on the dashboard, reports and analytics immediately.

## CRUD screens

Each module uses `ResourceManager` from `components/car-erp/crud.tsx`:

- `rows`, `columns`, `fields`, `emptyForm`
- `toForm` (row → string record) and `fromForm` (string record → payload)
- `onCreate` / `onUpdate` / `onDelete`, `rowLabel`, `searchText`

Add/edit dialogs are bottom sheets. Field types include `text`, `number`,
`date`, `select`, `textarea`, `checkbox` and `file` (PDF upload).

## Document PDFs

`CarDocumentExpiry` carries optional `fileUrl`, `fileName` and `fileSize`.

- `POST /api/documents/upload` — PDF only, max 10 MB, written to
  `public/documents/uploads/`
- `GET /api/documents/files/[name]` — serves runtime uploads
- `DELETE /api/documents/upload?url=…` — removes a file
- `lib/pdf-upload.ts` — client upload/delete/serialize helpers
- `components/car-erp/pdf-preview.tsx` — full-screen preview overlay

Seeded samples live in `public/documents/samples/`. Keep uploads out of
`localStorage`; store only the metadata.

## Adding a page

1. Create `app/(admin)/<section>/page.tsx`.
2. Export `metadata` with a `title`.
3. Put interactive UI in `view.tsx` with `"use client"` and keep `page.tsx` a
   server wrapper.
4. Start with `<PageHeader title="…" description="…" />` and read data from
   `useCarErp()`.
5. Add the route to `config/navigation.ts`.
6. Run `npm run lint && npm run typecheck && npm run build`.

## Code style

- Typed, strict TypeScript; path alias `@/`.
- Prettier: `npm run format`; ESLint flat config in `eslint.config.mjs`.
- Use theme tokens instead of hard-coded colors, and `lucide-react` icons.

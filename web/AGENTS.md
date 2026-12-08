# AGENTS.md

Guide for AI coding assistants (Claude Code, Cursor, Copilot, Codex and others) working in the **Car-CRM-ERP** project. Human developers can read it too: it is the short version of the project's conventions.

## Project

Car-CRM-ERP is an ERP/CRM for **Bingwa Wa Magari Used Company Ltd**, a used-car dealership in Dar es Salaam. It covers car stock, purchase cost and profit per car, expenses, documents and expiry dates, customers, leads, sales/receipts, reports and analytics — all in **TSH**.

- UI text is **English**. Currency is displayed as **TSH**; money fields keep `*Tzs` names in the data layer.
- The demo "today" is **2026-12-08** (`demoToday` in `data/car-erp.ts`). Demo months are Jul–Dec 2026.
- Stack: Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Recharts.
- Built on a Next.js admin template. The pristine template lives in `../ui/sample-ui` — never edit it; `web/` is the product.
- There is no production backend yet. Data is typed demo data plus a client-side store persisted to `localStorage`, ready to swap for Supabase. The only server-side code is local PDF storage (see below).

## Commands

Run from `web/`. Use **npm** — yarn is not available in this environment.

| Command             | Purpose                             |
| ------------------- | ----------------------------------- |
| `npm run dev`       | Dev server on http://localhost:3000 |
| `npm run build`     | Production build                    |
| `npm run start`     | Serve the production build          |
| `npm run lint`      | ESLint                              |
| `npm run typecheck` | `tsc --noEmit`                      |
| `npm run format`    | Prettier                            |
| `npm run release:check` | lint + typecheck + build        |
| `npm run build:pages` | Static export for GitHub Pages  |

Run `npm run lint` and `npm run typecheck` after every change. Run `npm run build` before calling a larger task done.

## Routes

Product routes live in `app/(admin)/` and are wrapped by the sidebar/header layout.

| Route                   | Module                                                     |
| ----------------------- | ---------------------------------------------------------- |
| `/dashboard`            | KPI cards, charts, follow-ups, expiring documents          |
| `/cars`                 | Stock, purchase cost, expenses, asking price, status       |
| `/documents`            | Car document expiry dates + attached PDFs                  |
| `/expenses`             | Per-car expenses (repair, transport, clearing, etc.)       |
| `/customers`            | Customer directory                                         |
| `/leads`                | Lead pipeline (new → contacted → negotiating → won/lost)   |
| `/sales`                | Sales, receipts and profit per sold car                    |
| `/sales/receipt?id=...`   | Printable customer receipt (A4 / Save as PDF)              |
| `/reports`              | Profit per car + Monthly / Daily / Annual sales, CSV export |
| `/analytics`            | Charts across stock, sales, expenses, leads, documents, customers |
| `/staff`                | Staff and roles                                            |
| `/pages/user/profile`   | Demo user profile                                          |
| `/pages/user/settings`  | Account settings                                           |
| `/api/documents/upload` | PDF upload (POST) and delete (DELETE)                      |
| `/api/documents/files/[name]` | Serves uploaded PDFs                                 |

Authentication screens in `app/(auth)/auth/{simple,card,split}/…` are template demo screens; they are not wired to real auth.

## Where things live

- `app/(admin)/<module>/page.tsx` — server wrapper that exports `metadata` and renders the client view
- `app/(admin)/<module>/view.tsx` — client UI for each module (Cars, Documents, Expenses, Customers, Leads, Sales, Staff, Reports, Analytics)
- `app/(admin)/dashboard/_components/` — dashboard sections
- `app/(auth)/` — authentication demo screens with their own layout
- `app/api/documents/` — local PDF upload/serve routes (Node runtime)
- `config/navigation.ts` — sidebar, breadcrumb and `sitemap.xml` source; only product routes belong here
- `config/site.ts` — site name, description, author and the shared `demoUser` (Dina, Owner)
- `components/car-erp/crud.tsx` — reusable CRUD screen and bottom-sheet form used by all modules
- `components/car-erp/pdf-preview.tsx` — full-screen PDF viewer and preview button
- `components/layout/` — sidebar, header, user menu, breadcrumb, footer
- `components/ui/` — primitives: `Button`, `Card`, `Input`, `Select`, `Textarea`, `Checkbox`, `Badge`, `Avatar`, `Skeleton`, `EmptyState`, `LogoMark`, and more
- `lib/car-store.ts` — live store, `useCarErp()` hook and all CRUD actions
- `lib/csv.ts` — browser CSV download helper
- `lib/pdf-upload.ts` — upload/delete/serialize helpers for document PDFs
- `lib/chart-theme.ts` — Recharts colors, tooltip and axis styles
- `data/car-erp.ts` — typed demo data (cars, sales, leads, documents), `Car*` types, formatting helpers and the `CarExpense` type
- `data/crm.ts`, `data/ecommerce.ts`, `data/lms.ts` — legacy template demo data; not used by the product modules
- `app/globals.css` — design tokens, chart palette, type scale, sheet animations
- `public/documents/samples/` — seeded sample PDFs used by demo documents
- `public/documents/uploads/` — local PDF uploads (git-ignored, created at runtime)
- `public/images/logo1.png` — source logo used by `LogoMark` and generated app icons
- `../documents/` — project plan and system-design docs (schema, RLS, phases)
- `../ui/sample-ui/` — pristine template restore source (do not modify)

## Data and the live store

`data/car-erp.ts` is the single source of truth for types and seed data:

- `Car` — `purchasePriceTzs`, `expensesTzs`, `askingPriceTzs`, `status` (`available` / `reserved` / `sold`), `source` (`local` / `imported`)
- `Sale` — `receiptNo`, `carId`, `salePriceTzs`, `paymentType` (`cash` / `exchange`), `soldBy`
- `Lead` — pipeline `status`, `nextFollowUp`, `assignedTo`
- `Customer`, `Staff`, `CarExpense`, `CarDocumentExpiry`
- Helpers: `carLabel`, `carTotalCost`, `saleProfit`, `getMonthlySales`, `formatTsh`, `formatTshCompact`, `formatDate`, `daysFromDemoToday`

`lib/car-store.ts` holds the live state and persists it to `localStorage` under `car-crm-erp:v2`:

- Read it with `const { state } = useCarErp()`; render modules from `state`, never directly from the seed arrays, so edits appear immediately everywhere.
- Actions: `createCar` / `updateCar` / `deleteCar` and the same triple for `Customer`, `Lead`, `Sale`, `Expense`, `Document`, `Staff`, plus `resetDemoData`.
- Business rules are enforced in the store: deleting a car cascades to its sales, leads, expenses and documents; deleting a sale sets the car back to `available`; recording a sale marks its car `sold` and any matching open lead `won`; expense changes resync `car.expensesTzs`.
- `Sale.receiptNo` is generated by the store; do not ask users to type it.
- Keep old `localStorage` payloads loading: new fields are optional or migrated in `load()`.
- Store only metadata in `localStorage` (file URL, name, size) — never PDF bytes.

Money is stored as whole-number TSH and displayed with `formatTsh` / `formatTshCompact`. Do not introduce decimals or a different currency.

## CRUD screens and bottom sheets

Every module renders `ResourceManager` from `components/car-erp/crud.tsx`:

- Pass `rows`, `columns`, `fields`, `emptyForm`, `toForm` (row → string record), `fromForm` (string record → payload), `onCreate`, `onUpdate`, `onDelete`, `rowLabel` and `searchText`.
- Form values are **strings**; convert numbers/dates in `fromForm`.
- Field types: `text`, `number`, `date`, `select`, `textarea`, `checkbox`, `file`.
- Add/edit dialogs are **bottom sheets that slide up from the bottom**. Keep that behavior; do not replace them with centered modals. They support Escape, backdrop click and swipe-to-dismiss.
- `type: "file"` renders the PDF upload widget (Upload / Replace / Remove / Preview) and serializes the attachment through `lib/pdf-upload.ts`.

## Document PDFs

Documents store an optional attachment on `CarDocumentExpiry`: `fileUrl`, `fileName`, `fileSize`.

- Upload: `POST /api/documents/upload` (multipart `file`). PDF only, `%PDF-` signature checked, max 10 MB.
- Files are written to `web/public/documents/uploads/` with a timestamp + UUID + sanitized name. That folder is git-ignored.
- Serve: `GET /api/documents/files/[name]`. Next.js only serves files that existed in `public/` at build time, so runtime uploads need this route instead of a direct `/documents/uploads/...` URL.
- Delete: `DELETE /api/documents/upload?url=...`; removing/replacing a document also deletes its uploaded file.
- Never delete the seeded PDFs in `public/documents/samples/`.
- `PdfPreviewButton` opens the full-screen viewer (iframe + Download + Open in new tab). The "Open in new tab" fallback matters because iOS Safari often refuses inline PDFs.
- This local storage only works on a writable Node host (`next dev` / `next start`). For serverless or read-only deployments, replace it with object storage (e.g. Supabase Storage) and keep the same metadata shape.

## GitHub Pages static demo

- `scripts/build-pages.mjs` (run by `npm run build:pages`) sets `GITHUB_PAGES=true` and `NEXT_PUBLIC_STATIC_DEMO=true`, moves `app/api` aside (Pages cannot run route handlers), runs `next build` with `output: "export"`, then restores `app/api`.
- `next.config.ts` switches to static export, `trailingSlash`, `basePath` and unoptimized images only when `GITHUB_PAGES=true`.
- `.github/workflows/deploy-pages.yml` computes the project base path (`/<repo>`, empty for `<owner>.github.io`), builds and deploys `web/out`.
- `lib/pdf-upload.ts` exports `PDF_UPLOADS_ENABLED`; upload/replace/remove UI hides itself in the static demo. Seeded sample PDFs still preview.
- Plain asset URLs must use `withBasePath()` from `lib/utils.ts`; `next/link` and the router handle the prefix themselves.
- Receipts use the query-string route `/sales/receipt?id=…` because static export needs concrete paths, not dynamic segments.

## Printable receipts

- The Sales table links each receipt number and its printer icon to `/sales/receipt?id=…`.
- The receipt page lives outside the admin layout, so printing contains only the receipt.
- It reads the live store, shows company, customer, vehicle, payment, totals and signature details, and has a **Print / Save PDF** button.
- Print rules live in `app/globals.css` under `@media print`; the `.print-hide` class hides the toolbar and on-screen tip.

## Reports and analytics

- `/reports` shows profit per car and Monthly / Daily / Annual sales with totals; the Export menu downloads the selected report as CSV via `lib/csv.ts`.
- `/analytics` is chart-only: KPIs plus stock by status, sales by payment type, expenses by category, leads by status, stock by make, top profitable cars, document validity and top customers.
- Both read the live store, so new records appear without a refresh.
- Use `chartColors`, `tooltipProps` and `axisTick` from `lib/chart-theme.ts`; show an empty state when a dataset has no rows.

## Conventions

### Adding a page

1. Create `app/(admin)/<section>/page.tsx` (or `<section>/<name>/page.tsx`).
2. Export `metadata` with a `title`; the root layout adds ` | Car-CRM-ERP`.
3. If the page needs state or effects, put the UI in `view.tsx` with `"use client"` and keep `page.tsx` a server file that exports `metadata` and renders the view.
4. Start the page with `<PageHeader title="..." description="..." />`.
5. Add the route to `config/navigation.ts` so it appears in the sidebar, breadcrumb and sitemap.

### Product copy

- Keep UI text in English and prices in TSH.
- Do not bring back removed template labels such as "Demo Data" or "Live from current data".
- Keep the footer free of the template credit.
- Keep demo data present and every module CRUD-capable.

### Styling

- Use theme tokens, never hard-coded hex colors: `bg-card`, `text-muted-foreground`, `border-border`, `text-primary`, `bg-success/10` and so on.
- Radius scale: cards `rounded-xl`, buttons and inputs `rounded-lg`, small chips `rounded-md`, pills `rounded-full`.
- Shadows: `shadow-card` (resting), `shadow-dropdown` (menus, hover), `shadow-modal` (dialogs).
- Smallest text is `text-2xs` (11px). Do not go below it.
- Dark mode is class based (`next-themes`). `dark:` variants follow the `.dark` class, not the OS setting.
- Branding comes from `components/ui/logo.tsx` and `public/images/logo1.png`; generated icons are `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico`, `app/opengraph-image.png`.

### Components and accessibility

- Use the form primitives (`Input`, `Select`, `Textarea`, `Checkbox`) with a `label` so the label is linked to the control.
- Icon-only buttons and links need an `aria-label`.
- Card titles render as `h2` under the page `h1`; keep heading levels in order.
- Wrap wide tables in `overflow-x-auto` and give them the `data-table` class.
- Icons come from `lucide-react`. Import each icon by name; do not import the whole library.
- Respect `prefers-reduced-motion` for sheet/overlay animations.

### Next.js 16

This version has breaking changes from older Next.js releases. Before using a Next.js API, read the matching guide in `node_modules/next/dist/docs/`.


<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

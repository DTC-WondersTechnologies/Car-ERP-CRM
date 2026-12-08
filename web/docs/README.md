# Car-CRM-ERP — Documentation

Car-CRM-ERP is an ERP/CRM for **Bingwa Wa Magari Used Company Ltd**, a used-car
dealership in Dar es Salaam. It tracks car stock, purchase cost and profit per
car, expenses, documents and expiry dates, customers, leads, sales/receipts,
reports and analytics — all in **TSH**.

The app is built on Next.js 16 (App Router), React 19, TypeScript (strict) and
Tailwind CSS v4. Product data is demo data plus a client-side store persisted to
`localStorage`; the only server-side code is local PDF storage.

## Quick start

Use **npm** (yarn is not installed in this environment).

```bash
# 1. Install dependencies
npm install

# 2. Development server
npm run dev          # http://localhost:3000 → redirects to /dashboard

# 3. Production build
npm run build
npm run start
```

## Guides

- [Installation](INSTALLATION.md) — requirements, setup, troubleshooting
- [Customization](CUSTOMIZATION.md) — branding, navigation, data store, PDFs
- [Deployment](DEPLOYMENT.md) — Node hosting and the local-upload caveat
- [AGENTS.md](../AGENTS.md) — the full project/conventions guide

## Main routes

`/dashboard`, `/cars`, `/documents`, `/expenses`, `/customers`, `/leads`,
`/sales`, `/reports`, `/analytics`, `/staff`, plus profile/account settings and
the PDF API routes under `/api/documents/`.

## Version

Current version: **0.1.0** — see [CHANGELOG](../CHANGELOG.md).

## License

See [LICENSE](../LICENSE) for the template license and copyright notice.

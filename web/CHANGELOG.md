# Changelog

All notable changes to Car-CRM-ERP are documented in this file.

## [0.1.0] - 2026-12-08

### Added

- Dashboard with stock, revenue, profit, follow-up and expiring-document KPIs
- Cars, Documents, Expenses, Customers, Leads, Sales and Staff modules with full
  CRUD, backed by a live `localStorage` store
- Report exports for Monthly, Daily and Annual sales plus Profit per car
- Analytics page with stock, sales, expenses, leads, document-validity and
  customer charts
- Local PDF upload for documents: attach, replace, remove and full-screen
  preview (download / open in new tab fallback)
- Printable customer receipts at `/sales/receipt?id=...` with Print / Save as PDF
- Shared branding: logo mark, favicon, Apple icon and Open Graph card
- GitHub Pages static demo: `npm run build:pages`, a Pages deploy workflow and
  base-path-aware assets, with PDF upload disabled in the static build

### Changed

- Rebranded the product to Car-CRM-ERP for Bingwa Wa Magari Used Company Ltd
- English UI and TSH currency throughout
- CRUD dialogs converted to bottom sheets
- Sidebar reduced to product routes; report and analytics exports in TSH
- Demo owner/profile identity aligned across menu, profile, settings and lock
  screens
- Removed template demo labels and footer credit

### Fixed

- Document PDFs now serve correctly after runtime uploads
- Existing demo saves migrate the owner name instead of resetting

# Aurum Tracker

A bilingual public gold market and calculation workspace for Egypt. It uses the existing GoldAPI XAU/EGP feed, with quotes and estimates displayed in Egyptian pounds.

## Development

Use Node.js 22.18 or newer and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000/ar` or `http://localhost:3000/en`. Webpack is used in local development because Next.js 16.2.1 has a Windows Turbopack hot-reload issue. `npm run build` uses Turbopack for production.

Copy [the example environment](.env.example) to `.env.local` and add the GoldAPI key. Keep the key server-side. Documented daily history is enabled by default. Remove an existing `GOLD_API_HISTORY=false` setting to enable it on an existing deployment, or retain it to opt out. `GOLD_API_AUXILIARY=true` enables the global USD ounce and USD/EGP feeds. Use a provider plan appropriate for traffic. Intraday charts use observed quotes, and long-range coverage reflects the dates the provider actually returns.

## Product

- Overview, Gold Market, Market Analytics, and a custom-weight karat comparison.
- Exact-decimal raw, purchase, sale, and karat-conversion calculators.
- Jewelry and wedding-set calculators with per-gram, fixed, and percentage making charges, additional fees, and deductions.
- Private browser-local wedding-set drafts, including migration of the previous Aurum collection.
- Branded Arabic and English report printing and PDF export through the browser’s **Save as PDF** option, summary sharing, and historical CSV downloads.
- Arabic defaults, persistent language and display preferences, and localized metadata.

The feed represents a spot market reference. Dealer prices, taxes, jewelry charges, and deductions vary. Unavailable or outdated readings are labeled with their status and source timestamp.

## Verification

```sh
npm test
npm run lint
npx tsc --noEmit
npm run build
```

The [project audit](docs/PROJECT_AUDIT.md), [implementation checklist](docs/IMPLEMENTATION_PLAN.md), and [data architecture](docs/DATA_ARCHITECTURE.md) describe the baseline, validation, and provider boundaries.

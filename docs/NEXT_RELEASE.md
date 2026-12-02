# Aurum Tracker next release

## Deployed baseline

The public site returned HTTP 200 for both locales, and its API returned a GoldAPI XAU/EGP quote. The deployed seven-day endpoint reported provider history disabled. The local checkout already contained fields for all five karats, charts, engagement drafts, comparison cards, and native PDF printing.

The audited GoldAPI legacy response supplied all five gram rates and a Unix quote timestamp. Its previous close, daily high, and daily low were null. The newer endpoint represented the same missing statistics and percentage change as zero. The new adapter keeps these missing values unavailable. It computes the percentage from the previous close when available, supports the older `chp` field, and displays the provider quote time in Africa/Cairo. [GoldAPI API specification](https://www.goldapi.io/openapi.json)

## Implementation and verification

| Priority | Main files | Checks |
| --- | --- | --- |
| Market accuracy | `lib/market.ts`, `lib/market-server.ts`, `MarketView.tsx`, `useMarket.ts` | Provider response inspection, zero-sentinel and timestamp tests, controlled close/high/low and percentage verification |
| Historical chart | `HistoryChart.tsx`, market adapter, `.env.example` | Interactive comparison, Arabic date presentation, keyboard and mobile layout checks, range and CSV tests. Verified seven genuine daily points through the release API |
| Jewelry and karats | `JewelryCalculator.tsx`, `CalculatorFields.tsx`, `lib/workspace.ts` | Exact 22K and 14K estimates, fixed and per-gram charges, adding/duplicating/removing pieces, keyboard focus, Arabic saved-draft migration |
| Dedicated comparison | Market view, `KaratComparison.tsx`, navigation, route registry | Both localized URLs, custom weight, selectable reference, all five karat cards and signed differences |
| PDF and polish | `ReportControls.tsx`, `Navigation.tsx`, `app/workspace.css`, dictionaries | Jewelry, engagement and comparison reports generated in Chromium and visually reviewed in Poppler; Arabic font embedding and stable print snapshots verified |

The production build, TypeScript, ESLint and 14 unit tests passed. Chromium checked eight routes per language at 320, 390, 768 and 1440 pixels. Controlled fixtures were used only in verification.

## Release notes

- Daily history is enabled by default and shares cached provider reads across ranges. An explicitly configured `GOLD_API_HISTORY=false` remains an opt-out.
- The 24-hour plot uses timestamped observations. It stays in its empty state until enough actual quotes are recorded. GoldAPI’s documented history endpoint supplies daily dates.
- Official quote statistics remain unavailable when omitted by GoldAPI. Historical observations do not substitute for an official previous close or session range.
- These checks were run against the public baseline and the local release build.

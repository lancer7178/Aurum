# Aurum Tracker implementation plan

Keep the existing Next.js app and GoldAPI credentials. Deliver a public market and calculator product with Arabic and English routes and no account or personal holdings layer.

| Phase | Deliverable | Verification |
| --- | --- | --- |
| 0 | Repository, provider, and data audit | Baseline lint and production build passed. |
| 1 | Shared premium shell, responsive navigation, overview, locale preference | TypeScript and lint, then both layouts in Chromium. |
| 2 | Normalized market adapter, validated cached quotes, snapshots and charts | Provider fixture tests, freshness and outage checks, chart range and keyboard behavior. |
| 3 | Exact decimal engine, simple/buy/sell/conversion calculators | Unit tests for rounding, karat conversion, missing quotes, and invalid inputs. |
| 4 | Jewelry and engagement calculators, fee types and local draft migration | Unit tests for fees and multi-item totals. Browser checks for add, duplicate, edit, remove, and reload. |
| 5 | Karat comparison and verified market summaries | Verify comparable estimates and genuine observed time-series statistics. |
| 6 | Print/PDF and sharing, reports, localized metadata, sitemap, settings and QA | Build, lint and tests. Verify Arabic PDF rendering and browser journeys in both locales. |

## Checklist

- [x] Phase 0 audit and plan.
- [x] Phase 1 app shell and homepage. Shared layout, workspace navigation, Cairo-safe formatting, and RTL styles. TypeScript passed.
- [x] Phase 2 market and chart. GoldAPI adapter, cached HTTP endpoints, and observed time series. Market normalization, freshness and history unit tests passed.
- [x] Phase 3 calculation engine. Exact piastre arithmetic with separate converting, buying and selling views. Formula tests passed.
- [x] Phase 4 jewelry and engagement. Per-piece fees, charges and deductions, cloning and migration of old local drafts. Calculation and migration tests passed.
- [x] Phase 5 comparison and insights. Karat cards, comparative series and recorded period statistics. TypeScript, ESLint and unit tests passed.
- [x] Phase 6 reports, accessibility, localized metadata and release checks.

## Phase handoff

| Phase | Main files |
| --- | --- |
| 0 | `docs/PROJECT_AUDIT.md`, `docs/DATA_ARCHITECTURE.md`, and this checklist |
| 1 | Locale layout, proxy, workspace navigation, `app/workspace.css`, and Arabic font configuration |
| 2 | `lib/market.ts`, `lib/market-server.ts`, the two market API routes, and the market view and chart |
| 3 | `lib/calculations.ts`, shared calculator fields, simple/buy/sell/conversion view, and calculation unit tests |
| 4 | Jewelry and engagement view, `lib/engagement-draft.ts`, and the legacy draft migration test |
| 5 | Karat comparison and analytics, period statistics, and keyboard chart cursor |
| 6 | Settings, report controls, print CSS, technical setup documentation, SEO helpers, sitemap and robots |

The previous one-page presentation, navigation, and calculator wrappers were removed after their workflows moved to the workspace. They are recoverable from Git. Existing engagement drafts remain readable by the migration adapter.

## Release verification

- Production build with TypeScript, ESLint, and all nine unit tests succeeded.
- Chromium exercised all seven routes in both locales at 320, 390, 768, and 1440 pixels. Browser checks covered the locale redirect, preference persistence, different browser and server time zones, and non-loopback HTTP item creation.
- Controlled provider checks covered exact buying and selling, making charges, draft migration, quote retention while offline, rate-limit cooldown, history query validation, chart keyboard navigation, and CSV download.
- The configured provider returned a current XAU/EGP quote for all five karats, USD ounce and USD/EGP fields, and six daily points for the tested seven-day query when optional endpoints were enabled.
- Chromium generated one-page A4 samples for the Arabic network and English jewelry reports. Rendered pages were inspected with Poppler and the Arabic document contained the embedded Noto Sans Arabic glyphs. Poppler logged a Type 3 glyph bounding-box warning for the Arabic PDF, with no visible rendering defect in the inspected sample.

## Integration boundaries

- Preserve the configured GoldAPI XAU/EGP endpoint. Optional USD ounce and USD/EGP endpoints must be enabled explicitly by the operator and supported on the provider plan.
- Historical coverage comes from verifiable observations. An empty or short history is an expected state until observations accumulate.
- Print/PDF uses the browser’s print renderer, which supports Arabic shaping and embedded fonts. Saving as PDF happens in the system print dialog.
- Deployment and provider configuration are managed outside the checkout.

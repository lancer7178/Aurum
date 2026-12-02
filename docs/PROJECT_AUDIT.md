# Aurum Tracker repository audit

The starting checkout is a small Next.js 16.2.1 App Router application using React 19.2.4, TypeScript 5.9.3, Tailwind CSS 4.2.2, Framer Motion 12.38.0, Lucide, and a few shadcn/Radix primitives. npm manages dependencies. Local development uses Webpack to avoid the observed Windows Turbopack hot-reload panic. Production uses Turbopack.

## Existing product

| Area | Observed baseline |
| --- | --- |
| Routes | `/ar` and `/en` render the same page. Locale middleware redirects `/` to Arabic. Navigation links point to sections on the homepage. There are no application API routes. |
| Layout | `app/[lang]/layout.tsx` renders the existing logo, header, footer, and document language/direction. The homepage is largely a single animated client component. |
| Market | The server homepage fetches GoldAPI XAU/EGP with a 60-second fetch cache. The UI shows ounce, bid and ask, daily range and close, and 24K/21K/18K gram prices. |
| Calculators | Existing single-item and multi-item forms work with the current feed. The collection supports optional per-gram making charges and browser-local persistence. Both use floating-point multiplication. |
| Localization | English and Arabic JSON dictionaries load server-side. Both document directions are implemented. Several fixed currency and display strings remain in the legacy components. |
| Storage | No database, account system, or external user-data service. Collection data uses `aurum:gold-collection:v1` in localStorage. |
| Environment | The ignored local environment defines `GOLD_API_URL` and `GOLD_API_KEY`. The app reads them on the server. No values are recorded here. |
| Charts and reports | No historical series, charts, exports, or sharing workflows. |

## Gaps and risks

- A provider outage removes parts of the market and simple calculator. Some missing metrics render as zero, and provider-specific fields leak into UI code. There is no explicit quote freshness classification.
- The local-market feed is an EGP-denominated spot reference. Its bid and ask are ounce-level prices and do not establish an Egyptian jeweler’s buying or selling quote.
- The market clock can render different text on server and browser, causing a hydration failure across time zones. Adding a collection item uses a secure-context-only ID generator, which throws on plain HTTP LAN previews.
- The composition is animation-heavy for a data dashboard. The font utility refers to itself, leaving parts of the baseline to system fallback. Repeated karat cards and inline value expressions are difficult to extend.
- `middleware.ts` produces a Next.js 16 deprecation warning. Calendar, carousel and alert primitives exist without active page consumers. Dependency cleanup should follow usage verification.
- There is no repository unit-test script. Prior Chromium smoke tests on both locales passed price arithmetic, making fees, persistence, and phone-to-desktop widths. The two runtime issues above were reproduced separately.

## Baseline checks

- ESLint completed successfully.
- The production build completed successfully, including TypeScript validation, using network access for the existing Geist downloads.
- The supplied production URL could not be opened from the public web inspection tool. This audit is based on the local checkout and local runtime observations.

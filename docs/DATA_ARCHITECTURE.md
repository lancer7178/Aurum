# Aurum Tracker data architecture

## Market pipeline

1. A server-only adapter requests the configured GoldAPI XAU/EGP endpoint with the private token.
2. It normalizes only validated positive prices and valid observation timestamps. Optional metrics remain null when the provider omits them.
3. The app displays the provider observation time and whether the quote is current, stale, or unavailable. Valid cached quotes are retained on temporary errors. A provider retry cooldown reduces additional calls after rate limits.
4. The public market endpoint returns the normalized data only. It omits credentials, request headers and internal errors. The browser refreshes visible market views periodically and preserves the previous valid quote when offline.

Price-per-gram spot values use the provider’s karat fields from either the original or current response contract. Derived bid and ask values divide the ounce quote by 31.1034768 grams and scale by karat over 24. They are reference quotes and do not represent local dealer pricing. With `GOLD_API_AUXILIARY=true`, the adapter also uses the documented XAU/USD and USD/EGP endpoints. EGP ounce prices remain available independently.

## Historical observations

History uses actual normalized quotes keyed by observation timestamp. Open pages record quotes from the provider in the current browser. The application also keeps a bounded in-process collection of recent observations. Deployment restarts can clear that in-process history. By default the app queries GoldAPI’s daily XAU/EGP endpoint in shared, cached 90-day windows and derives per-gram estimates from purity. Set `GOLD_API_HISTORY=false` to opt out. ALL reads up to two years of provider history. Intraday views accept only timestamped observations. Daily observations display the provider calendar date without implying an observation time. Summary cards require enough data near both ends of the requested period. The free provider plan has a request quota.

## Calculations and reports

The calculation engine accepts Arabic and Western decimal inputs, uses six fractional digits with integer-scale arithmetic, and rounds monetary line items half-up to Egyptian piastres before summing. Percentage making charges use the rounded raw value displayed to the user. User-entered making charges, fees and deductions are separate from market rates. A missing rate yields an unavailable estimate. Grams and equivalent weights use nominal karat purity ratios.

Engagement drafts can be saved locally, with migration from the existing collection storage key. No calculator data is sent to the market provider. Reports are composed locally from the displayed values, inputs and provenance. Values attributed to the market include a source and observation timestamp.

## References

- [GoldAPI XAU/EGP documentation](https://www.goldapi.io/price/XAU/EGP/json)
- [GoldAPI published integration notes](https://www.goldapi.io/llms.txt)

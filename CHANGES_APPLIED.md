# Changes applied for genuine Google Ads leads

## Estimate calculator and separate pipeline

- Gold weight, stone weight and purity can be entered first, but the personalised rate and indicative value remain masked.
- A valid customer name, Indian mobile number and explicit follow-up consent are required to unlock the rate and estimate.
- The server performs the calculation only after validation and returns the value with a unique estimate ID.
- Calculator unlocks are stored in the separate MongoDB `estimateEnquiries` collection.
- Dashboard includes a dedicated Estimates tab, assignment, statuses, follow-up notes, CSV export and “Create lead” promotion.
- Recalculating the same estimate updates its existing record instead of creating repeated records.

## Google Ads and lead quality

- Form conversions fire only after real server IDs are returned.
- Server IDs are sent as Google Ads transaction IDs to reduce duplicate counting.
- Honeypot submissions return `ignored` and never fire conversions.
- GCLID/GBRAID/WBRAID, UTM values, landing page and referrer are captured and stored.
- Phone and WhatsApp clicks remain separate observable conversions.
- Dedicated `/sell-gold-bengaluru` landing page includes a qualified lead form.

## Security and reliability

- Same-origin validation added to public form APIs.
- MongoDB-backed submission rate limiting replaces server-memory counters.
- Form notification failures no longer turn a successfully saved lead into a failed response.
- Consent Mode defaults to denied; analytics and live chat load only after permission.
- Consent boxes require an active customer choice.
- Public API errors are filtered before returning to customers.

## SEO and content

- Individual `/blog/[slug]` pages with canonical metadata, Article schema and FAQ schema.
- Blog index links to individual articles.
- Dynamic sitemap includes published blog pages and the ads landing page.
- 21 Gold Education starter posts are included in database bootstrap.
- Blog editor preserves headings, paragraphs and list formatting and supports editing existing posts.

## Rate accuracy

- Hard-coded emergency and starter gold prices were removed from customer-facing fallbacks.
- A fresh database keeps rates unpublished until GoldAPI sync, verified environment values or an admin manual update.

## Deployment

Run:

```bash
npm install
npm run mongo:setup
# Run once only when an older database has calculator estimates mixed into Leads:
npm run mongo:migrate-estimates:move
npm run db:seed:production
npm run test
```

Then deploy and complete `MANUAL_GOOGLE_ADS_CHECKLIST.md`.

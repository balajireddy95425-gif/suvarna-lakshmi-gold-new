# Validation report

Validated on 6 August 2026.

## Passed in this workspace

- 11/11 project contract tests passed with `node --test tests/*.test.mjs`.
- 70 TypeScript/TSX source files passed TypeScript syntax transpilation with zero syntax diagnostics.
- All relative TypeScript import targets were checked; zero missing local files were found.
- No active merge-conflict markers, mojibake text, `.env.local`, `.next`, `node_modules`, backup files or TypeScript build cache are included.
- The example environment file contains placeholders, not production credentials.

## Main verified behaviours

- Calculator price and applied rate remain masked until the second step collects a valid name, Indian mobile number and explicit consent.
- Estimate unlocks are written to the separate `estimateEnquiries` collection and separate Dashboard → Estimates queue.
- The estimate API does not create a normal lead automatically.
- Admin can promote a qualified estimate to the Leads CRM deliberately.
- Legacy `gold_estimate` leads can be moved with `npm run mongo:migrate-estimates:move`.
- Honeypot submissions do not trigger Google Ads form conversions.
- Successful forms use server-generated transaction IDs.
- GCLID/GBRAID/WBRAID and UTM attribution are stored.
- New databases do not publish stale hard-coded gold rates.
- Individual blog URLs, Article/FAQ schema, dynamic sitemap entries and 21 starter posts are packaged.

## Required local/production verification

A full Next.js install, typecheck and production build could not be completed in this execution environment because its package registry did not provide the required dependency tarballs. Run these commands on the development machine before deployment:

```bash
npm install
npm run mongo:setup
# Only for an older database with calculator estimates mixed into Leads:
npm run mongo:migrate-estimates:move
npm run db:seed:production
npm run lint
npm run typecheck
npm run build
node --test tests/*.test.mjs
```

Complete `MANUAL_GOOGLE_ADS_CHECKLIST.md`, publish verified current rates and test all conversions in Google Tag Assistant before enabling ads.

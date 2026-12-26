# Capital Gold Buyers — 2026 Growth Implementation

This build implements the high-priority website changes from the Capital Gold Buyers vs Attica growth plan.

## Customer-facing changes

- One primary public phone number across the website.
- New positioning: **Bangalore Gold Buyers Who Show You Every Number**.
- Published 18K, 22K and 24K buying rates with timestamps.
- Ungated calculator: customers see an indicative result before sharing personal details.
- Gross weight, stone/non-gold weight, net weight, purity and applied rate shown in the formula.
- Optional written-valuation follow-up form connected to the lead queue.
- Branch and doorstep appointment choices with locality and pledged/unpledged status.
- Clear no-obligation messaging and valuation-comparison section.

## SEO architecture

- Ten focused service pages under `/services/`.
- Six West Bengaluru locality pages under `/areas/`.
- Basaveshwara Nagar is marked as the physical branch.
- Other locality pages are explicitly labelled as doorstep service areas, not branches.
- Kannada summaries on locality pages.
- Service and LocalBusiness structured data.
- Expanded XML sitemap covering service and locality pages.

## Safety and deployment cleanup

- Removed credentials from `.env.example` and replaced them with blank placeholders.
- Updated tests to match the packaged MongoDB runtime.
- Added responsive styles for the new pages and sections.

## Before deployment

1. Copy `.env.example` to `.env.local` and enter production values.
2. Never commit `.env.local`.
3. Confirm the primary phone, address, business hours and WhatsApp URL.
4. Replace demonstration/stock imagery with real branch, staff, testing and customer-approved media.
5. Verify every operational claim before publishing.
6. Run `npm install`, `npm run typecheck`, `npm run lint`, and `npm run build`.

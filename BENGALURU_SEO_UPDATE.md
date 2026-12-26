# Bengaluru SEO Update

The public website now uses **Bengaluru** as the primary city name throughout the live application.

## Changes

- Homepage title changed to `Gold Buyers in Bengaluru | Capital Gold Buyers`.
- Homepage H1 changed to `Trusted Gold Buyers in Bengaluru`.
- Open Graph title changed to Bengaluru wording.
- Public services and area metadata changed from Bangalore to Bengaluru.
- Main organic service URL changed to `/services/sell-gold-bengaluru`.
- Pledged-gold and doorstep service URLs also use Bengaluru.
- Permanent 301 redirects preserve the three former `*-bangalore` service URLs.
- Service sitemap entries now use the Bengaluru slugs automatically.
- Google Ads landing page remains `/sell-gold-bengaluru`.

## Old URL redirects

- `/services/sell-gold-for-cash-bangalore` → `/services/sell-gold-bengaluru`
- `/services/release-pledged-gold-bangalore` → `/services/release-pledged-gold-bengaluru`
- `/services/doorstep-gold-buyer-bangalore` → `/services/doorstep-gold-buyer-bengaluru`

After deployment, submit the new `/services/sell-gold-bengaluru` URL in Google Search Console and request indexing. Keep the old redirects in place permanently.

## Organic vs paid landing page

- `/services/sell-gold-bengaluru` is the primary indexable organic SEO page.
- `/sell-gold-bengaluru` remains the focused Google Ads landing page and now uses `noindex,follow` with a canonical pointing to the organic service page to reduce duplicate-intent competition. It is intentionally excluded from the XML sitemap.

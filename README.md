# Suvarna Lakshmi Gold Buyers

Production Next.js website and protected business dashboard for Suvarna Lakshmi Gold Buyers.

## Main improvements in this edition

- Contact-unlocked gold calculator: customers enter gold details first, then submit a valid name, mobile number and consent to unlock the indicative rate and value.
- Estimate unlocks are stored in a separate `estimateEnquiries` collection and appear in a dedicated **Estimates** dashboard queue.
- Estimates can be assigned, qualified, followed up, exported, deleted or deliberately promoted into the main Leads CRM.
- Google Ads click identifiers and UTM fields are captured with every lead, appointment and estimate.
- Successful form conversions use server-generated transaction IDs and do not fire for honeypot submissions.
- Dedicated `/sell-gold-bengaluru` Search Ads landing page with a qualified lead form.
- MongoDB-backed submission rate limiting for serverless deployment.
- Consent Mode defaults to denied; advertising measurement, first-party analytics and chat are enabled only after consent.
- Individual `/blog/[slug]` pages, Article/FAQ structured data and dynamic blog sitemap entries.
- Twenty-one starter Gold Education posts are included for fresh database setups.

## Technology

- Next.js 16 / React 19 / TypeScript
- MongoDB Atlas
- Signed HTTP-only server sessions
- Google Ads direct gtag conversion tracking
- GoldAPI-compatible rate sync with controlled manual publishing
- SMTP or Resend notifications
- Optional Meta WhatsApp Cloud API admin alerts

## Local setup

```cmd
copy .env.example .env.local
npm install
npm run mongo:setup
# Only when upgrading a database that contains old calculator records in Leads:
npm run mongo:migrate-estimates:move
npm run db:seed:production
npm run dev
```

Open `http://localhost:3000`.

## Required environment variables

At minimum configure:

```env
MONGODB_URI=
MONGODB_DB=capital_gold
SESSION_SECRET=
NEXT_PUBLIC_SITE_URL=https://your-production-domain
INITIAL_ADMIN_EMAIL=
INITIAL_ADMIN_PASSWORD=
```

Generate a session secret:

```cmd
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

After the initial account is created, remove `INITIAL_ADMIN_PASSWORD` from production environment variables.

## Database commands

```cmd
npm run mongo:setup
# Only when upgrading a database that contains old calculator records in Leads:
npm run mongo:migrate-estimates:move
npm run mongo:check
npm run db:seed:production
```

Use `npm run db:seed` only for local sample accounts and data.

## Quality checks

```cmd
npm run lint
npm run typecheck
npm run build
node --test tests/*.test.mjs
```

## Google Ads landing page

Use this final URL for the tightly targeted Bangalore Search campaign:

```text
https://your-production-domain/sell-gold-bengaluru
```

See `MANUAL_GOOGLE_ADS_CHECKLIST.md` before enabling the campaign.

## Estimate workflow

1. Customer enters gross weight, non-gold/stone weight and expected purity.
2. Rate and indicative value remain hidden.
3. Customer submits name, mobile number, locality, gold status and consent.
4. Server validates the contact details, reads the current published rate, saves the estimate and returns the unlocked result.
5. Dashboard **Estimates** tab receives the record separately from normal leads.
6. Admin may promote a qualified estimate into the main CRM with one click.

The displayed value is indicative and requires physical purity and eligible net-weight verification.

## Deployment

1. Push the repository to GitHub.
2. Import it into Vercel.
3. Add every required environment variable.
4. Run `npm run mongo:setup` against the production database once.
5. When upgrading an older database that stored calculator requests in Leads, run `npm run mongo:migrate-estimates:move` once. It moves parseable legacy estimate records into the separate Estimates collection and retains any legacy lead still referenced by an appointment.
6. Run `npm run db:seed:production` once to create base rates, branch, blog posts and configured initial accounts.
7. Sync GoldAPI or manually publish verified 18K, 22K and 24K rates. New databases do not publish hard-coded starter prices.
8. Deploy and test forms, dashboard access, conversion events and rate sync.

Do not commit `.env.local`, database credentials, email passwords, API tokens or session secrets.

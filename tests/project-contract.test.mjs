import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function source(path) {
  return readFile(new URL(`../${path}`, import.meta.url), "utf8");
}

test("project uses the packaged MongoDB runtime and signed server sessions", async () => {
  const packageJson = JSON.parse(await source("package.json"));
  const database = await source("db/index.ts");
  const session = await source("app/lib/session.ts");
  assert.equal(packageJson.dependencies.mongodb, "6.20.0");
  assert.match(database, /new MongoClient/);
  assert.match(database, /MONGODB_URI/);
  assert.match(session, /createHmac\("sha256"/);
  assert.match(session, /httpOnly: true/);
});

test("calculator locks rates until verified contact submission and stores estimates separately", async () => {
  const home = await source("app/components/HomeExperience.tsx");
  const estimate = await source("app/api/estimate-enquiries/route.ts");
  const dashboard = await source("app/components/DashboardClient.tsx");
  assert.match(home, /Indicative value locked/);
  assert.match(home, /Unlock My Estimate/);
  assert.match(home, /name and mobile number/i);
  assert.match(home, /grossWeight - excludedWeight/);
  assert.match(estimate, /validateName\(body\.name\)/);
  assert.match(estimate, /normalizeIndianPhone\(body\.phone\)/);
  assert.match(estimate, /COLLECTIONS\.estimateEnquiries/);
  assert.doesNotMatch(estimate, /COLLECTIONS\.leads/);
  assert.match(dashboard, /Separate estimate pipeline/);
});

test("Bengaluru service and locality SEO architecture is packaged", async () => {
  const content = await source("app/lib/marketing-content.ts");
  const sitemap = await source("app/sitemap.ts");
  const areaPage = await source("app/areas/[slug]/page.tsx");
  assert.match(content, /sell-gold-bengaluru/);
  assert.match(content, /release-pledged-gold-bengaluru/);
  assert.match(content, /doorstep-gold-buyer-bengaluru/);
  assert.match(content, /basaveshwara-nagar/);
  assert.match(content, /rajajinagar/);
  assert.match(areaPage, /No branch claimed here/);
  assert.match(sitemap, /SERVICES\.map/);
  assert.match(sitemap, /AREAS\.map/);
});

test("one primary public phone and configurable business identity are used", async () => {
  const config = await source("app/lib/site-config.ts");
  const home = await source("app/components/HomeExperience.tsx");
  assert.match(config, /NEXT_PUBLIC_PRIMARY_PHONE/);
  assert.doesNotMatch(config, /SECONDARY_PHONE/);
  assert.doesNotMatch(home, /SECONDARY_PHONE/);
  assert.match(config, /NEXT_PUBLIC_SERVING_SINCE/);
});

test("example environment file contains placeholders rather than credentials", async () => {
  const envExample = await source(".env.example");
  assert.match(envExample, /^MONGODB_URI=$/m);
  assert.match(envExample, /^SESSION_SECRET=$/m);
  assert.match(envExample, /^INITIAL_ADMIN_PASSWORD=$/m);
  assert.match(envExample, /^SMTP_PASS=$/m);
  assert.match(envExample, /^GOLDAPI_KEY=$/m);
  assert.match(envExample, /^CRON_SECRET=$/m);
  assert.doesNotMatch(envExample, /mongodb\+srv:/i);
});

test("gold rates sync three times daily and conversion tracking remains packaged", async () => {
  const vercel = JSON.parse(await source("vercel.json"));
  const tracking = await source("app/components/GoogleAdsClickTracking.tsx");
  assert.deepEqual(vercel.crons, [
    { path: "/api/cron/sync-rates", schedule: "0 4 * * *" },
    { path: "/api/cron/sync-rates", schedule: "0 9 * * *" },
    { path: "/api/cron/sync-rates", schedule: "0 13 * * *" },
  ]);
  assert.match(tracking, /phoneCallClick/);
  assert.match(tracking, /whatsappClick/);
});


test("ads attribution, transaction IDs and anti-spam safeguards are packaged", async () => {
  const contact = await source("app/api/contact/route.ts");
  const attribution = await source("app/lib/client-attribution.ts");
  const googleAds = await source("app/lib/google-ads.ts");
  const limiter = await source("app/lib/rate-limit.ts");
  assert.match(contact, /ignored: true/);
  assert.match(contact, /parseAttribution/);
  assert.match(attribution, /gclid/);
  assert.match(attribution, /utmCampaign/);
  assert.match(googleAds, /transaction_id/);
  assert.match(limiter, /COLLECTIONS\.submissionLimits/);
});

test("individual blog pages and the Bengaluru organic service are included while the ads landing page stays noindex", async () => {
  const blog = await source("app/blog/[slug]/page.tsx");
  const sitemap = await source("app/sitemap.ts");
  const landing = await source("app/sell-gold-bengaluru/page.tsx");
  assert.match(blog, /Article/);
  assert.match(blog, /FAQPage/);
  assert.match(sitemap, /SERVICES\.map/);
  assert.match(sitemap, /\/blog\/\$\{post\.slug\}/);
  assert.match(landing, /AdLandingLeadForm/);
  assert.match(landing, /robots: \{ index: false, follow: true \}/);
  assert.match(landing, /canonical: "\/services\/sell-gold-bengaluru"/);
});

test("legacy estimate leads can be moved into the dedicated estimates collection", async () => {
  const migration = await source("scripts/migrate-estimate-leads.ts");
  const packageJson = JSON.parse(await source("package.json"));
  assert.match(migration, /gold_estimate/);
  assert.match(migration, /COLLECTIONS\.estimateEnquiries/);
  assert.match(migration, /--delete-legacy/);
  assert.match(packageJson.scripts["mongo:migrate-estimates:move"], /--delete-legacy/);
});

test("blog editor preserves multiline article formatting", async () => {
  const validation = await source("app/lib/validation.ts");
  const dashboardApi = await source("app/api/dashboard/route.ts");
  const dashboard = await source("app/components/DashboardClient.tsx");
  assert.match(validation, /cleanMultilineText/);
  assert.match(dashboardApi, /content: cleanMultilineText\(body\.content/);
  assert.match(dashboard, /Use ## for section headings/);
});

test("fresh deployments do not publish stale hard-coded gold prices", async () => {
  const bootstrap = await source("db/bootstrap.ts");
  const ratesApi = await source("app/api/rate-enquiries/route.ts");
  assert.match(bootstrap, /INITIAL_GOLD_RATE_24K/);
  assert.match(bootstrap, /isPublished: hasConfiguredRate/);
  assert.doesNotMatch(ratesApi, /7420|6802|5565/);
  assert.match(ratesApi, /rates: \[\]/);
});

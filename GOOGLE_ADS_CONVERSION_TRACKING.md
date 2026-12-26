# Google Ads conversion tracking

Google Ads ID: `AW-18340024414`

## Conversion mapping

| Website action | Google Ads destination | Trigger | Recommended optimisation |
|---|---|---|---|
| Enquiry submitted | `AW-18340024414/purJCLDZrNYcEN6gmqlE` | Only after `/api/contact` returns a real `leadId` | Primary initially |
| Appointment submitted | `AW-18340024414/06AGCLPZrNYcEN6gmqlE` | Only after `/api/appointments` returns a real `appointmentId` | Primary |
| Estimate unlocked | `AW-18340024414/iiGvCLbZrNYcEN6gmqlE` | Only after name, valid mobile and consent are accepted and `/api/estimate-enquiries` returns an `enquiryId` plus value | Primary initially |
| WhatsApp click | `AW-18340024414/Nld6CK3ZrNYcEN6gmqlE` | A website link opens WhatsApp | Secondary |
| Phone-number click | `AW-18340024414/gBbuCLnZrNYcEN6gmqlE` | A website `tel:` link is clicked | Secondary |

Every successful form conversion sends the server-generated lead, appointment or estimate ID as `transaction_id`. Honeypot submissions, failed validation, failed database requests and ignored submissions do not fire conversions.

## Genuine-lead optimisation

The dashboard now has a separate **Estimates** queue. Calculator unlocks are not mixed into the normal Leads queue. Admin can qualify an estimate, assign it, schedule a follow-up, or promote it to a normal CRM lead.

Recommended Google Ads setup:

- Enquiry, Appointment and Estimate Unlock: Primary during the first learning period.
- WhatsApp Click and Phone Click: Secondary.
- Create an additional Google Ads **Calls from ads** conversion using call reporting and a minimum duration such as 60 seconds; use that as Primary.
- After enough CRM outcomes are available, import Qualified Lead / Appointment Confirmed / Completed Transaction as offline conversion outcomes and optimise toward those instead of raw form submissions.
- Conversion count: **One** for lead forms.

## Attribution saved with every submission

The server stores, when available:

- `gclid`, `gbraid`, `wbraid`
- `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`
- landing page and referrer

This data is visible in the dashboard and exports, and can later support enhanced conversions for leads or offline conversion imports.

## Consent and tag architecture

The project uses one direct Google tag and Consent Mode defaults to denied for:

- `ad_storage`
- `analytics_storage`
- `ad_user_data`
- `ad_personalization`

Consent updates after the visitor chooses Essential only or Allow analytics & chat. Do not add the same Google Ads conversion tags again through GTM, or conversions may be duplicated.

## Production verification

1. Deploy to Vercel.
2. Open the production URL using Google Tag Assistant.
3. Submit one test enquiry, appointment and estimate unlock.
4. Confirm each real submission fires exactly one matching conversion with a unique transaction ID.
5. Confirm invalid fields and the hidden honeypot do not fire conversions.
6. Confirm calculator rate/value stay hidden until valid name, mobile and consent are submitted.
7. Confirm estimate records appear under Dashboard → Estimates, not Dashboard → Leads.
8. Keep campaigns paused until all tests pass.

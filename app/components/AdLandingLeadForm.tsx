"use client";

import { FormEvent, useRef, useState } from "react";
import { readAttribution } from "../lib/client-attribution";
import { trackClientEvent } from "../lib/client-analytics";
import { reportGoogleAdsConversion } from "../lib/google-ads";
import { PRIMARY_BRANCH } from "../lib/site-config";

export function AdLandingLeadForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = formRef.current;
    if (!formElement) return;
    setLoading(true);
    setError("");
    trackClientEvent("form_started");
    setSuccess("");

    try {
      const form = new FormData(formElement);
      const body: Record<string, FormDataEntryValue | boolean | string> = Object.fromEntries(form.entries());
      body.consent = form.get("consent") === "true";
      body.message = `Google Ads lead. Item: ${form.get("itemType")}. Approximate weight: ${form.get("approxWeight")}. Timeline: ${form.get("sellingTimeline")}. Preferred evaluation: ${form.get("evaluationType")}.`;
      Object.assign(body, readAttribution());

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send your request.");
      if (data.ignored || !data.leadId) throw new Error("The enquiry could not be created. Please try again.");

      trackClientEvent("contact_submitted");
      trackClientEvent("form_submitted");
      reportGoogleAdsConversion("enquiryLead", String(data.leadId));
      // Google Tag Manager event for lead form submission
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag('event', 'manual_event_SUBMIT_LEAD_FORM', {
          form_type: 'ad_landing_lead_form',
          lead_id: String(data.leadId),
          source: 'google_ads_landing_page'
        });
      }
      setSuccess(data.message || "Your request was received. Our team will contact you shortly.");
      formElement.reset();
    } catch (caught) {
      trackClientEvent("form_error");
      setError(caught instanceof Error ? caught.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return <form ref={formRef} className="ad-lead-form" onSubmit={submit}>
    <div className="ad-form-heading"><span>Request a gold evaluation</span><h2>Get a relevant response from our team</h2><p>Share a few details so the Bangalore branch can understand your requirement before calling.</p></div>
    <div className="ad-form-grid">
      <label>Full name<input name="name" required autoComplete="name" /></label>
      <label>Mobile number<input name="phone" required inputMode="numeric" autoComplete="tel" minLength={10} maxLength={13} pattern="(?:\+?91)?[6-9][0-9]{9}" placeholder="10-digit mobile number" /></label>
      <label>Bangalore area<input name="locality" required placeholder="e.g. Rajajinagar" autoComplete="address-level2" /></label>
      <label>Gold item<select name="itemType" defaultValue="Jewellery"><option>Jewellery</option><option>Coins</option><option>Bars</option><option>Pledged gold</option><option>Not sure</option></select></label>
      <label>Approximate weight<select name="approxWeight" defaultValue="Not sure"><option>Below 10 g</option><option>10–25 g</option><option>25–50 g</option><option>Above 50 g</option><option>Not sure</option></select></label>
      <label>Planning to sell<select name="sellingTimeline" defaultValue="Today"><option>Today</option><option>Within 2 days</option><option>This week</option><option>Only checking value</option></select></label>
      <label className="full-field">Preferred evaluation<select name="evaluationType" defaultValue="Branch visit"><option>Branch visit</option><option>Doorstep, if available</option><option>Need guidance</option></select></label>
    </div>
    <input type="hidden" name="source" value="google_ads_landing_page" />
    <input type="hidden" name="branch" value={PRIMARY_BRANCH} />
    <input name="company" className="honeypot" tabIndex={-1} autoComplete="off" />
    <label className="consent-row"><input type="checkbox" name="consent" value="true" required /><span>I agree to be contacted about this gold evaluation request.</span></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    {success && <p className="estimate-success" role="status">{success}</p>}
    <button className="button button-gold full-width" disabled={loading}>{loading ? "Sending…" : "Request My Evaluation"}</button>
    <small>Final value depends on physical purity testing and eligible net gold weight.</small>
  </form>;
}

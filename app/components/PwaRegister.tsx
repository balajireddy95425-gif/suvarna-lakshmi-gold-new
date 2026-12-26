"use client";

import { useEffect, useState } from "react";

const CONSENT_KEY = "capital-consent-v1";

declare global {
  interface Window {
    Tawk_API?: Record<string, unknown>;
    Tawk_LoadStart?: Date;
    __capitalTawkLoaded?: boolean;
    gtag?: (...args: unknown[]) => void;
  }
}

function updateGoogleConsent(granted: boolean) {
  window.gtag?.("consent", "update", {
    ad_storage: granted ? "granted" : "denied",
    analytics_storage: granted ? "granted" : "denied",
    ad_user_data: granted ? "granted" : "denied",
    ad_personalization: granted ? "granted" : "denied",
  });
}

function loadTawk() {
  if (window.__capitalTawkLoaded || document.getElementById("capital-tawk-script")) return;
  window.__capitalTawkLoaded = true;
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();
  const script = document.createElement("script");
  script.id = "capital-tawk-script";
  script.async = true;
  script.src = "https://embed.tawk.to/66b5bb34146b7af4a43826d5/1i4qu6hvd";
  script.charset = "UTF-8";
  script.setAttribute("crossorigin", "*");
  document.head.appendChild(script);
}

function trackPageView() {
  let sessionId = sessionStorage.getItem("capital-session-id");
  if (!sessionId) { sessionId = crypto.randomUUID(); sessionStorage.setItem("capital-session-id", sessionId); }
  const params = new URLSearchParams(window.location.search);
  const payload = JSON.stringify({
    eventName: "page_view",
    sessionId,
    pagePath: window.location.pathname,
    referrerHost: document.referrer ? new URL(document.referrer).hostname : "direct",
    campaign: params.get("utm_campaign") || params.get("utm_source") || "organic",
  });
  if (navigator.sendBeacon) navigator.sendBeacon("/api/analytics", new Blob([payload], { type: "application/json" }));
  else fetch("/api/analytics", { method: "POST", headers: { "content-type": "application/json" }, body: payload, keepalive: true }).catch(() => undefined);
}

export function PwaRegister() {
  const [showConsent, setShowConsent] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then((registration) => registration.update()).catch(() => undefined);
    }

    const consent = localStorage.getItem(CONSENT_KEY);
    if (consent === "analytics") {
      updateGoogleConsent(true);
      loadTawk();
      window.setTimeout(trackPageView, 0);
    } else {
      updateGoogleConsent(false);
      if (!consent) window.setTimeout(() => setShowConsent(true), 0);
    }
  }, []);

  function choose(value: "analytics" | "essential") {
    localStorage.setItem(CONSENT_KEY, value);
    setShowConsent(false);
    const granted = value === "analytics";
    updateGoogleConsent(granted);
    window.dispatchEvent(new CustomEvent("capital-consent-updated", { detail: value }));
    if (granted) {
      loadTawk();
      trackPageView();
    }
  }

  if (!showConsent) return null;
  return <aside className="consent-banner" aria-label="Privacy choices"><div><strong>Privacy choices</strong><p>Essential storage keeps the site working. With your permission, Google Ads measurement, anonymous first-party analytics and live chat help us understand enquiries. Form data is collected only when you submit it.</p></div><div><button className="button button-glass" onClick={() => choose("essential")}>Essential only</button><button className="button button-gold" onClick={() => choose("analytics")}>Allow analytics & chat</button></div></aside>;
}

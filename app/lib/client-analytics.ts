export function trackClientEvent(eventName: string) {
  if (typeof window === "undefined" || localStorage.getItem("capital-consent-v1") !== "analytics") return;
  let sessionId = sessionStorage.getItem("capital-session-id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("capital-session-id", sessionId);
  }
  const params = new URLSearchParams(window.location.search);
  let referrerHost = "direct";
  try { if (document.referrer) referrerHost = new URL(document.referrer).hostname; } catch { /* ignore invalid referrer */ }
  fetch("/api/analytics", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      eventName,
      sessionId,
      pagePath: window.location.pathname,
      referrerHost,
      campaign: params.get("utm_campaign") || params.get("utm_source") || "organic",
    }),
    keepalive: true,
  }).catch(() => undefined);
}

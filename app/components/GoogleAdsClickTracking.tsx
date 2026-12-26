"use client";

import { useEffect } from "react";
import { reportGoogleAdsConversion } from "../lib/google-ads";
import { trackClientEvent } from "../lib/client-analytics";

const CLICK_DEDUPE_MS = 1500;

function isWhatsAppLink(href: string) {
  return href.includes("wa.me/") || href.includes("api.whatsapp.com/") || href.includes("whatsapp.com/send");
}

export function GoogleAdsClickTracking() {
  useEffect(() => {
    const recentClicks = new Map<string, number>();

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.href;
      const conversion = href.startsWith("tel:")
        ? "phoneCallClick"
        : isWhatsAppLink(href)
          ? "whatsappClick"
          : null;

      const isDirections = href.includes("google.com/maps") || href.includes("maps.app.goo.gl") || href.includes("goo.gl/maps");
      if (!conversion && !isDirections) return;

      const eventName = conversion === "phoneCallClick" ? "click_call" : conversion === "whatsappClick" ? "click_whatsapp" : "directions_click";
      const dedupeKey = `${conversion}:${href}`;
      const now = Date.now();
      const lastSentAt = recentClicks.get(dedupeKey) ?? 0;
      if (now - lastSentAt < CLICK_DEDUPE_MS) return;

      recentClicks.set(dedupeKey, now);
      trackClientEvent(eventName);
      if (conversion) reportGoogleAdsConversion(conversion);
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, []);

  return null;
}

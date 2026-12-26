"use client";

import { useEffect } from "react";
import { captureAttribution } from "../lib/client-attribution";

const TRACKING_URL =
  "https://script.google.com/macros/s/AKfycbxP3ZJFom1Euh9saiNPezNrNou74TI4By1HzozGYuPVX2R9duD7XPyUuuphbsW2gNdGVQ/exec";

const STORAGE_KEY = "capital_google_ads_attribution";

export function LeadAttributionCapture() {
  useEffect(() => {
    try {
      const attribution = captureAttribution();

      const hasGoogleAdsId =
        Boolean(attribution.gclid) ||
        Boolean(attribution.gbraid) ||
        Boolean(attribution.wbraid);

      /*
       * Save attribution in the browser.
       *
       * This is important because the customer may:
       * 1. Click Google Ad
       * 2. Browse the website
       * 3. Open calculator
       * 4. Submit a lead later
       */
      if (hasGoogleAdsId) {
        const savedAttribution = {
          ...attribution,
          capturedAt: new Date().toISOString(),
          landingPage: window.location.href,
          referrer: document.referrer,
          device: /Mobi|Android|iPhone|iPad/i.test(
            navigator.userAgent
          )
            ? "Mobile"
            : "Desktop",
        };

        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(savedAttribution)
        );

        console.log(
          "Google Ads attribution saved:",
          savedAttribution
        );
      }

      /*
       * Retrieve previously saved attribution.
       */
      const stored = localStorage.getItem(STORAGE_KEY);

      if (!stored) {
        return;
      }

      const saved = JSON.parse(stored);

      const googleAdsId =
        saved.gclid ||
        saved.gbraid ||
        saved.wbraid ||
        "";

      if (!googleAdsId) {
        return;
      }

      /*
       * Prevent sending the same visitor tracking
       * record repeatedly on every page refresh.
       */
      const trackingKey = `google_ads_tracking_sent_${googleAdsId}`;

      if (sessionStorage.getItem(trackingKey)) {
        console.log(
          "Google Ads tracking already recorded for this session."
        );
        return;
      }

      const sendTrackingData = async () => {
        try {
          const now = new Date();

          const payload = {
            date: now.toISOString().split("T")[0],

            time: now.toTimeString().split(" ")[0],

            campaign: saved.utmCampaign || "",

            adGroup: saved.utmAdGroup || "",

            keyword: saved.utmTerm || "",

            searchTerm: saved.utmTerm || "",

            device:
              saved.device ||
              (/Mobi|Android|iPhone|iPad/i.test(
                navigator.userAgent
              )
                ? "Mobile"
                : "Desktop"),

            location: saved.location || "",

            gclid: googleAdsId,

            clicks: 1,

            cost: "",

            cpc: "",

            landingPage: saved.landingPage || "",

            referrer: saved.referrer || "",

          };

          await fetch(TRACKING_URL, {
            method: "POST",
            mode: "no-cors",
            headers: {
              "Content-Type":
                "text/plain;charset=utf-8",
            },
            body: JSON.stringify(payload),
          });

          sessionStorage.setItem(
            trackingKey,
            "true"
          );

          console.log(
            "Google Ads attribution recorded successfully:",
            payload
          );
        } catch (error) {
          console.error(
            "Google Ads attribution tracking failed:",
            error
          );
        }
      };

      sendTrackingData();
    } catch (error) {
      console.error(
        "Google Ads attribution capture failed:",
        error
      );
    }
  }, []);

  return null;
}
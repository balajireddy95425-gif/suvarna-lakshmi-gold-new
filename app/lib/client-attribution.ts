import type { AttributionFields } from "../../db/schema";
import { EMPTY_ATTRIBUTION } from "./lead-attribution";

const STORAGE_KEY = "capital-attribution-v1";
const PARAMS: Array<[keyof AttributionFields, string]> = [
  ["gclid", "gclid"],
  ["gbraid", "gbraid"],
  ["wbraid", "wbraid"],
  ["utmSource", "utm_source"],
  ["utmMedium", "utm_medium"],
  ["utmCampaign", "utm_campaign"],
  ["utmTerm", "utm_term"],
  ["utmContent", "utm_content"],
];

function safeParse(value: string | null): AttributionFields {
  if (!value) return { ...EMPTY_ATTRIBUTION };
  try {
    const parsed = JSON.parse(value) as Partial<AttributionFields>;
    return { ...EMPTY_ATTRIBUTION, ...parsed };
  } catch {
    return { ...EMPTY_ATTRIBUTION };
  }
}

export function captureAttribution(): AttributionFields {
  if (typeof window === "undefined") return { ...EMPTY_ATTRIBUTION };
  const existing = safeParse(localStorage.getItem(STORAGE_KEY));
  const params = new URLSearchParams(window.location.search);
  const next: AttributionFields = {
    ...existing,
    landingPage: existing.landingPage || `${window.location.pathname}${window.location.search}`.slice(0, 500),
    referrer: existing.referrer || document.referrer.slice(0, 500),
  };

  for (const [field, queryName] of PARAMS) {
    const value = params.get(queryName)?.trim();
    if (value) next[field] = value.slice(0, 180);
  }

  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage may be unavailable */ }
  return next;
}

export function readAttribution(): AttributionFields {
  if (typeof window === "undefined") return { ...EMPTY_ATTRIBUTION };
  return captureAttribution();
}

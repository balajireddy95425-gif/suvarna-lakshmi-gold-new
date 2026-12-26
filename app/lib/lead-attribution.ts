import type { AttributionFields } from "../../db/schema";
import { cleanText } from "./validation";

export const EMPTY_ATTRIBUTION: AttributionFields = {
  gclid: "",
  gbraid: "",
  wbraid: "",
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  utmTerm: "",
  utmContent: "",
  landingPage: "",
  referrer: "",
};

export function parseAttribution(body: Record<string, unknown>): AttributionFields {
  return {
    gclid: cleanText(body.gclid, 180),
    gbraid: cleanText(body.gbraid, 180),
    wbraid: cleanText(body.wbraid, 180),
    utmSource: cleanText(body.utmSource, 120),
    utmMedium: cleanText(body.utmMedium, 120),
    utmCampaign: cleanText(body.utmCampaign, 180),
    utmTerm: cleanText(body.utmTerm, 180),
    utmContent: cleanText(body.utmContent, 180),
    landingPage: cleanText(body.landingPage, 500),
    referrer: cleanText(body.referrer, 500),
  };
}

export function populatedAttribution(fields: AttributionFields): Partial<AttributionFields> {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => Boolean(value)),
  ) as Partial<AttributionFields>;
}

export const GOOGLE_ADS_ID = "AW-18340024414";

export const GOOGLE_ADS_CONVERSIONS = {
  whatsappClick: "AW-18340024414/Nld6CK3ZrNYcEN6gmqlE",
  appointmentLead: "AW-18340024414/06AGCLPZrNYcEN6gmqlE",
  enquiryLead: "AW-18340024414/purJCLDZrNYcEN6gmqlE",
  estimationLead: "AW-18340024414/iiGvCLbZrNYcEN6gmqlE",
  phoneCallClick: "AW-18340024414/gBbuCLnZrNYcEN6gmqlE",
} as const;

type ConversionName = keyof typeof GOOGLE_ADS_CONVERSIONS;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function reportGoogleAdsConversion(name: ConversionName, transactionId?: string): boolean {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return false;

  window.gtag("event", "conversion", {
    send_to: GOOGLE_ADS_CONVERSIONS[name],
    ...(transactionId ? { transaction_id: transactionId } : {}),
  });

  return true;
}

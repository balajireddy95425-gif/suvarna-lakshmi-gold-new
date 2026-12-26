// Single source of truth for the public business identity.
// Every value can still be overridden with the NEXT_PUBLIC_* variables documented in .env.example.
export const SITE_NAME = process.env.NEXT_PUBLIC_COMPANY_NAME || "Suvarna Lakshmi Gold Buyers";
export const SITE_SHORT_NAME = "Suvarna Lakshmi";
export const PRIMARY_CITY = "Bangalore";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
export const COMPANY_EMAIL = process.env.NEXT_PUBLIC_COMPANY_EMAIL || "balajireddy95425@gmail.com";
export const PRIMARY_PHONE_DISPLAY = process.env.NEXT_PUBLIC_PRIMARY_PHONE_DISPLAY || "+91 95425 68978";
export const PRIMARY_PHONE = process.env.NEXT_PUBLIC_PRIMARY_PHONE || "+919542568978";
export const WHATSAPP_URL = process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://wa.me/919542568978?text=Hello%20Suvarna%20Lakshmi%20Gold%20Buyers%2C%20I%20would%20like%20a%20transparent%20gold%20evaluation%20in%20Bangalore.";
export const PRIMARY_BRANCH = process.env.NEXT_PUBLIC_PRIMARY_BRANCH || "Andhralli Mani Road";
export const PRIMARY_ADDRESS = process.env.NEXT_PUBLIC_COMPANY_ADDRESS || "Andhralli Mani Road, Bangalore, Karnataka, India";
export const GOOGLE_MAPS_URL = process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PRIMARY_ADDRESS)}`;
export const SERVING_SINCE = process.env.NEXT_PUBLIC_SERVING_SINCE?.trim() || "";
export const BUSINESS_HOURS = process.env.NEXT_PUBLIC_BUSINESS_HOURS || "Please call to confirm business hours";

export const SOCIAL_LINKS = [
  { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL || "" },
  { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "" },
  { label: "YouTube", href: process.env.NEXT_PUBLIC_YOUTUBE_URL || "" },
  { label: "LinkedIn", href: process.env.NEXT_PUBLIC_LINKEDIN_URL || "" },
].filter((link) => link.href);

export const leadStatuses = ["new", "contacted", "qualified", "interested", "appointment_scheduled", "appointment_confirmed", "branch_visited", "converted", "not_qualified", "duplicate", "spam", "closed"] as const;
export const estimateStatuses = ["new", "contacted", "qualified", "appointment_scheduled", "converted", "not_qualified", "duplicate", "spam", "closed"] as const;
export const appointmentStatuses = ["pending", "approved", "completed", "cancelled", "no_show"] as const;

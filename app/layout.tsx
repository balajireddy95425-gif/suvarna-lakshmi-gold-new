import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { PwaRegister } from "./components/PwaRegister";
import { GoogleAdsClickTracking } from "./components/GoogleAdsClickTracking";
import { LeadAttributionCapture } from "./components/LeadAttributionCapture";
import { GOOGLE_ADS_ID } from "./lib/google-ads";
import { PRIMARY_BRANCH, PRIMARY_CITY, SITE_NAME, SITE_URL } from "./lib/site-config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Gold Buyers in ${PRIMARY_CITY} | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: `${SITE_NAME} on ${PRIMARY_BRANCH}, ${PRIMARY_CITY}. Sell gold in ${PRIMARY_CITY} after seeing weight, purity, the applied buying rate and deductions. Check today’s published rates, unlock an indicative estimate with verified contact details, or book a gold evaluation.`,
  keywords: [SITE_NAME, "Gold Buyers in Bangalore", "Sell Gold in Bangalore", `Gold Buyers near ${PRIMARY_BRANCH}`, "sell gold for cash Bangalore", "gold rate today Bangalore", "old gold buyers near me", "gold valuation Bangalore", "gold value calculator"],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `Trusted Gold Buyers in ${PRIMARY_CITY} | ${SITE_NAME}`,
    description: `Published buying rates, a contact-unlocked indicative gold-value estimate, and gold evaluation appointment requests near ${PRIMARY_BRANCH}, ${PRIMARY_CITY}.`,
    images: [{ url: "/images/hero-modern-trust.webp", width: 1600, height: 1000, alt: "Professional gold evaluation in a bright, trusted office" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: `See weight, purity, rate and deductions before accepting a gold valuation in ${PRIMARY_CITY}.`,
    images: ["/images/hero-modern-trust.webp"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    shortcut: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#fbf8f1",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <head>

        <script id="capital-pwa-install-capture" dangerouslySetInnerHTML={{ __html: `
          window.addEventListener("beforeinstallprompt", function (event) {
            event.preventDefault();
            window.__capitalInstallPrompt = event;
            window.dispatchEvent(new Event("capital-install-ready"));
          });
          window.addEventListener("appinstalled", function () {
            window.__capitalInstallPrompt = null;
          });
        ` }} />
        <Script id="google-consent-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('consent', 'default', {
              ad_storage: 'denied',
              analytics_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              wait_for_update: 500
            });
          `}
        </Script>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-ads-global-tag" strategy="afterInteractive">
          {`
            window.gtag('js', new Date());
            window.gtag('config', '${GOOGLE_ADS_ID}', { send_page_view: false });
          `}
        </Script>

        {/* Google Tag Manager */}
        <Script id="gtm-tag" strategy="afterInteractive" src="https://www.googletagmanager.com/gtag/js?id=AW-18381993903" async />
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-18381993903');
          `}
        </Script>
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=AW-18381993903"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {children}
        <LeadAttributionCapture />
        <GoogleAdsClickTracking />
        <PwaRegister />
      </body>
    </html>
  );
}

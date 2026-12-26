import { HomeExperience } from "./components/HomeExperience";
import { COMPANY_EMAIL, PRIMARY_ADDRESS, PRIMARY_CITY, PRIMARY_PHONE, SERVING_SINCE, SITE_NAME, SITE_URL } from "./lib/site-config";

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "Organization"],
    name: SITE_NAME,
    url: SITE_URL,
    telephone: PRIMARY_PHONE,
    email: COMPANY_EMAIL,
    foundingDate: SERVING_SINCE,
    address: {
      "@type": "PostalAddress",
      streetAddress: PRIMARY_ADDRESS,
      addressLocality: PRIMARY_CITY,
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
    areaServed: { "@type": "City", name: PRIMARY_CITY },
    makesOffer: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Gold evaluation" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Doorstep gold evaluation" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Pledged-gold consultation" } },
    ],
  };

  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><HomeExperience /></>;
}

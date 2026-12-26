import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentShell } from "../../components/ContentShell";
import { AREAS, findArea } from "../../lib/marketing-content";
import { COMPANY_EMAIL, GOOGLE_MAPS_URL, PRIMARY_ADDRESS, PRIMARY_BRANCH, PRIMARY_CITY, PRIMARY_PHONE, PRIMARY_PHONE_DISPLAY, SITE_NAME, SITE_URL, WHATSAPP_URL } from "../../lib/site-config";

export function generateStaticParams() {
  return AREAS.map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const area = findArea(slug);
  if (!area) return {};
  return {
    title: area.title,
    description: area.description,
    alternates: { canonical: `/areas/${area.slug}` },
    openGraph: { title: area.title, description: area.description, url: `${SITE_URL}/areas/${area.slug}` },
  };
}

export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const area = findArea(slug);
  if (!area) notFound();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: area.title,
      description: area.description,
      provider: { "@type": "LocalBusiness", name: SITE_NAME, url: SITE_URL, telephone: PRIMARY_PHONE, address: PRIMARY_ADDRESS },
      areaServed: { "@type": "Place", name: area.area },
      serviceType: area.isBranch ? "In-branch gold evaluation" : "Doorstep gold evaluation",
      url: `${SITE_URL}/areas/${area.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Bangalore service areas", item: `${SITE_URL}/areas` },
        { "@type": "ListItem", position: 3, name: area.area, item: `${SITE_URL}/areas/${area.slug}` },
      ],
    },
    ...(area.isBranch ? [{
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: `${SITE_NAME} - ${area.area}`,
      url: `${SITE_URL}/areas/${area.slug}`,
      telephone: PRIMARY_PHONE,
      email: COMPANY_EMAIL,
      address: {
        "@type": "PostalAddress",
        streetAddress: PRIMARY_ADDRESS,
        addressLocality: PRIMARY_CITY,
        addressRegion: "Karnataka",
        addressCountry: "IN",
      },
      areaServed: { "@type": "City", name: PRIMARY_CITY },
    }] : []),
  ];

  return (
    <ContentShell eyebrow={area.isBranch ? "Physical branch" : "Doorstep service area"} title={area.title} description={area.description}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="marketing-layout">
        <article className="guide-article marketing-main">
          <span>{area.isBranch ? "Verified branch location" : "No branch claimed here"}</span>
          <h2>Availability and location</h2>
          <p><strong>{area.availability}</strong></p>
          <p>{area.localNote}</p>
          <dl className="marketing-details">
            <div><dt>Physical location</dt><dd>{PRIMARY_BRANCH}</dd></div>
            <div><dt>Address</dt><dd>{PRIMARY_ADDRESS}</dd></div>
            <div><dt>Primary phone</dt><dd><a href={`tel:${PRIMARY_PHONE}`}>{PRIMARY_PHONE_DISPLAY}</a></dd></div>
          </dl>
          <div className="marketing-cta-row">
            <Link href="/#appointment" className="button button-gold">Book {area.isBranch ? "Branch Visit" : "Doorstep Request"}</Link>
            <a href={area.isBranch ? GOOGLE_MAPS_URL : WHATSAPP_URL} className="button button-glass" target="_blank" rel="noreferrer">{area.isBranch ? "Open Directions" : "Check Availability"}</a>
          </div>
        </article>
        <aside className="guide-article marketing-aside kannada-card" lang="kn">
          <span>ಕನ್ನಡದಲ್ಲಿ</span>
          <h2>{area.area} ಸೇವೆ</h2>
          <p>{area.kannadaSummary}</p>
        </aside>
      </div>
      <section className="guide-article">
        <span>Nearby service areas</span>
        <h2>Explore nearby Bangalore pages</h2>
        <div className="area-link-row">{area.nearbyAreas.map((name) => { const nearby = AREAS.find((item) => item.area === name); return nearby ? <Link href={`/areas/${nearby.slug}`} key={nearby.slug}>{nearby.area}</Link> : <span key={name}>{name}</span>; })}</div>
      </section>
    </ContentShell>
  );
}

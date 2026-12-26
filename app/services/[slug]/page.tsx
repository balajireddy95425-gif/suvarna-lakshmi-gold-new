import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentShell } from "../../components/ContentShell";
import { findService, SERVICES } from "../../lib/marketing-content";
import { PRIMARY_PHONE, PRIMARY_PHONE_DISPLAY, SITE_NAME, SITE_URL, WHATSAPP_URL } from "../../lib/site-config";

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = findService(slug);
  if (!service) return {};
  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: { title: service.title, description: service.description, url: `${SITE_URL}/services/${service.slug}` },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = findService(slug);
  if (!service) { notFound(); throw new Error("Service not found."); }

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: service.title,
      description: service.description,
      provider: { "@type": "LocalBusiness", name: SITE_NAME, url: SITE_URL, telephone: PRIMARY_PHONE },
      areaServed: { "@type": "City", name: "Bangalore" },
      url: `${SITE_URL}/services/${service.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: service.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
        { "@type": "ListItem", position: 3, name: service.title, item: `${SITE_URL}/services/${service.slug}` },
      ],
    },
  ];

  return (
    <ContentShell eyebrow={service.eyebrow} title={service.title} description={service.description}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="marketing-layout">
        <article className="guide-article marketing-main">
          <span>Suvarna Lakshmi Gold Buyers • Bangalore</span>
          <h2>What this service includes</h2>
          <p>{service.intro}</p>
          <ul className="marketing-checklist">{service.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
          <h2>How the process works</h2>
          <ol className="marketing-steps">{service.process.map((item) => <li key={item}>{item}</li>)}</ol>
          <div className="marketing-cta-row">
            <Link href="/#appointment" className="button button-gold">Book an Evaluation</Link>
            <a href={WHATSAPP_URL} className="button button-glass" target="_blank" rel="noreferrer">WhatsApp the Team</a>
          </div>
        </article>
        <aside className="guide-article marketing-aside">
          <span>No-obligation support</span>
          <h2>Talk before you travel</h2>
          <p>Confirm service availability, documents and appointment timing with the team.</p>
          <a className="contact-phone" href={`tel:${PRIMARY_PHONE}`}><span><small>Primary contact</small><strong>{PRIMARY_PHONE_DISPLAY}</strong></span></a>
          <Link href="/areas" className="text-link">View Bangalore service areas →</Link>
        </aside>
      </div>
      <section className="marketing-faq">
        <h2>Frequently asked questions</h2>
        <div className="faq-list">{service.faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<span>+</span></summary><p>{faq.answer}</p></details>)}</div>
      </section>
    </ContentShell>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ContentShell } from "../components/ContentShell";
import { SERVICES } from "../lib/marketing-content";

export const metadata: Metadata = {
  title: "Gold Buying Services in Bangalore",
  description: "Explore transparent gold selling, doorstep evaluation, pledged-gold assistance, purity testing and valuation services in Bangalore.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return <ContentShell eyebrow="Bangalore gold services" title="Choose the gold evaluation service you need." description="Each page explains the process, limitations and next step without unrealistic price claims."><div className="public-branch-grid">{SERVICES.map((service) => <article className="guide-article" key={service.slug}><span>{service.eyebrow}</span><h2>{service.title}</h2><p>{service.description}</p><Link href={`/services/${service.slug}`} className="text-link">View service details →</Link></article>)}</div></ContentShell>;
}

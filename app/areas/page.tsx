import type { Metadata } from "next";
import Link from "next/link";
import { ContentShell } from "../components/ContentShell";
import { AREAS } from "../lib/marketing-content";

export const metadata: Metadata = {
  title: "Gold Buyer Service Areas in Bangalore",
  description: "Find our Andhralli Mani Road location in Bangalore and confirmed doorstep gold evaluation service areas across West Bangalore.",
  alternates: { canonical: "/areas" },
};

export default function AreasPage() {
  return <ContentShell eyebrow="West Bangalore focus" title="Branch and doorstep gold evaluation areas." description="Suvarna Lakshmi Gold Buyers lists one physical address and clearly labels every other locality as a doorstep service area."><div className="public-branch-grid">{AREAS.map((area) => <article className="guide-article" key={area.slug}><span>{area.isBranch ? "Physical branch" : "Doorstep service area"}</span><h2>{area.area}</h2><p>{area.description}</p><p><strong>{area.availability}</strong></p><Link href={`/areas/${area.slug}`} className="text-link">View locality details →</Link></article>)}</div></ContentShell>;
}

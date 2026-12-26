import Link from "next/link";
import { BrandIdentity } from "./BrandIdentity";
import { PRIMARY_PHONE, PRIMARY_PHONE_DISPLAY, WHATSAPP_URL } from "../lib/site-config";

export function ContentShell({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: React.ReactNode }) {
  return <main className="content-page"><header className="content-header"><Link href="/" className="brand"><BrandIdentity /></Link><nav><Link href="/services">Services</Link><Link href="/areas">Service Areas</Link><Link href="/#rates">Gold Rates</Link><Link href="/#calculator">Calculator</Link><a href={WHATSAPP_URL} target="_blank" rel="noreferrer">WhatsApp</a><a href={`tel:${PRIMARY_PHONE}`}>{PRIMARY_PHONE_DISPLAY}</a><Link className="button button-gold" href="/#appointment">Book Evaluation</Link></nav></header><section className="content-hero"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></section><section className="content-body">{children}</section><footer className="content-footer"><Link href="/">← Return to Suvarna Lakshmi Gold Buyers</Link><div><Link href="/services">Services</Link><Link href="/areas">Areas</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/login">Login</Link></div></footer></main>;
}

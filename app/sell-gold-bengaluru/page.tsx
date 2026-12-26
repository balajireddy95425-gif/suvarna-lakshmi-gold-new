import type { Metadata } from "next";
import Link from "next/link";
import { AdLandingLeadForm } from "../components/AdLandingLeadForm";
import { BrandIdentity } from "../components/BrandIdentity";
import {
  BUSINESS_HOURS,
  GOOGLE_MAPS_URL,
  PRIMARY_ADDRESS,
  PRIMARY_BRANCH,
  PRIMARY_PHONE,
  PRIMARY_PHONE_DISPLAY,
  SITE_NAME,
  SITE_URL,
  WHATSAPP_URL,
} from "../lib/site-config";

export const metadata: Metadata = {
  title: "Sell Gold in Bangalore | Transparent Gold Evaluation",
  description:
    "Request a professional gold evaluation in Bangalore. Share your locality, item type and approximate weight for a faster, relevant response.",
  alternates: { canonical: "/services/sell-gold-bengaluru" },
  robots: { index: false, follow: true },
  openGraph: {
    title: "Sell Gold in Bangalore | Suvarna Lakshmi Gold Buyers",
    description:
      "Request a branch or confirmed doorstep gold evaluation with clear purity, weight and valuation explanations.",
    url: `${SITE_URL}/sell-gold-bengaluru`,
  },
};

const faqs = [
  {
    question: "How is the indicative gold value calculated?",
    answer:
      "The indicative value uses the selected purity, eligible net gold weight and the currently published rate. A physical test is required before a final value is confirmed.",
  },
  {
    question: "Can broken jewellery be evaluated?",
    answer:
      "Yes. Physical condition usually matters less than verified purity and eligible net gold weight.",
  },
  {
    question: "Do I have to sell after the evaluation?",
    answer:
      "You can review the explained valuation before deciding whether to proceed.",
  },
  {
    question: "Which areas are served?",
    answer:
      "Our physical location is Andhralli Mani Road, Bangalore. Doorstep availability in other Bangalore localities is subject to confirmation.",
  },
];

const trustPoints = [
  {
    title: "Evaluation explained clearly",
    text: "Understand the purity result, eligible weight and applicable rate before deciding.",
  },
  {
    title: "Weight measurement shown",
    text: "Review the displayed weight and how non-gold materials may affect eligible net weight.",
  },
  {
    title: "Physical purity confirmation",
    text: "The final value is confirmed only after the item is professionally tested.",
  },
  {
    title: "No-obligation review",
    text: "Ask questions and review the calculation before choosing whether to proceed.",
  },
];

export default function SellGoldBengaluruPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Gold evaluation in Bangalore",
      description:
        "Professional gold evaluation with purity, weight and valuation explanation.",
      provider: {
        "@type": "LocalBusiness",
        name: SITE_NAME,
        url: SITE_URL,
        telephone: PRIMARY_PHONE,
        address: PRIMARY_ADDRESS,
      },
      areaServed: { "@type": "City", name: "Bangalore" },
      url: `${SITE_URL}/sell-gold-bengaluru`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  return (
    <main className="ad-landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="ad-header">
        <Link href="/" className="brand" aria-label={`${SITE_NAME} home`}>
          <BrandIdentity />
        </Link>
        <div className="ad-header-actions">
          <Link href="/#calculator" className="ad-header-estimate">
            Check Gold Value
          </Link>
          <a href={`tel:${PRIMARY_PHONE}`} className="ad-header-call">
            Call {PRIMARY_PHONE_DISPLAY}
          </a>
        </div>
      </header>

      <section className="ad-hero" id="request-evaluation">
        <div className="ad-hero-copy">
          <p>Gold evaluation in Bangalore</p>
          <h1>Understand your gold&apos;s value before you decide.</h1>
          <span>
            Share a few details for a relevant response, or unlock an indicative
            online estimate before arranging a physical evaluation.
          </span>
          <div className="ad-hero-actions">
            <a href={`tel:${PRIMARY_PHONE}`} className="button button-gold">
              Call Now
            </a>
            <Link href="/#calculator" className="button button-glass">
              Check Gold Value
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              WhatsApp our team →
            </a>
          </div>
          <div className="ad-trust-row" aria-label="Evaluation highlights">
            <strong>Clear purity explanation</strong>
            <strong>Visible weight review</strong>
            <strong>No-obligation decision</strong>
          </div>
          <p className="ad-hero-disclaimer">
            Online estimates are indicative. Final value is confirmed after
            physical purity testing, eligible net-weight verification and the
            applicable branch rate.
          </p>
        </div>
        <AdLandingLeadForm />
      </section>

      <section className="ad-estimate-cta" aria-labelledby="estimate-title">
        <div>
          <p>Prefer to check first?</p>
          <h2 id="estimate-title">Unlock an indicative online gold value.</h2>
          <span>
            Enter purity and approximate weight, then provide your name and
            mobile number to view the rate-based estimate. No final sale value
            is promised until physical verification.
          </span>
        </div>
        <Link href="/#calculator" className="button button-gold">
          Unlock My Estimate
        </Link>
      </section>

      <section className="ad-process" aria-label="Gold evaluation process">
        <div>
          <span>01</span>
          <h2>Share your request</h2>
          <p>
            Tell us your Bangalore locality, item type, approximate weight and
            selling timeline.
          </p>
        </div>
        <div>
          <span>02</span>
          <h2>Confirm the evaluation</h2>
          <p>
            The team confirms branch or available doorstep service and explains
            the documents to carry.
          </p>
        </div>
        <div>
          <span>03</span>
          <h2>Review the calculation</h2>
          <p>
            See verified purity, eligible net weight and the applicable rate
            before deciding whether to proceed.
          </p>
        </div>
      </section>

      <section className="ad-trust-section" aria-labelledby="trust-title">
        <div className="ad-section-heading">
          <p>What you can expect</p>
          <h2 id="trust-title">A clearer evaluation experience.</h2>
          <span>
            Each step is designed to help you understand how the value is
            calculated—not to pressure you into an immediate decision.
          </span>
        </div>
        <div className="ad-trust-grid">
          {trustPoints.map((item) => (
            <article key={item.title}>
              <span aria-hidden="true">✓</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ad-location">
        <div>
          <p>Physical branch</p>
          <h2>{PRIMARY_BRANCH}, Bangalore</h2>
          <span>{PRIMARY_ADDRESS}</span>
          <strong>{BUSINESS_HOURS}</strong>
        </div>
        <div>
          <a
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noreferrer"
            className="button button-gold"
          >
            Open Directions
          </a>
          <a href={`tel:${PRIMARY_PHONE}`} className="button button-glass">
            Call Branch
          </a>
        </div>
      </section>

      <section className="ad-faq" aria-labelledby="faq-title">
        <div className="ad-faq-layout">
          <div className="ad-faq-intro">
            <p>Frequently asked questions</p>
            <h2 id="faq-title">Know the process before you visit.</h2>
            <span>
              Review the most common questions, then request an evaluation when
              you are ready.
            </span>
            <div className="ad-faq-support-card">
              <strong>Need a direct answer?</strong>
              <p>Speak with our team during business hours.</p>
              <a href={`tel:${PRIMARY_PHONE}`}>Call {PRIMARY_PHONE_DISPLAY}</a>
            </div>
          </div>
          <div className="ad-faq-list">
            {faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="ad-final-cta" aria-labelledby="final-cta-title">
        <div>
          <p>Ready for the next step?</p>
          <h2 id="final-cta-title">Check an estimate or request an evaluation.</h2>
          <span>
            Choose the option that suits you. A final value is provided only
            after physical verification.
          </span>
        </div>
        <div className="ad-final-actions">
          <Link href="/#calculator" className="button button-gold">
            Check Gold Value
          </Link>
          <a href="#request-evaluation" className="button button-glass">
            Request Evaluation
          </a>
          <a href={`tel:${PRIMARY_PHONE}`} className="text-link">
            Call the branch →
          </a>
        </div>
      </section>

      <footer className="ad-footer">
        <BrandIdentity />
        <span>
          © {new Date().getFullYear()} {SITE_NAME}. Indicative values require
          physical verification.
        </span>
      </footer>

      <nav className="ad-sticky-actions" aria-label="Quick contact actions">
        <a href={`tel:${PRIMARY_PHONE}`}>
          <span>Call</span>
          <small>Speak now</small>
        </a>
        <Link href="/#calculator" className="primary">
          <span>Estimate</span>
          <small>Check value</small>
        </Link>
        <a href="#request-evaluation">
          <span>Book</span>
          <small>Request visit</small>
        </a>
      </nav>
    </main>
  );
}

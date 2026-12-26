/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import GoldCalculatorPopup from "./GoldCalculatorPopup";
import { BUSINESS_HOURS, COMPANY_EMAIL, GOOGLE_MAPS_URL, PRIMARY_ADDRESS, PRIMARY_BRANCH, PRIMARY_PHONE, PRIMARY_PHONE_DISPLAY, SERVING_SINCE, SITE_NAME, SOCIAL_LINKS, WHATSAPP_URL } from "../lib/site-config";
import { AREAS, SERVICES } from "../lib/marketing-content";
import { BrandIdentity } from "./BrandIdentity";
import { BrandLoader } from "./BrandLoader";
import { reportGoogleAdsConversion } from "../lib/google-ads";
import { readAttribution } from "../lib/client-attribution";
import { trackClientEvent } from "../lib/client-analytics";

type Rate = { karat: string; pricePerGram: number };
type EstimateResult = { enquiryId: string; estimatedValue: number; pricePerGram: number; netWeight: number };
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

declare global {
  interface Window {
    __capitalInstallPrompt?: InstallPrompt | null;
  }
}

const RATE_ORDER = ["24K", "22K", "18K"];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function Icon({ name }: { name: "shield" | "pin" | "lock" | "chart" | "calculator" | "calendar" | "phone" | "arrow" | "menu" | "close" | "check" | "spark" | "mail" }) {
  const paths: Record<string, React.ReactNode> = {
    shield: <><path d="M12 3 5 6v5c0 4.7 2.8 8 7 10 4.2-2 7-5.3 7-10V6l-7-3Z"/><path d="m9.5 12 1.7 1.7 3.8-4"/></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></>,
    chart: <><path d="M4 19h16M6 15l4-4 3 2 5-6"/><path d="M15 7h3v3"/></>,
    calculator: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.7 19.7 0 0 1-8.6-3.1 19.2 19.2 0 0 1-6-6A19.7 19.7 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c1 .4 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    spark: <><path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="icon" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function LoadingSpinner() {
  return <span className="loading-spinner" aria-hidden="true" />;
}

export function HomeExperience() {
  const scrollProgressRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rates, setRates] = useState<Rate[]>([]);
  const [updatedAt, setUpdatedAt] = useState("");
  const [rateLoading, setRateLoading] = useState(true);
  const [rateError, setRateError] = useState("");
  const [weight, setWeight] = useState("10");
  const [purity, setPurity] = useState("22K");
  const [stoneWeight, setStoneWeight] = useState("0");
  const [serviceLocality, setServiceLocality] = useState(PRIMARY_BRANCH);
  const [goldStatus, setGoldStatus] = useState("unpledged");
  const [estimateName, setEstimateName] = useState("");
  const [estimatePhone, setEstimatePhone] = useState("");
  const [estimateConsent, setEstimateConsent] = useState(false);
  const [estimateGateOpen, setEstimateGateOpen] = useState(false);
  const [estimateResult, setEstimateResult] = useState<EstimateResult | null>(null);
  const [estimateRecordId, setEstimateRecordId] = useState("");
  const [estimateLoading, setEstimateLoading] = useState(false);
  const [estimateError, setEstimateError] = useState("");
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [toast, setToast] = useState("");
  const [pageBooting, setPageBooting] = useState(true);

  useEffect(() => {
    const alreadySeen = sessionStorage.getItem("capital-loader-seen") === "true";
    if (!alreadySeen) sessionStorage.setItem("capital-loader-seen", "true");
    const timer = window.setTimeout(() => setPageBooting(false), alreadySeen ? 0 : 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const syncCapturedPrompt = () => setInstallPrompt(window.__capitalInstallPrompt ?? null);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      window.__capitalInstallPrompt = event as InstallPrompt;
      setInstallPrompt(event as InstallPrompt);
    };
    const onInstalled = () => { setShowInstallBanner(false); setInstallPrompt(null); };
    const syncTimer = window.setTimeout(syncCapturedPrompt, 0);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("capital-install-ready", syncCapturedPrompt);
    window.addEventListener("appinstalled", onInstalled);
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("is-visible")), { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    return () => { window.clearTimeout(syncTimer); window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("capital-install-ready", syncCapturedPrompt); window.removeEventListener("appinstalled", onInstalled); observer.disconnect(); };
  }, []);

  useEffect(() => {
    const mobileViewport = window.matchMedia("(max-width: 768px)").matches;
    const installed = window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    const alreadyShown = sessionStorage.getItem("capital-install-banner-shown") === "true";
    if (!mobileViewport || installed || alreadyShown) return;

    let hideTimer = 0;
    const showTimer = window.setTimeout(() => {
      sessionStorage.setItem("capital-install-banner-shown", "true");
      setShowInstallBanner(true);
      hideTimer = window.setTimeout(() => setShowInstallBanner(false), 8000);
    }, 1400);
    return () => { window.clearTimeout(showTimer); window.clearTimeout(hideTimer); };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/rate-enquiries")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load rates.");
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        setRates(data.rates || []);
        setUpdatedAt(data.updatedAt || new Date().toISOString());
      })
      .catch(() => {
  if (!cancelled) {
    setRateError(
      "Published rates are temporarily unavailable. Please call the branch for the current rate.",
    );
  }
})
      .finally(() => !cancelled && setRateLoading(false));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const maximum = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maximum > 0 ? Math.min(1, Math.max(0, window.scrollY / maximum)) : 0;
        if (scrollProgressRef.current) scrollProgressRef.current.style.transform = `scaleX(${progress})`;
      });
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const rateMap = useMemo(() => new Map(rates.map((rate) => [rate.karat, rate.pricePerGram])), [rates]);
  const grossWeight = Math.max(0, Number(weight) || 0);
  const excludedWeight = Math.min(grossWeight, Math.max(0, Number(stoneWeight) || 0));
  const netWeight = Math.max(0, grossWeight - excludedWeight);

  function lockEstimate() {
    setEstimateResult(null);
    setEstimateError("");
  }

  function openEstimateGate() {
    if (rateLoading) {
      setEstimateError("Current published rates are still loading. Please wait a moment.");
      return;
    }
    if (!rates.length) {
      setEstimateError("Published rates are temporarily unavailable. Please call the branch for assistance.");
      return;
    }
    if (grossWeight <= 0 || netWeight <= 0) {
      setEstimateError("Enter a valid gross weight and a lower stone or non-gold weight.");
      return;
    }
    setEstimateError("");
    setEstimateGateOpen(true);
    trackClientEvent("calculator_used");
  }

  async function submitEstimate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEstimateLoading(true);
    setEstimateError("");
    trackClientEvent("form_started");
    try {
      const response = await fetch("/api/estimate-enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: estimateName,
          phone: estimatePhone,
          consent: estimateConsent,
          weight,
          stoneWeight,
          purity,
          locality: serviceLocality,
          goldStatus,
          branch: serviceLocality || PRIMARY_BRANCH,
          company: "",
          enquiryId: estimateRecordId,
          ...readAttribution(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to unlock the estimate.");
      if (data.ignored || !data.enquiryId) throw new Error("The estimate could not be created. Please try again.");
      setEstimateRecordId(String(data.enquiryId));
      setEstimateResult({
        enquiryId: String(data.enquiryId),
        estimatedValue: Number(data.estimatedValue),
        pricePerGram: Number(data.pricePerGram),
        netWeight: Number(data.netWeight),
      });
      trackClientEvent("gold_rate_unlocked");
      trackClientEvent("estimate_followup_requested");
      trackClientEvent("form_submitted");
      reportGoogleAdsConversion("estimationLead", String(data.enquiryId));
      // Google Tag Manager event for lead form submission
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag('event', 'manual_event_SUBMIT_LEAD_FORM', {
          form_type: 'estimate_form',
          enquiry_id: String(data.enquiryId),
          estimated_value: Number(data.estimatedValue)
        });
      }
      setToast(data.message || "Your indicative estimate is now unlocked.");
    } catch (error) {
      trackClientEvent("form_error");
      setEstimateResult(null);
      setEstimateError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setEstimateLoading(false);
    }
  }

  async function installApp() {
    const nativePrompt = installPrompt ?? window.__capitalInstallPrompt;
    if (!nativePrompt) { setToast("Open this site in Chrome or Safari, then choose ‘Install app’ or ‘Add to Home Screen’. "); return; }
    await nativePrompt.prompt();
    const choice = await nativePrompt.userChoice;
    if (choice.outcome === "accepted") trackClientEvent("pwa_installed");
    setInstallPrompt(null);
    window.__capitalInstallPrompt = null;
  }

  async function installFromBanner() {
    setShowInstallBanner(false);
    await installApp();
  }

  function dismissInstallBanner() {
    setShowInstallBanner(false);
  }

  return (
      <>
    <GoldCalculatorPopup />
    <main className="public-site">
      {pageBooting && <BrandLoader mode="boot" />}
      {showInstallBanner && <aside className="mobile-install-banner" role="status" aria-label="Install Suvarna Lakshmi Gold Buyers app">
        <span className="mobile-install-icon" aria-hidden="true">C</span>
        <div><strong>Install Suvarna Lakshmi Gold Buyers</strong><small>Faster access to gold rates, estimates and appointments.</small></div>
        <button className="mobile-install-action" onClick={installFromBanner}>Install</button>
        <button className="mobile-install-close" onClick={dismissInstallBanner} aria-label="Dismiss install suggestion">×</button>
        <span className="mobile-install-timer" aria-hidden="true"><i /></span>
      </aside>}
      <div ref={scrollProgressRef} className="scroll-progress" aria-hidden="true" />
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Suvarna Lakshmi Gold Buyers home">
          <BrandIdentity />
        </Link>
        <nav className={menuOpen ? "main-nav open" : "main-nav"} aria-label="Main navigation">
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <Link href="/services" onClick={() => setMenuOpen(false)}>Services</Link>
          <Link href="/areas" onClick={() => setMenuOpen(false)}>Service Areas</Link>
          <a href="#rates" onClick={() => setMenuOpen(false)}>Gold Rates</a>
          <a href="#calculator" onClick={() => setMenuOpen(false)}>Calculator</a>
          <a href="#branches" onClick={() => setMenuOpen(false)}>Branch</a>
          <Link href="/blog" onClick={() => setMenuOpen(false)}>Guides</Link>
          <Link href="/login" className="staff-login-link" onClick={() => setMenuOpen(false)}>Login</Link>
        </nav>
        <div className="header-actions">
          <button className="install-button" onClick={installApp} aria-label="Install Suvarna Lakshmi Gold Buyers app">Install App</button>
          <a href="#appointment" className="button button-outline button-small"><Icon name="calendar" /> Book Evaluation</a>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"}><Icon name={menuOpen ? "close" : "menu"} /></button>
        </div>
      </header>

      <section className="hero" id="home">
        <img src="/images/hero-modern-trust.webp" alt="Professional gold evaluator inspecting jewellery in a bright Bangalore office" className="hero-image" fetchPriority="high" decoding="async" />
        <div className="hero-overlay" />
        <div className="particle-field" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
        <div className="hero-content">
          <p className="eyebrow"><Icon name="spark" /> Serving Bangalore{SERVING_SINCE ? ` since ${SERVING_SINCE}` : ""} • {PRIMARY_BRANCH}</p>
          <h1 className="hero-title"><span className="hero-title-primary">Trusted Gold Buyers<br />in Bangalore</span><span className="hero-title-secondary">Who Show You Every Number.</span></h1>
          <p className="hero-copy">See your gold’s weight, tested purity, applied rate and deductions before accepting an offer. Visit our branch or request confirmed doorstep service in selected Bangalore areas.</p>
          <div className="hero-actions">
            <a href="#calculator" className="button button-gold"><Icon name="calculator" /> Get an Instant Estimate</a>
            <a href="#appointment" className="button button-glass"><Icon name="calendar" /> Book Branch or Doorstep</a>
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="hero-text-link">WhatsApp valuation enquiry →</a>
          </div>
        </div>

        <aside className={rates.length ? "rate-float unlocked" : "rate-float"} aria-label="Today’s gold rates">
          <div className="rate-title"><Icon name="chart" /><span>Today’s Gold Rates</span></div>
          {RATE_ORDER.map((karat) => <div className="mini-rate" key={karat}><strong>{karat}</strong><span className={rateLoading ? "rate-value loading" : "rate-value"}>{rateLoading ? <i className="rate-line-skeleton" aria-hidden="true" /> : rateMap.has(karat) ? `${formatCurrency(rateMap.get(karat)!)} / g` : "Unavailable"}</span></div>)}
          <small>{rates.length ? `Updated ${new Date(updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}` : rateLoading ? <><LoadingSpinner /> Loading today’s published rates…</> : rateError}</small>
        </aside>

        <aside className="rate-gate rate-enquiry-card" id="rate-enquiry">
          <div className="gate-heading"><span className="gate-icon"><Icon name="shield" /></span><span><strong>No-obligation valuation</strong><small>Enter your gold details first, then use your name and mobile number to unlock the indicative estimate.</small></span></div>
          <a href="#calculator" className="button button-gold">Calculate Now <Icon name="arrow" /></a>
          <a href="#appointment" className="button button-glass">Book Doorstep / Branch</a>
        </aside>
      </section>

      <section className="trust-strip" aria-label="Service commitments">
        <div><Icon name="shield" /><span><strong>{SERVING_SINCE ? `Serving Since ${SERVING_SINCE}` : "Bangalore Service"}</strong><small>One consistent Bangalore identity</small></span></div>
        <div><Icon name="chart" /><span><strong>Every Number Shown</strong><small>Weight, purity, rate and deductions</small></span></div>
        <div><Icon name="pin" /><span><strong>Branch + Doorstep</strong><small>Selected West Bangalore service areas</small></span></div>
        <div><Icon name="lock" /><span><strong>No Obligation</strong><small>Review the valuation before deciding</small></span></div>
      </section>

      <div className="trust-marquee" aria-hidden="true"><div><span>Transparent purity testing</span><i>✦</i><span>Accurate digital weighing</span><i>✦</i><span>Clear valuation explanation</span><i>✦</i><span>No details required to view rates</span><i>✦</i><span>Transparent purity testing</span><i>✦</i><span>Accurate digital weighing</span><i>✦</i><span>Clear valuation explanation</span><i>✦</i><span>No details required to view rates</span><i>✦</i></div></div>

      <section className="section reveal" id="about">
        <div className="section-heading center"><p className="eyebrow">A clear process</p><h2>From gold to a clear decision in <span>four steps</span></h2><p>No confusing jargon. See how the evaluation works before making a decision.</p></div>
        <div className="process-grid">
          {[{n:"01",t:"Check the rate",d:"View the latest published 18K, 22K and 24K buying rates without sharing personal details."},{n:"02",t:"Estimate first",d:"Enter gross weight, estimated stone weight and purity, then unlock the indicative value with your name and mobile number."},{n:"03",t:"Watch the test",d:"Review physical weight, tested purity and net gold weight at the branch or approved doorstep visit."},{n:"04",t:"Compare the valuation",d:"See the rate and deductions in writing, then accept or decline without obligation."}].map((item) => <article className="glass-card process-card" key={item.n}><span>{item.n}</span><h3>{item.t}</h3><p>{item.d}</p></article>)}
        </div>
      </section>

      <section className="section visual-process reveal" aria-labelledby="visual-process-title">
        <div className="section-heading center"><p className="eyebrow">See the process</p><h2 id="visual-process-title">Professional evaluation, <span>shown clearly</span></h2><p>From professional purity testing to the final explanation, every step is designed to help you make an informed decision.</p></div>
        <div className="visual-process-grid">
          <article className="visual-story-card visual-story-featured">
            <div className="visual-media animated-visual"><img className="motion-gif" src="/images/purity-scan.gif" width={900} height={600} loading="lazy" decoding="async" alt="Animated demonstration of professional gold purity testing" /><img className="motion-static" src="/images/purity-scan-static.webp" width={900} height={600} loading="lazy" decoding="async" alt="Professional equipment used for gold purity testing" /><span className="media-label"><i /> Animated purity scan</span></div>
            <div className="visual-story-copy"><span>01</span><h3>Professional purity testing</h3><p>Ask which testing method will be used. Where operationally appropriate, professional equipment can help assess purity while the item remains visible.</p></div>
          </article>
          <article className="visual-story-card">
            <div className="visual-media"><img src="/images/precision-weighing.webp" width={900} height={600} loading="lazy" decoding="async" alt="Gold bangles being weighed on a calibrated precision scale" /></div>
            <div className="visual-story-copy"><span>02</span><h3>Accurate weighing</h3><p>Gold is weighed on a precision scale so the calculation starts with a clear, measurable value.</p></div>
          </article>
          <article className="visual-story-card">
            <div className="visual-media"><img src="/images/customer-consultation.webp" width={900} height={600} loading="lazy" decoding="async" alt="Gold evaluator clearly explaining a valuation to a customer" /></div>
            <div className="visual-story-copy"><span>03</span><h3>Clear offer explanation</h3><p>Purity, net weight, applicable rate and the indicative offer are explained before you decide.</p></div>
          </article>
        </div>
        <div className="visual-proof-row"><div><strong>18K–24K</strong><span>Purity support</span></div><div><strong>Clear</strong><span>Visible process</span></div><div><strong>3 steps</strong><span>From test to clarity</span></div><a href="#appointment" className="text-link">Book a professional evaluation <Icon name="arrow" /></a></div>
      </section>

      <section className="section reveal services-overview" id="services">
        <div className="section-heading center"><p className="eyebrow">One intention, one clear page</p><h2>Gold services built around <span>your next decision</span></h2><p>Explore focused pages for selling gold, doorstep appointments, pledged-gold assistance, purity testing and offer comparison.</p></div>
        <div className="service-link-grid">{SERVICES.slice(0, 6).map((service) => <Link href={`/services/${service.slug}`} className="service-link-card" key={service.slug}><span>{service.eyebrow}</span><h3>{service.title}</h3><p>{service.description}</p><b>View service →</b></Link>)}</div>
        <div className="center-action"><Link href="/services" className="button button-outline">View All Services</Link></div>
      </section>

      <section className="section rate-section reveal" id="rates">
        <div className="section-heading"><p className="eyebrow">Published buying rates</p><h2>Today’s indicative <span>gold selling rates</span></h2><p>See the latest published rates and update time before you travel. These are indicative buying rates; the final jewellery value follows physical testing and net-weight calculation.</p></div>
        <div className="rates-feature">
          <img src="/images/rates-jewellery-banner.webp" loading="lazy" decoding="async" alt="Indian gold jewellery arranged for transparent professional evaluation" />
          <div className="rates-feature-shade" />
          <div className="rates-feature-copy"><span>Market-linked transparency</span><h3>See the rate used in your calculation.</h3><p>Published rates carry an update timestamp. The final written valuation connects that rate to tested purity and net gold weight.</p></div>
          <div className="rates-update-badge"><Icon name="check" /><span><strong>Verified & published</strong><small>{updatedAt ? new Date(updatedAt).toLocaleDateString("en-IN", { dateStyle: "medium" }) : rateLoading ? "Updating now" : "Temporarily unavailable"}</small></span></div>
        </div>
        <div className="rates-grid">
          {RATE_ORDER.map((karat, index) => <article className={index === 1 ? "rate-card featured" : "rate-card"} key={karat}><div className="karat-orb">{karat}</div><p>Indicative rate per gram</p><strong>{rateLoading ? <i className="rate-card-skeleton" aria-label="Loading rate" /> : rateMap.has(karat) ? formatCurrency(rateMap.get(karat)!) : "Unavailable"}</strong><small>{rateLoading ? <i className="rate-text-skeleton" aria-hidden="true" /> : rates.length ? "Published by admin • Final value after testing" : "Please call the branch for today’s rate"}</small></article>)}
        </div>
      </section>

      <section className="section calculator-wrap reveal" id="calculator">
        <div className="calculator-copy"><p className="eyebrow">Contact-unlocked estimate</p><h2>Estimate your gold’s <span>indicative value securely</span></h2><p>Enter the gold details first. Your indicative rate and value remain hidden until you provide a valid name and mobile number. A physical test is still required for the final offer.</p><ul><li><Icon name="check" />Estimate details saved in a separate admin queue</li><li><Icon name="check" />Gross weight minus stones/non-gold weight</li><li><Icon name="check" />Rate and value shown only after contact unlock</li></ul><div className="calculator-visual"><img src="/images/calculator-flatlay.webp" width={1000} height={750} loading="lazy" decoding="async" alt="Gold jewellery, precision scale and valuation tools arranged for an estimate" /><span><Icon name="calculator" /><strong>Transparent online estimate</strong><small>Name and mobile number unlock the value</small></span></div></div>
        <div className="glass-card calculator-card">
          <div className="calculator-fields calculator-fields-expanded">
            <label>Gross jewellery weight (grams)<input type="number" min="0.1" max="100000" step="0.1" value={weight} onChange={(e) => { setWeight(e.target.value); lockEstimate(); }} onBlur={() => trackClientEvent("calculator_used")} /></label>
            <label>Estimated stones / non-gold weight<input type="number" min="0" max={grossWeight || 0} step="0.1" value={stoneWeight} onChange={(e) => { setStoneWeight(e.target.value); lockEstimate(); }} /></label>
            <label>Expected purity<select value={purity} onChange={(e) => { setPurity(e.target.value); lockEstimate(); }}>{RATE_ORDER.map((karat) => <option key={karat}>{karat}</option>)}</select></label>
            <div className="net-weight-note"><small>Estimated net gold weight</small><strong>{netWeight.toFixed(1)} g</strong></div>
            <div className={estimateResult ? "estimate-output unlocked" : "estimate-output locked"} aria-live="polite">
              <small>{estimateResult ? "Unlocked indicative value" : "Indicative value locked"}</small>
              <strong>{estimateResult ? formatCurrency(estimateResult.estimatedValue) : "₹ ••••••"}</strong>
              <span>{estimateResult ? `${estimateResult.netWeight.toFixed(1)} g × ${formatCurrency(estimateResult.pricePerGram)} per gram` : "Enter your name and mobile number below to unlock the rate and value."}</span>
              {estimateResult && <em>Estimate ID: {estimateResult.enquiryId.slice(0, 8).toUpperCase()}</em>}
            </div>
          </div>
          {!estimateGateOpen ? <div className="estimate-gate estimate-gate-preview">
            <div className="estimate-gate-heading"><span className="gate-icon"><Icon name="lock" /></span><span><strong>Your value is ready to unlock</strong><small>Continue, then enter a valid name and mobile number. No rate or price is displayed before that step.</small></span></div>
            {estimateError && <p className="form-error" role="alert">{estimateError}</p>}
            <button type="button" className="button button-gold full-width" onClick={openEstimateGate} disabled={rateLoading || netWeight <= 0}>{rateLoading ? "Loading current rates…" : "Continue to Unlock Rate & Value"}<Icon name="arrow" /></button>
          </div> : <>
            <form className="estimate-gate optional-followup" onSubmit={submitEstimate}>
            <div className="estimate-gate-heading"><span className="gate-icon"><Icon name="phone" /></span><span><strong>Unlock your indicative estimate</strong><small>Your details are saved in the separate Estimates queue so the team can follow up if needed.</small></span></div>
            <div className="estimate-gate-grid estimate-gate-grid-extended">
              <label>Full name<input value={estimateName} onChange={(event) => { setEstimateName(event.target.value); lockEstimate(); }} name="name" autoComplete="name" required placeholder="Enter your full name" /></label>
              <label>Mobile number<input value={estimatePhone} onChange={(event) => { setEstimatePhone(event.target.value); lockEstimate(); }} name="phone" inputMode="numeric" autoComplete="tel" minLength={10} maxLength={13} pattern="(?:\+?91)?[6-9][0-9]{9}" required placeholder="10-digit mobile number" /></label>
              <label>Locality<input value={serviceLocality} onChange={(event) => { setServiceLocality(event.target.value); lockEstimate(); }} name="locality" required placeholder="Example: Rajajinagar" /></label>
              <label>Gold status<select value={goldStatus} onChange={(event) => { setGoldStatus(event.target.value); lockEstimate(); }}><option value="unpledged">Not pledged</option><option value="pledged">Pledged with bank/NBFC</option></select></label>
            </div>
            <input name="company" className="honeypot" tabIndex={-1} autoComplete="off" />
            <label className="consent-row"><input type="checkbox" checked={estimateConsent} onChange={(event) => { setEstimateConsent(event.target.checked); lockEstimate(); }} required /><span>I agree to be contacted about this estimate and valuation request.</span></label>
            {estimateError && <p className="form-error" role="alert">{estimateError}</p>}
            {estimateResult !== null && <p className="estimate-success"><Icon name="check" /> Estimate unlocked and saved in the separate Estimates queue.</p>}
            <button className="button button-gold full-width" disabled={estimateLoading || rateLoading || !rates.length || netWeight <= 0}>{(estimateLoading || rateLoading) && <LoadingSpinner />}{estimateLoading ? "Unlocking estimate…" : rateLoading ? "Loading current rates…" : estimateResult ? "Recalculate & Unlock" : "Unlock My Estimate"}{!estimateLoading && !rateLoading && <Icon name="arrow" />}</button>
            <small className="estimate-disclaimer">The displayed estimate remains indicative until physical testing confirms purity and net gold weight.</small>
            </form>
          </>}
        </div>
      </section>

      <section className="section valuation-proof reveal" aria-labelledby="valuation-proof-title">
        <div><p className="eyebrow">Written valuation standard</p><h2 id="valuation-proof-title">Compare the offer <span>line by line</span></h2><p>A proper valuation should show the same four numbers every time. Avoid comparing only a headline gold rate.</p><Link href="/services/compare-gold-offers" className="text-link">Learn how to compare offers <Icon name="arrow" /></Link></div>
        <div className="valuation-sheet">
          <div><span>01</span><small>Gross weight</small><strong>{grossWeight.toFixed(1)} g</strong></div>
          <div><span>02</span><small>Less stones / non-gold</small><strong>{excludedWeight.toFixed(1)} g</strong></div>
          <div><span>03</span><small>Selected purity & rate</small><strong>{estimateResult ? `${purity} • ${formatCurrency(estimateResult.pricePerGram)}/g` : `${purity} • Locked`}</strong></div>
          <div className="valuation-total"><span>04</span><small>Indicative net value</small><strong>{estimateResult ? formatCurrency(estimateResult.estimatedValue) : "Unlock above"}</strong></div>
        </div>
      </section>

      <AppointmentSection setToast={setToast} />

      <section className="section reveal" id="branches">
        <div className="section-heading center"><p className="eyebrow">One location, clearly labelled service areas</p><h2>Visit {PRIMARY_BRANCH} or request <span>doorstep service</span></h2><p>{SITE_NAME} does not claim fake branches. Locality pages outside {PRIMARY_BRANCH} are explicitly marked as doorstep service areas subject to confirmation.</p></div>
        <article className="branch-card glass-card">
          <div className="branch-map"><span className="map-pulse"><Icon name="pin" /></span><div className="map-grid" /></div>
          <div className="branch-details"><span className="status-dot">Physical location</span><h3>{PRIMARY_BRANCH}</h3><p>{PRIMARY_ADDRESS}</p><div className="branch-meta"><span>Business hours</span><strong>{BUSINESS_HOURS}</strong></div><div className="branch-actions"><a className="button button-gold" href={`tel:${PRIMARY_PHONE}`}><Icon name="phone" /> Call Branch</a><a className="button button-glass" target="_blank" rel="noreferrer" href={GOOGLE_MAPS_URL}><Icon name="pin" /> Directions</a></div></div>
        </article>
        <div className="area-card-grid">{AREAS.filter((area) => !area.isBranch).map((area) => <Link href={`/areas/${area.slug}`} className="area-card" key={area.slug}><span>Doorstep service area</span><h3>{area.area}</h3><p>{area.availability}</p><b>Check locality details →</b></Link>)}</div>
        <div className="center-action"><Link href="/areas" className="button button-outline">View All Service Areas</Link></div>
      </section>

      <section className="section content-grid reveal">
        <div><p className="eyebrow">Knowledge builds confidence</p><h2>Gold education, <span>without the noise</span></h2><p>Helpful guides explain purity, documentation and evaluation so customers arrive prepared.</p><Link href="/blog" className="text-link">Explore all guides <Icon name="arrow" /></Link></div>
        <div className="article-stack"><Link href="/blog/gold-purity-testing-methods" className="article-card"><span>Gold Education</span><h3>How Gold Purity Testing Works</h3><p>Understand karat, purity percentage and the transparent evaluation steps.</p></Link><Link href="/blog/complete-guide-gold-karats" className="article-card"><span>Gold Basics</span><h3>18K vs 22K vs 24K Gold</h3><p>A simple guide to common karats and estimated value.</p></Link></div>
      </section>

      <section className="section faq-section reveal"><div className="section-heading"><p className="eyebrow">Common questions</p><h2>Before you <span>decide</span></h2></div><div className="faq-list">{[
        ["Is the online value the final offer?", "No. The calculator is indicative. Final value follows physical purity testing, net gold weight and clearly explained deductions."],
        ["Do I need to share my phone number to see the estimate?", "Yes. Enter the gold details first, then provide your name and mobile number to unlock the indicative rate and value. The final value still requires physical verification."],
        ["Is doorstep service available everywhere?", "It is available only in confirmed service areas and depends on locality, timing and staff availability. Pages outside Andhralli Mani Road do not represent physical branches."],
        ["Can I decline after the evaluation?", "Yes. The evaluation is no-obligation. Review the written calculation and decide only when satisfied."],
        ["How are rates updated?", "Published 18K, 22K and 24K buying rates can be refreshed from the configured market provider and reviewed by authorised administrators. Every update keeps a timestamp."],
        ["Can I reschedule an appointment?", `Yes. Call ${PRIMARY_PHONE_DISPLAY} and share your appointment details.`],
      ].map(([q,a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></section>

      <ContactSection setToast={setToast} />

      <section className="final-cta"><div><p className="eyebrow">Review before you sell</p><h2>See every number, then make the decision.</h2><p>Enter your gold details, unlock the indicative estimate and book a branch or doorstep evaluation.</p></div><div><a href="#calculator" className="button button-gold">Calculate Gold Value</a><a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="button button-glass">WhatsApp Us</a></div></section>

      <footer className="site-footer"><div className="footer-grid"><div><Link href="/" className="brand"><BrandIdentity /></Link><p>Bangalore gold evaluations that show weight, purity, applied rate and deductions before the customer decides.</p>{SOCIAL_LINKS.length > 0 && <div className="social-links" aria-label="Social media">{SOCIAL_LINKS.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}</div>}</div><div><h3>Explore</h3><Link href="/services">Services</Link><Link href="/areas">Service Areas</Link><a href="#rates">Gold Rates</a><a href="#calculator">Calculator</a><Link href="/blog">Gold Guides</Link></div><div><h3>Primary Contact</h3><a href={`tel:${PRIMARY_PHONE}`}>{PRIMARY_PHONE_DISPLAY}</a><a href={WHATSAPP_URL} target="_blank" rel="noreferrer">WhatsApp valuation</a><a href={`mailto:${COMPANY_EMAIL}`}>{COMPANY_EMAIL}</a><a href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer">{PRIMARY_BRANCH}, Bangalore</a></div><div><h3>Legal & Access</h3><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms & Disclaimer</Link><Link href="/login">Login</Link><button onClick={installApp}>Install PWA</button></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</span><span>Rates are indicative. Final value follows physical testing.</span><p>
    Designed & Developed by{" "}
    <a
      href="https://www.linkedin.com/in/sai-kumar-kundla"
      target="_blank"
      rel="noopener noreferrer"
    >
      SmartDEX
    </a>
  </p></div></footer>

      <div className="mobile-cta"><a href={`tel:${PRIMARY_PHONE}`}><Icon name="phone" /> Call</a><a href={WHATSAPP_URL} target="_blank" rel="noreferrer">WhatsApp</a><a href="#rates"><Icon name="chart" /> Rates</a></div>
      {toast && <div className="toast" role="status"><Icon name="check" /><span>{toast}</span></div>}
    </main>
      </>
  );
}

function AppointmentSection({ setToast }: { setToast: (message: string) => void }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = formRef.current;
    if (!formElement) return;
    setLoading(true);
    setError("");
    trackClientEvent("form_started");
    const form = new FormData(formElement);
    try {
      const body: Record<string, FormDataEntryValue | boolean | string> = Object.fromEntries(form.entries());
      body.consent = form.get("consent") === "true";
      Object.assign(body, readAttribution());
      const response = await fetch("/api/appointments", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to book appointment.");
      if (data.ignored || !data.appointmentId) throw new Error("The appointment could not be created. Please try again.");
      formRef.current?.reset();
      trackClientEvent("appointment_requested");
      trackClientEvent("form_submitted");
      reportGoogleAdsConversion("appointmentLead", String(data.appointmentId));
      // Google Tag Manager event for lead form submission
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag('event', 'manual_event_SUBMIT_LEAD_FORM', {
          form_type: 'appointment_form',
          appointment_id: String(data.appointmentId)
        });
      }
      setToast(data.message);
    } catch (e) { trackClientEvent("form_error"); setError(e instanceof Error ? e.message : "Please try again."); } finally { setLoading(false); }
  }
  return <section className="section appointment-section reveal" id="appointment"><div className="appointment-copy"><p className="eyebrow">Branch or confirmed doorstep</p><h2>Book a preferred <span>evaluation time</span></h2><p>Choose the visit type and locality. The request enters the admin queue, where availability is checked and one staff owner is assigned for confirmation.</p><div className="appointment-benefits"><div><Icon name="calendar"/><span><strong>Choose visit type</strong><small>Branch or selected doorstep service area</small></span></div><div><Icon name="shield"/><span><strong>Verified follow-up</strong><small>Representative details before an approved visit</small></span></div></div><div className="appointment-visual"><img src="/images/appointment-consultation.webp" width={1000} height={667} loading="lazy" decoding="async" alt="Customer confirming a professional gold evaluation appointment with staff" /><span><Icon name="calendar" /> No obligation after evaluation</span></div></div><form ref={formRef} className="glass-card appointment-form" onSubmit={submit}><div className="form-grid"><label>Full name<input name="name" autoComplete="name" required /></label><label>Mobile number<input name="phone" inputMode="numeric" autoComplete="tel" minLength={10} maxLength={13} pattern="(?:\+?91)?[6-9][0-9]{9}" required /></label><label>Email (optional)<input name="email" type="email" autoComplete="email" /></label><label>Evaluation type<select name="serviceType" defaultValue="branch"><option value="branch">Visit us at {PRIMARY_BRANCH}</option><option value="doorstep">Doorstep request</option></select></label><label>Locality<input name="locality" defaultValue={PRIMARY_BRANCH} required placeholder="Example: Rajajinagar" /></label><label>Gold status<select name="goldStatus" defaultValue="unpledged"><option value="unpledged">Not pledged</option><option value="pledged">Pledged with bank/NBFC</option></select></label><label>Approximate weight (optional)<input name="approxWeight" type="number" min="0" step="0.1" placeholder="Grams" /></label><label>Date<input name="appointmentDate" type="date" required /></label><label>Time<select name="timeSlot" required defaultValue=""><option value="" disabled>Select a time</option><option>10:00 AM</option><option>12:00 PM</option><option>3:00 PM</option><option>5:00 PM</option></select></label></div><input type="hidden" name="branch" value={PRIMARY_BRANCH} /><label>Anything our team should know? <textarea name="note" rows={3} /></label><input name="company" className="honeypot" tabIndex={-1} autoComplete="off"/><label className="consent-row"><input type="checkbox" name="consent" value="true" required/><span>I agree to be contacted to confirm this appointment request.</span></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-gold full-width" disabled={loading}>{loading && <LoadingSpinner />}{loading ? "Sending request…" : "Request Evaluation"}{!loading && <Icon name="arrow"/>}</button></form></section>;
}

function ContactSection({ setToast }: { setToast: (message: string) => void }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = formRef.current;
    if (!formElement) return;
    setLoading(true);
    setError("");
    trackClientEvent("form_started");
    const form = new FormData(formElement);
    try {
      const body: Record<string, FormDataEntryValue | boolean> = Object.fromEntries(form.entries());
      body.consent = form.get("consent") === "true";
      Object.assign(body, readAttribution());
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send enquiry.");
      if (data.ignored || !data.leadId) throw new Error("The enquiry could not be created. Please try again.");
      formRef.current?.reset();
      trackClientEvent("contact_submitted");
      trackClientEvent("form_submitted");
      reportGoogleAdsConversion("enquiryLead", String(data.leadId));
      // Google Tag Manager event for lead form submission
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag('event', 'manual_event_SUBMIT_LEAD_FORM', {
          form_type: 'contact_form',
          lead_id: String(data.leadId),
          source: 'website_qualified_enquiry'
        });
      }
      setToast(data.message);
    } catch (e) {
      trackClientEvent("form_error");
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return <section className="section contact-section reveal" id="contact"><div><p className="eyebrow">Talk to the team</p><h2>Have a question before your visit?</h2><p>Share your enquiry and it will appear in the central lead dashboard for follow-up.</p><div className="contact-links"><a href={`tel:${PRIMARY_PHONE}`} className="contact-phone"><Icon name="phone"/><span><small>Call us</small><strong>{PRIMARY_PHONE_DISPLAY}</strong></span></a><a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="contact-phone"><Icon name="phone"/><span><small>WhatsApp</small><strong>Chat with us</strong></span></a><a href={`mailto:${COMPANY_EMAIL}`} className="contact-phone"><Icon name="mail"/><span><small>Email</small><strong>{COMPANY_EMAIL}</strong></span></a><a href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer" className="contact-phone"><Icon name="pin"/><span><small>Visit us</small><strong>{PRIMARY_ADDRESS}</strong></span></a></div></div><form ref={formRef} className="glass-card contact-form" onSubmit={submit}><div className="form-grid"><label>Name<input name="name" required autoComplete="name"/></label><label>Phone<input name="phone" required inputMode="numeric" autoComplete="tel" minLength={10} maxLength={13} pattern="(?:\+?91)?[6-9][0-9]{9}"/></label><label>Email (optional)<input name="email" type="email" autoComplete="email"/></label><label>Bangalore area<input name="locality" defaultValue={PRIMARY_BRANCH} required placeholder="Example: Rajajinagar"/></label><label>Gold item<select name="itemType" defaultValue="Jewellery"><option>Jewellery</option><option>Coins</option><option>Bars</option><option>Pledged gold</option><option>Not sure</option></select></label><label>Approximate weight<select name="approxWeight" defaultValue="Not sure"><option>Below 10 g</option><option>10–25 g</option><option>25–50 g</option><option>Above 50 g</option><option>Not sure</option></select></label><label className="full-span">Planning to sell<select name="sellingTimeline" defaultValue="This week"><option>Today</option><option>Within 2 days</option><option>This week</option><option>Only checking value</option></select></label></div><label>Your enquiry<textarea name="message" rows={4} required/></label><input type="hidden" name="source" value="website_qualified_enquiry" /><input name="company" className="honeypot" tabIndex={-1} autoComplete="off"/><label className="consent-row"><input type="checkbox" name="consent" value="true" required/><span>I agree to be contacted about my enquiry.</span></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-gold full-width" disabled={loading}>{loading && <LoadingSpinner />}{loading ? "Sending…" : "Send Enquiry"}{!loading && <Icon name="arrow"/>}</button></form></section>;
}

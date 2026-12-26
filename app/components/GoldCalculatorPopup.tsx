"use client";

import { useEffect, useState } from "react";

const DISMISSED_KEY = "capital-calculator-popup-dismissed";

export default function GoldCalculatorPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(DISMISSED_KEY)) return;
    const timer = window.setTimeout(() => setOpen(true), 1_000);
    return () => window.clearTimeout(timer);
  }, []); 

  if (!open) return null;

  const dismiss = () => {
    sessionStorage.setItem(DISMISSED_KEY, "true");
    setOpen(false);
  };

  const openCalculator = () => {
    dismiss();
    window.setTimeout(() => {
      document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" });
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70" role="dialog" aria-modal="true" aria-labelledby="calculator-popup-title">
      <div className="relative w-[90%] max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <button onClick={dismiss} className="absolute right-4 top-4 text-2xl font-bold text-gray-500 hover:text-black" aria-label="Close calculator prompt">✕</button>
        <h2 id="calculator-popup-title" className="mb-3 text-center text-3xl font-bold text-yellow-700">Gold Value Calculator</h2>
        <p className="mb-6 text-center text-gray-600">Enter your gold details first. A valid name and mobile number are required to unlock the indicative rate and value.</p>
        <button onClick={openCalculator} className="w-full rounded-lg bg-yellow-600 py-3 text-lg font-semibold text-white transition hover:bg-yellow-700">Open Calculator</button>
        <button onClick={dismiss} className="mt-3 w-full rounded-lg border border-gray-300 py-3 font-semibold">Continue Browsing</button>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const highlightCards = [
  {
    label: "Soft rotis in 90s",
    detail: "Stone-ground Sharbati atta with recipe cards.",
    href: "#catalog"
  },
  {
    label: "Glow oils",
    detail: "Cold-pressed mustard & sesame for everyday tadkas.",
    href: "#deals-oils"
  },
  {
    label: "Spice jars",
    detail: "Hand-roasted garam masala blends in small batches.",
    href: "#catalog"
  }
];

const stats = [
  { label: "Pin codes", value: "28" },
  { label: "Average dispatch", value: "8 hrs" },
  { label: "Repeat buyers", value: "72%" }
];

export function HeroCarousel() {
  const [activeCard, setActiveCard] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveCard((prev) => (prev + 1) % highlightCards.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="rounded-[36px] border border-[#f1d3a3] bg-white/90 p-6 shadow-[0_20px_60px_rgba(75,43,25,0.08)] lg:p-10">
      <div className="grid gap-8 lg:grid-cols-[1.3fr,0.7fr]">
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#b17c3b]">Sudha Harvest</p>
          <h1 className="font-serif text-[clamp(2.5rem,4vw,3.8rem)] leading-tight text-[#3e2310]">
            Pantry staples in warm gold, delivered with Prime-like reliability.
          </h1>
          <p className="text-sm text-[#6f4a2c]">
            Build your daily cart with simple categories, predictable dispatch, and Razorpay-powered checkout that remembers your preferred packs.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="#catalog" className="rounded-full bg-gradient-to-r from-[#ffd37c] to-[#f6a041] px-6 py-3 text-sm font-semibold text-[#4b2b19]">
              Browse catalog
            </Link>
            <Link href="#stories" className="rounded-full border border-[#f1d3a3] px-6 py-3 text-sm font-semibold text-[#6f4a2c]">
              Read trust stories
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-[#f1d3a3] bg-[#fff7ec] p-4 text-sm text-[#6f4a2c]">
                <p className="text-[11px] uppercase tracking-[0.4em] text-[#b17c3b]">{stat.label}</p>
                <p className="mt-2 text-2xl font-semibold text-[#3e2310]">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4 rounded-[28px] bg-gradient-to-br from-[#fff1d6] via-[#ffe3bb] to-[#ffd590] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#a75d1b]">Quick picks</p>
          <div className="space-y-3">
            {highlightCards.map((card, index) => (
              <button
                key={card.label}
                onClick={() => setActiveCard(index)}
                className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                  index === activeCard ? "border-[#a75d1b] bg-white" : "border-transparent bg-white/60"
                }`}
              >
                <p className="text-sm font-semibold text-[#3e2310]">{card.label}</p>
                <p className="text-xs text-[#6f4a2c]">{card.detail}</p>
              </button>
            ))}
          </div>
          <Link
            href={highlightCards[activeCard].href}
            className="inline-flex w-full items-center justify-center rounded-full border border-[#3e2310] px-6 py-3 text-sm font-semibold text-[#3e2310]"
          >
            Go to {highlightCards[activeCard].label.toLowerCase()}
          </Link>
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, MapPin, Menu, Search, ShoppingCart, UserRound } from "lucide-react";
import { useCart } from "@/context/cart-context";

const navSections = [
  { label: "Shop", href: "#catalog" },
  { label: "Deals", href: "#deals-subscribe" },
  { label: "Stories", href: "#stories" },
  { label: "Profile", href: "#auth" },
  { label: "Admin", href: "/admin" }
];

export function SiteHeader() {
  const { totalQuantity, toggleDrawer } = useCart();
  const [search, setSearch] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 backdrop-blur">
      <div className="bg-[#fff6e5]/95 text-[#4b2b19] shadow-[0_10px_40px_rgba(75,43,25,0.12)]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-3 py-3 sm:gap-4">
          <button
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#f1d3a3] sm:hidden"
            aria-label="Toggle navigation"
            onClick={() => setMobileNavOpen((prev) => !prev)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="text-xl font-semibold tracking-tight text-[#a95a1c] sm:text-2xl">
            Sudha Harvest
          </Link>
          <button className="hidden items-center gap-2 rounded-2xl border border-[#f1d3a3] px-3 py-2 text-left text-xs sm:flex">
            <MapPin className="h-4 w-4 text-[#a95a1c]" />
            <span className="leading-tight">
              <span className="text-[#6f4a2c]">Delivering to</span>
              <span className="block text-sm font-semibold text-[#4b2b19]">Prayagraj 211002</span>
            </span>
          </button>
          <form className="flex-1 rounded-3xl border border-[#f1d3a3] bg-white text-sm text-[#4b2b19] shadow-sm">
            <label className="flex items-center gap-2 px-4 py-2">
              <span className="hidden items-center text-xs uppercase tracking-[0.4em] text-[#a87b4c] sm:flex">
                All
                <ChevronDown className="ml-1 h-3 w-3" />
              </span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search staples, combos, stories"
                className="flex-1 bg-transparent text-sm text-[#4b2b19] placeholder:text-[#a87b4c] focus:outline-none"
              />
              <button type="button" aria-label="Search" className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffd37c] to-[#f6a041] text-[#4b2b19]">
                <Search className="h-4 w-4" />
              </button>
            </label>
          </form>
          <div className="hidden flex-col text-xs leading-tight text-[#6f4a2c] sm:flex">
            <span>Hello, Anita</span>
            <button className="text-sm font-semibold text-[#4b2b19]">Account</button>
          </div>
          <button
            onClick={() => toggleDrawer(true)}
            className="relative flex items-center gap-2 rounded-2xl border border-[#f1d3a3] px-3 py-2 text-sm font-semibold text-[#4b2b19]"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden sm:inline">Cart</span>
            {totalQuantity > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-[#ffd37c] to-[#f6a041] text-xs font-bold text-[#4b2b19]">
                {totalQuantity}
              </span>
            )}
          </button>
        </div>
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-3 pb-3">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.4em] text-[#a87b4c]">
            <UserRound className="h-4 w-4" /> Support 9 AM – 9 PM
          </div>
          <div className="ml-auto hidden items-center gap-2 sm:flex">
            {navSections.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-full border border-[#f1d3a3] px-3 py-1 text-xs font-semibold text-[#6f4a2c] transition hover:bg-[#fbe8c5]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      {mobileNavOpen && (
        <div className="bg-[#fff0d9] text-sm text-[#4b2b19] sm:hidden">
          <nav className="mx-auto flex max-w-6xl flex-wrap gap-3 px-3 py-3">
            {navSections.map((item) => (
              <Link key={`mobile-${item.label}`} href={item.href} className="w-full rounded-2xl border border-[#f1d3a3] px-3 py-2 text-left">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

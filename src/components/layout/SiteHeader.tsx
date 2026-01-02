"use client";

import Link from "next/link";
import { Menu, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/cart-context";
import clsx from "clsx";

const navItems = [
  { label: "Products", href: "#catalog" },
  { label: "Nutrition", href: "#nutrition" },
  { label: "Process", href: "#process" },
  { label: "Stories", href: "#stories" },
  { label: "Admin", href: "/admin" }
];

export function SiteHeader() {
  const { totalQuantity, toggleDrawer } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#f3c76a] bg-[#fff9ef]/95 shadow-sm backdrop-blur">
      <div className="hidden border-b border-[#f4d287] bg-[#ffefcf] px-4 py-2 text-xs font-semibold text-[#8d4f15] sm:flex sm:items-center sm:justify-between">
        <span>Trusted chakki-fresh staples since 1984 • Prayagraj</span>
        <span>Customer care: +91-93055-12345</span>
      </div>
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <button
            className="sm:hidden"
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            <Menu className="h-6 w-6 text-[#8a3600]" />
          </button>
          <Link href="/" className="font-serif text-xl font-bold tracking-wide text-[#8a3600]">
            Maa Vindhyavasini
          </Link>
        </div>
        <nav
          className={clsx(
            "sm:flex sm:flex-1 sm:items-center sm:justify-center sm:gap-6 sm:text-sm sm:font-semibold sm:text-[#8a3600]",
            isMenuOpen
              ? "absolute left-0 top-full z-30 flex w-full flex-col gap-3 rounded-b-3xl border-t border-[#f4d287] bg-[#fff9ef] px-4 py-4 text-[#8a3600] shadow-lg sm:static sm:flex-row sm:border-none sm:bg-transparent sm:px-0 sm:py-0 sm:shadow-none"
              : "hidden sm:flex",
          )}
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-full px-3 py-1 text-center hover:text-[#c2661f]"
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="#catalog"
            className="hidden rounded-full border border-[#8a3600] px-4 py-2 text-sm font-semibold text-[#8a3600] transition hover:bg-[#8a3600] hover:text-white sm:inline-flex"
          >
            Shop Staples
          </Link>
          <button
            onClick={() => toggleDrawer(true)}
            className="relative flex items-center gap-2 rounded-full bg-[#8a3600] px-4 py-2 text-sm font-semibold text-white shadow-md"
          >
            <ShoppingCart className="h-4 w-4" />
            Cart
            {totalQuantity > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ff7336] text-xs font-bold text-white">
                {totalQuantity}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

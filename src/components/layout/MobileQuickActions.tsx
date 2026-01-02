"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { BookOpen, Leaf, ShoppingBag, UserRound, ShoppingCart } from "lucide-react";

const quickLinks = [
  { label: "Shop", href: "#catalog", icon: ShoppingBag },
  { label: "Stories", href: "#stories", icon: BookOpen },
  { label: "Nutrition", href: "#nutrition", icon: Leaf },
  { label: "Profile", href: "#auth", icon: UserRound },
];

export function MobileQuickActions() {
  const { totalQuantity, toggleDrawer } = useCart();
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#f3c76a] bg-[#fff9ef]/95 backdrop-blur-sm sm:hidden">
      <div className="mx-auto flex max-w-md items-center justify-between px-3 py-2 text-[11px] font-semibold text-[#8a3600]">
        {quickLinks.map(({ label, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="flex flex-1 flex-col items-center gap-0.5 rounded-2xl px-2 py-1 transition hover:text-[#c2661f]"
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
        <button
          type="button"
          onClick={() => toggleDrawer(true)}
          className="relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl px-2 py-1 text-[#fff9ef]"
          aria-label="Open cart"
        >
          <span className="absolute inset-0 -z-10 rounded-2xl bg-[#8a3600]" />
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          <span>Cart</span>
          {totalQuantity > 0 && (
            <span className="absolute -right-1 top-0 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ff7336] text-[10px] font-bold text-white">
              {totalQuantity}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
}

import Link from "next/link";
import { CakeSlice, Droplet, Leaf, ShoppingBag, Star, Timer } from "lucide-react";

const categories = [
  { label: "Atta & flours", description: "Daily rotis, paratha mixes, and ready knead kits.", href: "#catalog", icon: CakeSlice },
  { label: "Cold-pressed oils", description: "Mustard, sesame, and filter coffee drizzles.", href: "#catalog", icon: Droplet },
  { label: "Spice essentials", description: "Garam masala, panch phoron, Sunday curry packs.", href: "#catalog", icon: Leaf },
  { label: "Combo shelves", description: "Family packs, gifting trays, and sampler stacks.", href: "#catalog", icon: ShoppingBag },
  { label: "Fast dispatch", description: "Items guaranteed to leave the mill in 6 hrs.", href: "#deals-subscribe", icon: Timer },
  { label: "Top rated", description: "Crowd favorites with 4.5★ and above.", href: "#stories", icon: Star }
];

export function CategoryTiles() {
  return (
    <section id="categories" className="rounded-[28px] border border-[#f1d3a3] bg-white/90 p-5 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#b17c3b]">Quick categories</p>
          <h2 className="font-serif text-2xl text-[#3e2310]">Jump into the shelf you need today</h2>
        </div>
        <Link href="#catalog" className="text-sm font-semibold text-[#a95a1c]">
          View catalog →
        </Link>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(({ label, href, icon: Icon, description }) => (
          <Link
            key={label}
            href={href}
            className="flex flex-col gap-2 rounded-2xl border border-[#f1d3a3] bg-[#fff9ef] px-4 py-3 text-sm text-[#4b2b19] transition hover:-translate-y-0.5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#a95a1c]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-base font-semibold">{label}</span>
            <p className="text-xs text-[#6f4a2c]">{description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

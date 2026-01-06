"use client";

import { useCart } from "@/context/cart-context";
import { getCatalog } from "@/lib/services/storefrontService";
import { Product, ProductVariant } from "@/lib/types";
import { Activity, Compass, SlidersHorizontal, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const catalog = getCatalog();
const categories = ["all", ...new Set(catalog.map((product) => product.category))] as const;
const badgeFilters = Array.from(new Set(catalog.flatMap((product) => product.badges)));

const priceBounds = catalog.reduce(
  (bounds, product) => {
    const lowest = Math.min(...product.variants.map((variant) => variant.price));
    return {
      min: Math.min(bounds.min, lowest),
      max: Math.max(bounds.max, lowest)
    };
  },
  { min: Number.MAX_SAFE_INTEGER, max: 0 }
);

type CategoryFilter = (typeof categories)[number]; 
type SortMode = "curated" | "price-asc" | "price-desc";

const stockPills: Record<ProductVariant["stockStatus"], string> = {
  "in-stock": "bg-[#dfffea] text-[#16623d]",
  low: "bg-[#fff2d4] text-[#7a4700]",
  out: "bg-[#ffe0e0] text-[#991b1b]"
};

const getLowestVariantPrice = (product: Product) => Math.min(...product.variants.map((variant) => variant.price));

export function ProductGrid() {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [priceCap, setPriceCap] = useState(priceBounds.max);
  const [badgeFocus, setBadgeFocus] = useState<string | null>(null);
  const [instantDispatch, setInstantDispatch] = useState(false);
  const [sort, setSort] = useState<SortMode>("curated");
  const [showFilters, setShowFilters] = useState(false);
  const [showFilterPanelPref, setShowFilterPanelPref] = useState<boolean | null>(null);

  const filteredProducts = useMemo(() => {
    let list = catalog;
    if (category !== "all") {
      list = list.filter((product) => product.category === category);
    }
    list = list.filter((product) => getLowestVariantPrice(product) <= priceCap + 0.001);
    if (badgeFocus) {
      list = list.filter((product) => product.badges.includes(badgeFocus));
    }
    if (instantDispatch) {
      list = list.filter((product) => product.variants.some((variant) => variant.stockStatus === "in-stock"));
    }

    const sorted = [...list];
    if (sort === "price-asc") {
      sorted.sort((a, b) => getLowestVariantPrice(a) - getLowestVariantPrice(b));
    } else if (sort === "price-desc") {
      sorted.sort((a, b) => getLowestVariantPrice(b) - getLowestVariantPrice(a));
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
    }
    return sorted;
  }, [category, priceCap, badgeFocus, instantDispatch, sort]);

  const activeFilters = [
    category !== "all" ? `Category: ${category}` : null,
    badgeFocus ? `Badge: ${badgeFocus}` : null,
    priceCap < priceBounds.max ? `≤ ₹${priceCap}` : null,
    instantDispatch ? "Fast dispatch" : null
  ].filter(Boolean) as string[];

  const clearFilters = () => {
    setCategory("all");
    setBadgeFocus(null);
    setPriceCap(priceBounds.max);
    setInstantDispatch(false);
    setSort("curated");
  };

  useEffect(() => {
    let mounted = true;
    const loadPref = async () => {
      try {
        const res = await fetch("/api/filters");
        if (!res.ok) return;
        const payload = await res.json();
        if (!mounted) return;
        setShowFilterPanelPref(Boolean(payload?.settings?.showFilterPanel));
      } catch (err) {
        // ignore
      }
    };
    void loadPref();
    return () => {
      mounted = false;
    };
  }, []);

  const persistPref = async (value: boolean) => {
    setShowFilterPanelPref(value);
    try {
      await fetch("/api/filters", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ showFilterPanel: value }) });
    } catch (err) {
      // ignore failure for dev mock
    }
  };

  return (
    <section id="catalog" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#b65722]">All Sudha staples</p>
          <h2 className="font-serif text-3xl text-[#0f0b07]">Product explorer • Works like Amazon, feels custom</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#4b2b19]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Live filters sync with Supabase admin for merchandising suggestions.</span>
        </div>
      </div>
      <div className="mt-4">
        <div className="flex items-center gap-3">
          <label className="text-xs">Filters panel</label>
          <button
            title="Toggle filters panel visibility"
            onClick={() => {
              const next = !(showFilterPanelPref ?? true);
              void persistPref(next);
              try {
                if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
                  setShowFilters(true);
                }
              } catch (e) {
                // ignore
              }
            }}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${showFilterPanelPref === false ? "bg-[#f7d9b0] text-[#5f4127]" : "bg-[#8a3600] text-white"}`}
          >
            {showFilterPanelPref === false ? "Hidden" : "Visible"}
          </button>
        </div>
      </div>
      {showFilters ? (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowFilters(false)}
            aria-hidden
          />

          <div className="relative w-full rounded-t-2xl bg-white/95 p-5 shadow-top">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.5em] text-[#b65722]">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filters
              </div>
              <button onClick={() => setShowFilters(false)} className="text-sm font-semibold text-[#4b2b19]">Close</button>
            </div>

            <div className="mt-5 space-y-6 text-sm text-[#4b2b19]">
              <div>
                <p className="text-[11px] uppercase tracking-[0.4em] text-[#b65722]">Category lanes</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {categories.map((option) => (
                    <button
                      key={option}
                      onClick={() => setCategory(option)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] ${
                        category === option ? "bg-[#0f0b07] text-[#ffecd0]" : "bg-[#fdf2da] text-[#b65722]"
                      }`}
                    >
                      {option === "all" ? "All" : option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-[#b65722]">
                  <span>Price ceiling</span>
                  <span>₹{priceCap}</span>
                </div>
                <input
                  type="range"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  value={priceCap}
                  onChange={(event) => setPriceCap(Number(event.target.value))}
                  className="mt-3 w-full accent-[#b65722]"
                />
                <p className="mt-1 text-xs text-[#907264]">Slide to include only variants beneath this price.</p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.3em] text-[#b65722]">Badge focus</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {badgeFilters.map((badge) => (
                    <button
                      key={badge}
                      onClick={() => setBadgeFocus(badgeFocus === badge ? null : badge)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] ${
                        badgeFocus === badge ? "bg-[#0f0b07] text-[#ffecd0]" : "bg-[#fdf2da] text-[#b65722]"
                      }`}
                    >
                      {badge}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between rounded-2xl border border-[#f1e4d2] bg-white/70 px-3 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#4b2b19]">
                  <span>Fast dispatch</span>
                  <button
                    type="button"
                    aria-pressed={instantDispatch}
                    onClick={() => setInstantDispatch((state) => !state)}
                    className={`h-6 w-11 rounded-full border border-[#b65722] p-0.5 ${instantDispatch ? "bg-[#b65722]" : "bg-transparent"}`}
                  >
                    <span className={`block h-4 w-4 rounded-full bg-white transition ${instantDispatch ? "translate-x-5" : "translate-x-0"}`} />
                  </button>
                </label>
                <p className="mt-1 text-xs text-[#907264]">Only show variants we can ship same-day.</p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.3em] text-[#b65722]">Sort ritual</p>
                <div className="mt-3 grid gap-2">
                  {[
                    { label: "Curated", value: "curated" },
                    { label: "Price ↑", value: "price-asc" },
                    { label: "Price ↓", value: "price-desc" }
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setSort(option.value as SortMode)}
                      className={`flex items-center justify-between rounded-2xl border px-3 py-2 text-xs font-semibold ${
                        sort === option.value ? "border-[#0f0b07] bg-[#0f0b07] text-[#ffecd0]" : "border-[#f1e4d2] bg-[#fffaf3] text-[#4b2b19]"
                      }`}
                    >
                      <span>{option.label}</span>
                      {option.value === "curated" && <Compass className="h-4 w-4" />}
                      {option.value === "price-asc" && <Activity className="h-4 w-4" />}
                      {option.value === "price-desc" && <Activity className="h-4 w-4 rotate-180" />}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={() => { clearFilters(); setShowFilters(false); }} className="w-full rounded-full border border-[#0f0b07] px-4 py-2 text-xs font-semibold text-[#0f0b07]">
                Reset filters
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[280px,1fr]">
        <div className="flex items-center justify-between">
          {showFilterPanelPref === false ? null : (
            <div className="hidden lg:block">
              <aside className="rounded-[34px] border border-[#f1e4d2] bg-white/90 p-5 shadow-[0_25px_70px_rgba(15,11,7,0.08)]">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.5em] text-[#b65722]">
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filters
                </div>

                <div className="mt-5 space-y-6 text-sm text-[#4b2b19]">{/** Reuse same filter UI */}
                <div>
                  <p className="text-[11px] uppercase tracking-[0.4em] text-[#b65722]">Category lanes</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {categories.map((option) => (
                      <button
                        key={option}
                        onClick={() => setCategory(option)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] ${
                          category === option ? "bg-[#0f0b07] text-[#ffecd0]" : "bg-[#fdf2da] text-[#b65722]"
                        }`}
                      >
                        {option === "all" ? "All" : option}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-[#b65722]">
                    <span>Price ceiling</span>
                    <span>₹{priceCap}</span>
                  </div>
                  <input
                    type="range"
                    min={priceBounds.min}
                    max={priceBounds.max}
                    value={priceCap}
                    onChange={(event) => setPriceCap(Number(event.target.value))}
                    className="mt-3 w-full accent-[#b65722]"
                  />
                  <p className="mt-1 text-xs text-[#907264]">Slide to include only variants beneath this price.</p>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.3em] text-[#b65722]">Badge focus</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {badgeFilters.map((badge) => (
                      <button
                        key={badge}
                        onClick={() => setBadgeFocus(badgeFocus === badge ? null : badge)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] ${
                          badgeFocus === badge ? "bg-[#0f0b07] text-[#ffecd0]" : "bg-[#fdf2da] text-[#b65722]"
                        }`}
                      >
                        {badge}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center justify-between rounded-2xl border border-[#f1e4d2] bg-white/70 px-3 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#4b2b19]">
                    <span>Fast dispatch</span>
                    <button
                      type="button"
                      aria-pressed={instantDispatch}
                      onClick={() => setInstantDispatch((state) => !state)}
                      className={`h-6 w-11 rounded-full border border-[#b65722] p-0.5 ${instantDispatch ? "bg-[#b65722]" : "bg-transparent"}`}
                    >
                      <span className={`block h-4 w-4 rounded-full bg-white transition ${instantDispatch ? "translate-x-5" : "translate-x-0"}`} />
                    </button>
                  </label>
                  <p className="mt-1 text-xs text-[#907264]">Only show variants we can ship same-day.</p>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.3em] text-[#b65722]">Sort ritual</p>
                  <div className="mt-3 grid gap-2">
                    {[
                      { label: "Curated", value: "curated" },
                      { label: "Price ↑", value: "price-asc" },
                      { label: "Price ↓", value: "price-desc" }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setSort(option.value as SortMode)}
                        className={`flex items-center justify-between rounded-2xl border px-3 py-2 text-xs font-semibold ${
                          sort === option.value ? "border-[#0f0b07] bg-[#0f0b07] text-[#ffecd0]" : "border-[#f1e4d2] bg-[#fffaf3] text-[#4b2b19]"
                        }`}
                      >
                        <span>{option.label}</span>
                        {option.value === "curated" && <Compass className="h-4 w-4" />}
                        {option.value === "price-asc" && <Activity className="h-4 w-4" />}
                        {option.value === "price-desc" && <Activity className="h-4 w-4 rotate-180" />}
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={clearFilters} className="w-full rounded-full border border-[#0f0b07] px-4 py-2 text-xs font-semibold text-[#0f0b07]">
                  Reset filters
                </button>
              </div>
            </aside>
          </div>
          )}

          <div className="lg:hidden">
            <button
              onClick={() => setShowFilters(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#f1e4d2] bg-[#fffaf3] px-4 py-2 text-xs font-semibold text-[#4b2b19]"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 rounded-[30px] border border-[#f1e4d2] bg-white/80 px-4 py-3 text-xs text-[#4b2b19]">
            {activeFilters.length ? (
              activeFilters.map((filter) => (
                <span key={filter} className="inline-flex items-center gap-2 rounded-full bg-[#fdf2da] px-3 py-1">
                  {filter}
                </span>
              ))
            ) : (
              <span className="flex items-center gap-2"><Sparkles className="h-4 w-4" /> All filters relaxed. Showing curated order.</span>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

type ProductCardProps = {
  product: Product;
};

function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [variant, setVariant] = useState(product.variants[0]);
  const rating = useMemo(() => 4 + ((product.id.length + product.category.length) % 2 === 0 ? 0.4 : 0.1), [product]);
  const reviewCount = useMemo(() => 120 + product.name.length * 11, [product]);

  const handleAdd = () => {
    addItem({ productId: product.id, variantId: variant.id, quantity: 1 });
  };

  return (
    <article className="relative overflow-hidden rounded-[30px] border border-[#f1e4d2] bg-white/90 p-5 shadow-[0_20px_60px_rgba(15,11,7,0.08)]">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#ffbd59] via-[#d387fa] to-[#ffa8a6]" />
      {product.images && product.images.length > 0 && (
        <div className="mt-3 mb-3">
          <img src={product.images[0]} alt={product.name} className="w-full rounded-xl object-cover" />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.5em] text-[#b65722]">
        <span>{product.category}</span>
        <span className="h-1 w-1 rounded-full bg-[#b65722]/40" />
        <span>{product.heroCopy}</span>
      </div>
      <h3 className="mt-3 font-serif text-[1.55rem] text-[#0f0b07]">{product.name}</h3>
      <p className="text-sm text-[#4b2b19]">{product.shortDescription}</p>
      <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-[#4b2b19]">
        {product.badges.slice(0, 3).map((badge) => (
          <span key={badge} className="rounded-full bg-[#fdf2da] px-3 py-1 text-[#b65722]">
            {badge}
          </span>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1.1fr,0.9fr]">
        <div className="rounded-3xl bg-gradient-to-br from-[#fff5e7] via-[#ffe7d6] to-[#ffd1ef] p-4 text-xs text-[#4b2b19]">
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#b65722]">Ritual snapshot</p>
          <p className="mt-2 text-sm font-semibold text-[#0f0b07]">{product.heroCopy}</p>
          <p className="mt-1 text-xs">Storage: {product.storageTips}</p>
          <div className="mt-3 flex items-center gap-2 text-sm text-[#b65722]">
            <Star className="h-4 w-4 fill-[#ffbd59] text-[#ffbd59]" />
            <span>{rating.toFixed(1)}</span>
            <span className="text-xs text-[#907264]">({reviewCount}+ notes)</span>
          </div>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#b65722]">Pack selector</p>
          <div className="mt-2 space-y-2">
            {product.variants.map((option) => (
              <button
                key={option.id}
                onClick={() => setVariant(option)}
                className={`w-full rounded-2xl border px-3 py-2 text-left text-sm ${
                  variant.id === option.id ? "border-[#0f0b07] bg-[#0f0b07] text-[#ffecd0]" : "border-[#f1e4d2] bg-[#fffaf3] text-[#4b2b19]"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{option.label}</span>
                  <span>₹{option.price}</span>
                </div>
                <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${stockPills[option.stockStatus]}`}>
                  {option.stockStatus === "in-stock" ? "Ready" : option.stockStatus === "low" ? "Low" : "Waitlist"}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#f1e4d2] pt-4 text-sm text-[#4b2b19]">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#b65722]">Current pack</p>
          <p className="text-2xl font-semibold text-[#0f0b07]">₹{variant.price}</p>
          <p className="text-xs text-[#907264]">Dispatch in under 12 hrs.</p>
        </div>
        <div className="flex flex-col gap-2">
          <button
            onClick={handleAdd}
            disabled={variant.stockStatus === "out"}
            className="rounded-full bg-[#0f0b07] px-5 py-2 text-sm font-semibold text-[#ffecd0] disabled:cursor-not-allowed disabled:bg-[#3f352d]"
          >
            Add to ritual bag
          </button>
          <button
            onClick={handleAdd}
            disabled={variant.stockStatus === "out"}
            className="rounded-full border border-[#0f0b07] px-5 py-2 text-sm font-semibold text-[#0f0b07] disabled:cursor-not-allowed disabled:border-[#3f352d] disabled:text-[#3f352d]"
          >
            Quick checkout
          </button>
          <Link
            href={`/products/${product.id}`}
            className="text-center text-xs font-semibold text-[#b65722] underline-offset-4 hover:underline"
          >
            View full product page
          </Link>
        </div>
      </div>
    </article>
  );
}

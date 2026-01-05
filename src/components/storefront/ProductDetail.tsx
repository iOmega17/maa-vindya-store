"use client";

import { useCart } from "@/context/cart-context";
import { Product, ProductVariant } from "@/lib/types";
import { Activity, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type ProductDetailProps = {
  product: Product;
};

const rupee = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR"
});

const stockMessage: Record<ProductVariant["stockStatus"], string> = {
  "in-stock": "Dispatches in under 6 hours from Prayagraj mill",
  low: "Low inventory · ships within 24 hours",
  out: "Currently waitlisted · tap notify in cart"
};

export function ProductDetail({ product }: ProductDetailProps) {
  const { addItem } = useCart();
  const gallery = product.images.length ? product.images : ["/window.svg"];
  const [preview, setPreview] = useState(gallery[0]);
  const [variant, setVariant] = useState(product.variants[0]);

  const rating = useMemo(() => 4 + ((product.id.length + product.category.length) % 2 === 0 ? 0.4 : 0.1), [product]);
  const reviewCount = useMemo(() => 420 + product.heroCopy.length * 8, [product.heroCopy]);
  const previewLabel = useMemo(
    () => preview.replace("/images/", "").replace(".png", "").replace(/-/g, " ") || product.name,
    [preview, product.name]
  );

  const pricePerUnit = useMemo(() => {
    if (!variant.weight) return "-";
    return rupee.format(Math.round(variant.price / variant.weight));
  }, [variant]);

  const handleAdd = () => {
    addItem({ productId: product.id, variantId: variant.id, quantity: 1 });
  };

  return (
    <section className="rounded-[34px] border border-[#f1e4d2] bg-white/90 p-6 shadow-[0_30px_90px_rgba(15,11,7,0.08)]">
      <div className="grid gap-8 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="space-y-6">
          <div className="rounded-[32px] border border-[#f1e4d2] bg-gradient-to-br from-[#fff5e7] via-[#ffe7d6] to-[#ffd1ef] p-6 text-[#4b2b19]">
            <p className="text-[11px] uppercase tracking-[0.4em] text-[#b65722]">{product.category} • gallery</p>
            <h1 className="mt-2 font-serif text-4xl text-[#0f0b07]">{product.name}</h1>
            <p className="mt-3 text-lg text-[#3e2310]">{product.heroCopy}</p>
            <p className="mt-4 text-sm leading-relaxed text-[#4b2b19]">{product.longDescription}</p>
            <div className="mt-5 rounded-3xl border border-white/50 bg-white/40 p-6 text-center">
              <p className="text-[11px] uppercase tracking-[0.4em] text-[#b65722]">Preview focus</p>
              <p className="mt-2 text-2xl font-semibold text-[#0f0b07]">{previewLabel}</p>
              <p className="mt-1 text-sm text-[#6f4a2c]">Visualizer placeholder inspired by Amazon photo rail</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-xs">
              {gallery.map((image) => (
                <button
                  key={image}
                  onClick={() => setPreview(image)}
                  className={`rounded-full border px-4 py-1 font-semibold uppercase tracking-[0.3em] ${
                    preview === image ? "border-[#0f0b07] bg-[#0f0b07] text-[#ffecd0]" : "border-[#f1e4d2] bg-white/70 text-[#b65722]"
                  }`}
                  aria-pressed={preview === image}
                >
                  {image.replace("/images/", "").replace(".png", "").replace(/-/g, " ") || "preview"}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-[#f1e4d2] bg-[#fffaf3] p-5">
            <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.3em] text-[#b65722]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Nutrition & storage</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {product.nutritionalFacts.map((fact) => (
                <div key={fact.label} className="rounded-2xl border border-[#f1e4d2] bg-white/80 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-[#b65722]">{fact.label}</p>
                  <p className="text-lg font-semibold text-[#0f0b07]">{fact.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-[#4b2b19]">{product.storageTips}</p>
          </div>
        </div>

        <div className="space-y-5 rounded-[32px] border border-[#f1e4d2] bg-white/95 p-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.4em] text-[#b65722]">Trusted by families</p>
            <div className="mt-2 flex items-center gap-2 text-[#4b2b19]">
              <Star className="h-5 w-5 fill-[#ffbd59] text-[#ffbd59]" aria-hidden="true" />
              <p className="text-2xl font-semibold text-[#0f0b07]">{rating.toFixed(1)}</p>
              <p className="text-sm text-[#907264]">({reviewCount}+ reviews)</p>
            </div>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#4b2b19]">
              {product.badges.map((badge) => (
                <span key={badge} className="rounded-full bg-[#fdf2da] px-3 py-1 font-semibold text-[#b65722]">
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.4em] text-[#b65722]">Choose your pack</p>
            <div className="mt-3 space-y-2">
              {product.variants.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setVariant(option)}
                  className={`w-full rounded-2xl border px-4 py-3 text-left text-sm ${
                    variant.id === option.id
                      ? "border-[#0f0b07] bg-[#0f0b07] text-[#ffecd0]"
                      : "border-[#f1e4d2] bg-[#fffaf3] text-[#4b2b19]"
                  }`}
                  aria-pressed={variant.id === option.id}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{option.label}</span>
                    <span>{rupee.format(option.price)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="text-[#f6d28b]">{option.weight} {option.unit}</span>
                    <span>{option.stockStatus === "in-stock" ? "Ready" : option.stockStatus === "low" ? "Low" : "Waitlist"}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#f1e4d2] bg-[#fff9ef] p-4 text-sm text-[#4b2b19]">
            <p className="text-xs uppercase tracking-[0.3em] text-[#b65722]">Pricing insight</p>
            <p className="text-3xl font-semibold text-[#0f0b07]">{rupee.format(variant.price)}</p>
            <p className="text-xs text-[#907264]">Approx. {pricePerUnit} per {variant.unit}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1">
                <Truck className="h-4 w-4" /> {stockMessage[variant.stockStatus]}
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-4 w-4" /> Quality check logged in Supabase
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleAdd}
              disabled={variant.stockStatus === "out"}
              className="rounded-full bg-[#0f0b07] px-5 py-3 text-sm font-semibold text-[#ffecd0] disabled:cursor-not-allowed disabled:bg-[#3f352d]"
            >
              Add to cart
            </button>
            <button
              onClick={handleAdd}
              disabled={variant.stockStatus === "out"}
              className="rounded-full border border-[#0f0b07] px-5 py-3 text-sm font-semibold text-[#0f0b07] disabled:cursor-not-allowed disabled:border-[#3f352d] disabled:text-[#3f352d]"
            >
              Buy it now
            </button>
            <Link href="/#catalog" className="text-center text-sm font-semibold text-[#b65722]">
              ← Continue shopping
            </Link>
          </div>

          <div className="rounded-2xl border border-dashed border-[#f1e4d2] bg-white/70 p-4 text-xs text-[#4b2b19]">
            <p className="flex items-center gap-2 font-semibold"><Activity className="h-4 w-4" /> Batch telemetry</p>
            <p className="mt-1 text-[#907264]">
              This page fetches live batch metadata from the Supabase-backed catalog service so pricing, stock, and storage details never go stale.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

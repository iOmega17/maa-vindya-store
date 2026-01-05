"use client";

import { useMemo } from "react";
import { Product } from "@/lib/types";
import { useCart } from "@/context/cart-context";
import Link from "next/link";

interface DealShelfProps {
  title: string;
  subtitle?: string;
  products: Product[];
  tracker?: string;
  anchorId?: string;
}

export function DealShelf({ title, subtitle, products, tracker, anchorId }: DealShelfProps) {
  const { addItem } = useCart();
  const featuredProducts = useMemo(() => products.slice(0, 6), [products]);

  return (
    <section id={anchorId} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-[#e3e6e6] lg:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#007185]">{tracker ?? "Recommended for you"}</p>
          <h2 className="font-serif text-2xl text-[#0f1111]">{title}</h2>
          {subtitle && <p className="text-sm text-[#565959]">{subtitle}</p>}
        </div>
        <Link href="#catalog" className="text-sm font-semibold text-[#007185] hover:text-[#ff9900]">
          See more →
        </Link>
      </div>
      <div className="mt-4 flex gap-4 overflow-x-auto pb-2 text-sm hide-scrollbar">
        {featuredProducts.map((product) => {
          const primaryVariant = product.variants[0];
          return (
            <article key={`${title}-${product.id}`} className="min-w-[220px] rounded-2xl border border-[#d5d9d9] bg-white p-4 shadow-sm">
              <div className="h-28 rounded-2xl bg-gradient-to-br from-[#f8f9fb] to-[#eef2f6] text-center text-xs text-[#565959]">
                <span className="flex h-full w-full items-center justify-center px-4 text-[13px] font-semibold text-[#0f1111]">
                  {product.name}
                </span>
              </div>
              <p className="mt-3 text-xs uppercase tracking-wide text-[#007185]">{product.category}</p>
              <h3 className="text-sm font-semibold text-[#0f1111]">{product.shortDescription}</h3>
              <p className="mt-2 text-sm font-bold text-[#b12704]">₹{primaryVariant.price}</p>
              <p className="text-xs text-[#565959]">Ships tomorrow • free delivery</p>
              <button
                onClick={() => addItem({ productId: product.id, variantId: primaryVariant.id, quantity: 1 })}
                className="mt-3 w-full rounded-full bg-[#ffd814] py-2 text-xs font-semibold text-[#0f1111] shadow hover:bg-[#f7ca00]"
              >
                Add to cart
              </button>
              <button
                onClick={() => addItem({ productId: product.id, variantId: primaryVariant.id, quantity: 1 })}
                className="mt-2 w-full rounded-full border border-[#fcd200] py-2 text-xs font-semibold text-[#0f1111] hover:bg-[#fff8c6]"
              >
                Buy now
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

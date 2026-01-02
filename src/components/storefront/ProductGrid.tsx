"use client";

import { getCatalog } from "@/lib/services/storefrontService";
import { Product, ProductVariant } from "@/lib/types";
import { useCart } from "@/context/cart-context";
import { useState } from "react";

const catalog = getCatalog();

const stockPills: Record<ProductVariant["stockStatus"], string> = {
  "in-stock": "bg-[#e0f7cf] text-[#1d7311]",
  low: "bg-[#fff3cd] text-[#b45f06]",
  out: "bg-[#ffd5d5] text-[#a8071a]",
};

export function ProductGrid() {
  return (
    <section id="catalog" className="mt-16 space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Staple selection</p>
          <h2 className="font-serif text-3xl text-[#2d1608]">Pick your format & variant</h2>
        </div>
        <p className="text-sm text-[#5f4127]">Pricing updates instantly as you toggle packs or litres.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {catalog.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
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

  const handleAdd = () => {
    addItem({ productId: product.id, variantId: variant.id, quantity: 1 });
  };

  return (
    <article className="flex h-full flex-col rounded-[28px] border border-[#ffe0a3] bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 text-xs uppercase text-[#c25400]">
        <span>{product.category}</span>
        <span className="h-1 w-1 rounded-full bg-[#c25400]" />
        <span>{product.heroCopy}</span>
      </div>
      <h3 className="mt-2 font-serif text-2xl text-[#2d1608]">{product.name}</h3>
      <p className="mt-2 text-sm text-[#5f4127]">{product.shortDescription}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#8a3600]">
        {product.badges.map((badge) => (
          <span key={badge} className="rounded-full border border-[#f2c489] px-3 py-1">
            {badge}
          </span>
        ))}
      </div>
      <div className="mt-5 space-y-3">
        <p className="text-xs font-semibold text-[#7a5a36]">Select a pack size</p>
        <div className="grid grid-cols-2 gap-2">
          {product.variants.map((option) => (
            <button
              key={option.id}
              className={`rounded-2xl border px-3 py-2 text-left text-sm ${option.id === variant.id ? "border-[#8a3600] bg-[#fff1cf]" : "border-[#f6ddba] bg-[#fffaf2]"}`}
              onClick={() => setVariant(option)}
            >
              <p className="font-semibold text-[#2d1608]">{option.label}</p>
              <p className="text-xs text-[#7a5a36]">₹{option.price}</p>
              <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${stockPills[option.stockStatus]}`}>
                {option.stockStatus === "in-stock" ? "In Stock" : option.stockStatus === "low" ? "Low Stock" : "Out of Stock"}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 rounded-2xl bg-[#fff7eb] p-4 text-sm text-[#5f4127]">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#c25400]">Nutritional story</p>
        <ul className="mt-2 grid grid-cols-2 gap-2 text-sm">
          {product.nutritionalFacts.slice(0, 2).map((fact) => (
            <li key={fact.label}>
              <span className="text-[#7a5a36]">{fact.label}</span>
              <p className="font-semibold text-[#2d1608]">{fact.value}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 flex flex-col gap-3 pt-4">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs text-[#7a5a36]">You pay</p>
            <p className="text-2xl font-bold text-[#2d1608]">₹{variant.price}</p>
          </div>
          <p className="text-xs text-[#7a5a36]">Storage: {product.storageTips}</p>
        </div>
        <button
          disabled={variant.stockStatus === "out"}
          onClick={handleAdd}
          className="rounded-full bg-[#8a3600] px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#d5b7a7]"
        >
          Add {variant.label}
        </button>
      </div>
    </article>
  );
}

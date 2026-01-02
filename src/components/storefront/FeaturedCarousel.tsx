"use client";

import { getFeaturedProducts } from "@/lib/services/storefrontService";
import { useCart } from "@/context/cart-context";
import { useEffect, useState } from "react";

const featured = getFeaturedProducts();

export function FeaturedCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const { addItem } = useCart();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const product = featured[activeIndex];
  const primaryVariant = product.variants[0];

  const handleAddToCart = () => {
    addItem({ productId: product.id, variantId: primaryVariant.id, quantity: 1 });
  };

  return (
    <section id="featured" className="mt-16">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Featured staples</p>
          <h2 className="font-serif text-3xl text-[#2d1608]">Mill-fresh picks for this week</h2>
        </div>
        <div className="hidden gap-2 sm:flex">
          {featured.map((_, index) => (
            <button
              key={index}
              className={`h-2 w-8 rounded-full ${index === activeIndex ? "bg-[#8a3600]" : "bg-[#f1d3a2]"}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Show product ${index + 1}`}
            />
          ))}
        </div>
      </div>
      <div className="mt-6 grid items-center gap-8 rounded-[32px] border border-[#ffe0a3] bg-[#fff9ef] p-6 lg:grid-cols-2">
        <div>
          <p className="text-xs uppercase text-[#c25400]">{product.category.toUpperCase()}</p>
          <h3 className="font-serif text-3xl text-[#2d1608]">{product.name}</h3>
          <p className="mt-2 text-sm text-[#5f4127]">{product.shortDescription}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-[#8a3600]">
            {product.badges.map((badge) => (
              <span key={badge} className="rounded-full border border-[#f2c489] px-3 py-1">
                {badge}
              </span>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div>
              <p className="text-xs uppercase text-[#a45a00]">Starts at</p>
              <p className="text-2xl font-bold text-[#2d1608]">₹{primaryVariant.price}</p>
            </div>
            <button
              onClick={handleAddToCart}
              className="rounded-full bg-[#8a3600] px-6 py-3 text-sm font-semibold text-white"
            >
              Add 1 pack to cart
            </button>
          </div>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0">
          {product.nutritionalFacts.map((fact) => (
            <div
              key={fact.label}
              className="min-w-[180px] rounded-2xl border border-[#ffe0a3] bg-white/60 p-4 text-center sm:min-w-0"
            >
              <p className="text-xs uppercase text-[#c25400]">{fact.label}</p>
              <p className="font-serif text-2xl text-[#2d1608]">{fact.value}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-2 sm:hidden">
        {featured.map((_, index) => (
          <button
            key={`mobile-${index}`}
            className={`h-2 w-2 rounded-full ${index === activeIndex ? "bg-[#8a3600]" : "bg-[#f1d3a2]"}`}
            onClick={() => setActiveIndex(index)}
            aria-label={`Show product ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

import { products } from "@/lib/data/products";

export function NutritionShowcase() {
  return (
    <section id="nutrition" className="mt-16 rounded-[32px] border border-[#ffe0a3] bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Nutritional ledger</p>
          <h2 className="font-serif text-3xl text-[#2d1608]">Batch-wise nutritional assurance</h2>
        </div>
        <p className="text-sm text-[#5f4127]">Each lot is tested after milling, numbers displayed below are per 100g/100ml.</p>
      </div>
      <div className="mt-6 hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm text-[#5f4127]">
          <thead>
            <tr className="text-xs uppercase tracking-widest text-[#c25400]">
              <th className="py-3 pr-4">Product</th>
              <th className="py-3 pr-4">Highlight nutrients</th>
              <th className="py-3 pr-4">Stock status</th>
              <th className="py-3">Variant coverage</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-t border-[#ffe0a3]">
                <td className="py-4 pr-4">
                  <p className="font-semibold text-[#2d1608]">{product.name}</p>
                  <p className="text-xs text-[#7a5a36]">{product.longDescription}</p>
                </td>
                <td className="py-4 pr-4">
                  <div className="flex flex-wrap gap-2 text-xs">
                    {product.nutritionalFacts.slice(0, 4).map((fact) => (
                      <span key={fact.label} className="rounded-full bg-[#fff5e0] px-3 py-1 font-semibold text-[#a45a00]">
                        {fact.label}: {fact.value}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-4 pr-4 text-xs">
                  {product.variants.map((variant) => (
                    <div key={variant.id} className="flex items-center gap-2">
                      <span>{variant.label}</span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize text-white"
                        style={{ backgroundColor: variant.stockStatus === "in-stock" ? "#4c9a2a" : variant.stockStatus === "low" ? "#ff9800" : "#d32f2f" }}
                      >
                        {variant.stockStatus === "in-stock" ? "In stock" : variant.stockStatus === "low" ? "Low stock" : "Out"}
                      </span>
                    </div>
                  ))}
                </td>
                <td className="py-4 text-xs">
                  <p className="font-semibold text-[#2d1608]">{product.variants.length} pack formats</p>
                  <p className="text-[#7a5a36]">{product.storageTips}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 space-y-4 text-sm text-[#5f4127] md:hidden">
        {products.map((product) => (
          <article key={`${product.id}-mobile`} className="rounded-[24px] border border-[#ffe0a3] bg-[#fffdf7] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="font-serif text-xl text-[#2d1608]">{product.name}</p>
                <p className="text-xs text-[#7a5a36]">{product.longDescription}</p>
              </div>
              <span className="text-xs font-semibold text-[#c25400]">{product.variants.length} formats</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {product.nutritionalFacts.slice(0, 3).map((fact) => (
                <span key={`${product.id}-${fact.label}`} className="rounded-full bg-[#fff5e0] px-3 py-1 font-semibold text-[#a45a00]">
                  {fact.label}: {fact.value}
                </span>
              ))}
            </div>
            <div className="mt-4 space-y-2 text-xs">
              {product.variants.map((variant) => (
                <div key={`${product.id}-${variant.id}`} className="flex items-center justify-between rounded-2xl bg-[#fff8ed] px-3 py-2">
                  <span className="font-semibold text-[#2d1608]">{variant.label}</span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize text-white"
                    style={{ backgroundColor: variant.stockStatus === "in-stock" ? "#4c9a2a" : variant.stockStatus === "low" ? "#ff9800" : "#d32f2f" }}
                  >
                    {variant.stockStatus === "in-stock" ? "In stock" : variant.stockStatus === "low" ? "Low stock" : "Out"}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#7a5a36]">Storage: {product.storageTips}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

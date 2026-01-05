import { ProductDetail } from "@/components/storefront/ProductDetail";
import { getCatalog, getProductById } from "@/lib/services/storefrontService";
import { notFound } from "next/navigation";
import Link from "next/link";

type ProductPageProps = {
  params: {
    productId: string;
  };
};

export async function generateStaticParams() {
  return getCatalog().map((product) => ({ productId: product.id }));
}

export async function generateMetadata({ params }: ProductPageProps) {
  const product = getProductById(params.productId);
  if (!product) {
    return {
      title: "Product not found | Sudha Staples"
    };
  }
  return {
    title: `${product.name} | Sudha Staples`,
    description: product.shortDescription
  };
}

export default function ProductPage({ params }: ProductPageProps) {
  const product = getProductById(params.productId);
  if (!product) {
    notFound();
  }

  const related = getCatalog()
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 2);

  return (
    <main className="bg-[#e3e6e6] px-3 pb-24 pt-8 sm:px-6">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <Link href="/" className="text-sm font-semibold text-[#a95a1c]">
          ← Back to catalog
        </Link>
        <ProductDetail product={product} />
        {related.length > 0 && (
          <section className="rounded-[28px] border border-[#f1e4d2] bg-white/90 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#b17c3b]">More from this shelf</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.id}`}
                  className="rounded-2xl border border-[#f1e4d2] bg-[#fffaf3] px-4 py-3 text-sm text-[#4b2b19] hover:-translate-y-0.5"
                >
                  <p className="text-base font-semibold text-[#0f0b07]">{item.name}</p>
                  <p className="text-xs text-[#6f4a2c]">{item.shortDescription}</p>
                  <span className="mt-2 inline-block text-xs font-semibold text-[#b65722]">View details →</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

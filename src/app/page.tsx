import { AuthPreview } from "@/components/storefront/AuthPreview";
import { CategoryTiles } from "@/components/storefront/CategoryTiles";
import { HeroCarousel } from "@/components/storefront/HeroCarousel";
import { ProductGrid } from "@/components/storefront/ProductGrid";
import { ProfilePanel } from "@/components/storefront/ProfilePanel";
import { StoriesSection } from "@/components/storefront/StoriesSection";

export default function Home() {
  return (
    <main className="bg-[#e3e6e6] px-3 pb-32 pt-8 sm:px-6 sm:pb-16">
      <div className="mx-auto w-full max-w-6xl space-y-10">
        <HeroCarousel />
        <CategoryTiles />
        <ProductGrid />
        <StoriesSection />
        <AuthPreview />
        <ProfilePanel />
      </div>
    </main>
  );
}

import { AuthPreview } from "@/components/storefront/AuthPreview";
import { FeaturedCarousel } from "@/components/storefront/FeaturedCarousel";
import { HeroSection } from "@/components/storefront/HeroSection";
import { NutritionShowcase } from "@/components/storefront/NutritionShowcase";
import { ProcessTimeline } from "@/components/storefront/ProcessTimeline";
import { ProductGrid } from "@/components/storefront/ProductGrid";
import { ProfilePanel } from "@/components/storefront/ProfilePanel";
import { StoriesSection } from "@/components/storefront/StoriesSection";

export default function Home() {
  return (
    <main className="bg-[#fff9ef] px-3 pb-28 pt-8 sm:px-6 sm:pb-16">
      <div className="mx-auto w-full max-w-5xl space-y-12 sm:max-w-6xl">
        <HeroSection />
        <FeaturedCarousel />
        <ProductGrid />
        <NutritionShowcase />
        <ProcessTimeline />
        <StoriesSection />
        <AuthPreview />
        <ProfilePanel />
      </div>
    </main>
  );
}

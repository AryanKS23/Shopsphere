import type { Metadata } from "next";
import { Footer } from "@/components/homepage/footer";
import { Navbar } from "@/components/homepage/navbar";
import { Hero } from "@/components/homepage/hero";
import { Categories } from "@/components/homepage/categories";
import { FeaturedProducts } from "@/components/homepage/featured-products";
import { PriceDrops } from "@/components/homepage/price-drops";
import { HowItWorks } from "@/components/homepage/how-it-works";
import { getCurrentUser } from "@/lib/auth/dal";
import { getHomepageData } from "@/lib/homepage-data";

export const metadata: Metadata = {
  title: "ShopSphere | Smarter Shopping. Better Decisions.",
  description: "Compare seller offers, review recorded price history, and make informed shopping decisions with ShopSphere.",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 80);
  const hasSupabaseConfig = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  );
  const [data, user] = await Promise.all([
    getHomepageData(query),
    hasSupabaseConfig ? getCurrentUser().catch(() => null) : Promise.resolve(null),
  ]);

  return (
    <div className="min-h-screen bg-white text-[#111a32]">
      <Navbar user={user} />
      <Hero query={query} />
      <main>
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Categories />
          <FeaturedProducts products={data.products} query={query} demo={data.source === "demo"} error={data.error} />
        </div>
        <PriceDrops drops={data.priceDrops} demo={data.source === "demo"} error={data.error} />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}

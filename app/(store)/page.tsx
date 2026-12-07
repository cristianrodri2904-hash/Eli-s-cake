import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { About } from "@/components/home/About";
import { Categories } from "@/components/home/Categories";
import { Featured } from "@/components/home/Featured";
import { PromoSection } from "@/components/home/PromoSection";
import { Gallery } from "@/components/home/Gallery";
import { Testimonials } from "@/components/home/Testimonials";
import { Contact } from "@/components/home/Contact";
import { getCategories, getProducts, getPromotions } from "@/lib/data";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, featured, promos] = await Promise.all([getCategories(), getProducts({ featured: true }), getPromotions()]);
  return (
    <>
      <Hero />
      <Marquee />
      <About />
      <Categories categories={categories} />
      <Featured products={featured} />
      <PromoSection live={promos.live} upcoming={promos.upcoming} />
      <Gallery />
      <Testimonials />
      <Contact />
    </>
  );
}

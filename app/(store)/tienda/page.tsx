import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "@/components/product/Catalog";
import { getCategories, getProducts } from "@/lib/data";

export const revalidate = 60;
export const metadata: Metadata = { title: "Tienda", description: "Pasteles, panadería y postres artesanales. Pide en línea." };

export default async function TiendaPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return (
    <section className="mx-auto max-w-7xl px-5 pb-10 pt-32 sm:px-8 sm:pt-36">
      <div className="mx-auto max-w-2xl text-center">
        <span className="eyebrow">Tienda en línea</span>
        <h1 className="section-title mt-5">
          Nuestro <span className="script text-6xl text-plum-500 sm:text-7xl">catálogo</span>
        </h1>
        <p className="mt-4 text-plum-700/80">Elige tus favoritos, agrégalos al carrito y recíbelos en casa o recógelos en tienda.</p>
      </div>
      <div className="mt-12">
        <Suspense>
          <Catalog categories={categories} products={products} />
        </Suspense>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeading } from "./SectionHeading";
import type { Product } from "@/lib/types";

export function Featured({ products }: { products: Product[] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
      <SectionHeading eyebrow="Los favoritos" title="Lo más pedido de" script="nuestra vitrina" text="Una selección de lo que más enamora a nuestros clientes." />
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.slice(0, 8).map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
      <div className="mt-12 text-center">
        <Link href="/tienda" className="btn-primary px-8 py-4">
          Ver todo el catálogo <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}

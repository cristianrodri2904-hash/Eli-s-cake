import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Tilt } from "@/components/ui/Tilt";
import { SectionHeading } from "./SectionHeading";
import type { Category } from "@/lib/types";

export function Categories({ categories }: { categories: Category[] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
      <SectionHeading eyebrow="Nuestro menú" title="Explora nuestras" script="delicias" text="Tres mundos dulces para cada ocasión: elige tu categoría favorita." />
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {categories.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.15} effect={i === 0 ? "left" : i === 2 ? "right" : "flip"}>
            <Tilt className="rounded-[2.2rem]" max={9}>
            <Link href={`/tienda?c=${c.slug}`} className="group relative block overflow-hidden rounded-[2.2rem] shadow-soft">
              <div className="relative aspect-[4/5]">
                {c.image_url && <Image src={c.image_url} alt={c.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110" />}
                <div className="absolute inset-0 bg-gradient-to-t from-plum-950/80 via-plum-900/20 to-transparent transition-opacity group-hover:opacity-90" />
              </div>
              <div className="absolute inset-x-4 bottom-4 rounded-3xl glass-dark p-5 text-white transition-transform duration-500 group-hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-3xl font-bold">{c.name}</h3>
                  <span className="grid size-11 place-items-center rounded-full bg-white text-plum-800 transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="size-5" />
                  </span>
                </div>
                <p className="mt-2 text-sm text-plum-100/90">{c.description}</p>
              </div>
            </Link>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

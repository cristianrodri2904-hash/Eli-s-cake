import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { PromoCard } from "./PromoCard";
import { SectionHeading } from "./SectionHeading";
import type { Promotion } from "@/lib/types";

export function PromoBanner({ promo }: { promo: Promotion }) {
  return (
    <Reveal effect="zoom" className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-plum-800 via-plum-700 to-blush-500 shadow-glow">
      <div className="pointer-events-none absolute -right-20 -top-20 size-80 animate-blob rounded-full bg-blush-300/40 blur-3xl" />
      <div className="relative grid items-center gap-8 p-8 sm:p-12 md:grid-cols-2">
        <div className="text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest backdrop-blur">
            <Sparkles className="size-3.5" /> {promo.subtitle || "Promoción"}
          </span>
          <h3 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl">{promo.title}</h3>
          <p className="mt-4 max-w-md text-plum-100/90">{promo.description}</p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link href="/tienda" className="btn bg-white text-plum-800 hover:-translate-y-0.5 hover:bg-plum-50 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold">
              Ordenar ahora <ArrowRight className="size-4" />
            </Link>
            {promo.badge && <span className="script text-5xl text-blush-200">{promo.badge}</span>}
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-sm">
          <div className="absolute inset-0 rotate-6 rounded-[2.5rem] bg-white/15 backdrop-blur" />
          <div className="relative size-full animate-float overflow-hidden rounded-[2.5rem] ring-4 ring-white/30">
            {promo.image_url && <Image src={promo.image_url} alt={promo.title} fill sizes="400px" className="object-cover" />}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function PromoSection({ live, upcoming }: { live: Promotion[]; upcoming: Promotion[] }) {
  if (!live.length && !upcoming.length) return null;
  const [main, ...rest] = live;
  return (
    <section id="promociones" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
      <SectionHeading eyebrow="Ofertas dulces" title="Promociones" script="de temporada" text="Descuentos, 2x1 y detalles especiales para cada fecha importante." />
      <div className="mt-14 space-y-8">
        {main && <PromoBanner promo={main} />}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.slice(0, 3).map((p, i) => <PromoCard key={p.id} promo={p} index={i} />)}
          {upcoming.slice(0, Math.max(0, 3 - rest.length)).map((p, i) => <PromoCard key={p.id} promo={p} index={i + rest.length} upcoming />)}
        </div>
        <div className="text-center">
          <Link href="/promociones" className="btn-ghost px-8 py-3.5">Ver todas las promociones <ArrowRight className="size-4" /></Link>
        </div>
      </div>
    </section>
  );
}

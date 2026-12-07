import type { Metadata } from "next";
import { PromoBanner } from "@/components/home/PromoSection";
import { PromoCard } from "@/components/home/PromoCard";
import { getPromotions } from "@/lib/data";

export const revalidate = 60;
export const metadata: Metadata = { title: "Promociones", description: "Ofertas, 2x1 y promociones de temporada de Eli's Cakes." };

export default async function PromocionesPage() {
  const { live, upcoming } = await getPromotions();
  const [main, ...rest] = live;
  return (
    <section className="mx-auto max-w-7xl px-5 pb-10 pt-32 sm:px-8 sm:pt-36">
      <div className="mx-auto max-w-2xl text-center">
        <span className="eyebrow">Ofertas dulces</span>
        <h1 className="section-title mt-5">
          Promociones <span className="script block text-6xl text-plum-500 sm:text-7xl">y temporadas</span>
        </h1>
        <p className="mt-4 text-plum-700/80">San Valentín, Día de la Madre, Navidad, cumpleaños… siempre hay un motivo para celebrar. Los descuentos se aplican automáticamente en tu carrito.</p>
      </div>
      <div className="mt-14 space-y-10">
        {main ? <PromoBanner promo={main} /> : <p className="text-center text-plum-500">Pronto tendremos nuevas promociones. ✨</p>}
        {rest.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p, i) => <PromoCard key={p.id} promo={p} index={i} />)}
          </div>
        )}
        {upcoming.length > 0 && (
          <div>
            <h2 className="mb-6 font-display text-3xl font-bold text-plum-900">Próximas fechas especiales</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((p, i) => <PromoCard key={p.id} promo={p} index={i} upcoming />)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Cake, CakeSlice, Croissant, LayoutGrid, Search } from "lucide-react";
import clsx from "clsx";
import { ProductCard } from "./ProductCard";
import type { Category, Product } from "@/lib/types";

const icons: Record<string, typeof Cake> = { pasteles: Cake, panaderia: Croissant, postres: CakeSlice };

export function Catalog({ categories, products }: { categories: Category[]; products: Product[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const active = params.get("c") || "todos";
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return products.filter((p) => {
      if (active !== "todos" && p.category_slug !== active) return false;
      if (!term) return true;
      const hay = `${p.name} ${p.description}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      return hay.includes(term);
    });
  }, [products, active, q]);

  const select = (slug: string) => router.replace(slug === "todos" ? "/tienda" : `/tienda?c=${slug}`, { scroll: false });
  const tabs = [{ slug: "todos", name: "Todo" }, ...categories];
  const current = categories.find((c) => c.slug === active);

  return (
    <div>
      <div className="glass-strong z-30 flex flex-col sm:sticky sm:top-24 gap-3 rounded-[2rem] p-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto" role="tablist">
          {tabs.map((t) => {
            const Icon = icons[t.slug] ?? LayoutGrid;
            const on = active === t.slug;
            return (
              <button key={t.slug} role="tab" aria-selected={on} onClick={() => select(t.slug)} className={clsx("relative flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors", on ? "text-white" : "text-plum-700 hover:text-plum-900")}>
                {on && <motion.span layoutId="cat-pill" className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-plum-700 to-plum-500 shadow-glow" transition={{ type: "spring", damping: 26, stiffness: 300 }} />}
                <Icon className="size-4" /> {t.name}
              </button>
            );
          })}
        </div>
        <label className="relative block sm:w-72">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-plum-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar delicias…" className="input rounded-full py-2.5 pl-11" aria-label="Buscar productos" />
        </label>
      </div>

      {current && (
        <motion.p key={current.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-8 max-w-2xl text-center text-plum-700/85">
          {current.description}
          {current.slug === "pasteles" && <span className="mt-1 block text-sm font-semibold text-plum-500">Los pasteles se elaboran por encargo: solicita tu cotización personalizada.</span>}
        </motion.p>
      )}

      <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((p, i) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.35 }}>
              <ProductCard product={p} index={i} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {filtered.length === 0 && <p className="py-20 text-center text-plum-500">No encontramos productos con esa búsqueda. 🧁</p>}
    </div>
  );
}

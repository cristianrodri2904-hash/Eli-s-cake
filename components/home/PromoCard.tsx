"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarHeart, Gift, Heart, Sparkles, TreePine, Cake } from "lucide-react";
import clsx from "clsx";
import type { Promotion } from "@/lib/types";
import { formatDate } from "@/lib/format";

export const themeStyles: Record<string, { grad: string; icon: typeof Gift; accent: string }> = {
  navidad: { grad: "from-rose-200/90 via-blush-100/80 to-mint-200/90", icon: TreePine, accent: "text-rose-600" },
  sanvalentin: { grad: "from-blush-300/90 via-blush-100/80 to-plum-200/90", icon: Heart, accent: "text-blush-500" },
  madre: { grad: "from-peach-200/90 via-blush-100/80 to-plum-100/90", icon: CalendarHeart, accent: "text-plum-600" },
  padre: { grad: "from-sky-200/90 via-plum-100/80 to-mint-100/90", icon: Gift, accent: "text-sky-700" },
  cumpleanos: { grad: "from-butter-100 via-peach-100/80 to-blush-200/90", icon: Cake, accent: "text-amber-600" },
  temporada: { grad: "from-mint-200/90 via-butter-100/80 to-peach-100/90", icon: Sparkles, accent: "text-mint-600" },
  general: { grad: "from-plum-200/90 via-blush-100/80 to-plum-100/90", icon: Sparkles, accent: "text-plum-600" },
};

export function PromoCard({ promo, index = 0, upcoming = false }: { promo: Promotion; index?: number; upcoming?: boolean }) {
  const t = themeStyles[promo.theme] ?? themeStyles.general;
  const Icon = t.icon;
  return (
    <motion.article
      initial={{ opacity: 0, y: 80, rotateY: index % 2 ? 25 : -25, scale: 0.9, transformPerspective: 1000 }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1, delay: index * 0.14, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -12, rotate: index % 2 ? 1 : -1, scale: 1.02 }}
      className={clsx("group relative overflow-hidden rounded-[2rem] bg-gradient-to-br p-1 shadow-soft", t.grad, upcoming && "opacity-90")}
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[1.8rem] bg-white/40 backdrop-blur-sm">
        <div className="relative aspect-[16/10] overflow-hidden">
          {promo.image_url && (
            <Image src={promo.image_url} alt={promo.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-plum-950/60 via-plum-950/10 to-transparent" />
          {promo.badge && (
            <span className="absolute right-4 top-4 rounded-full bg-white/90 px-4 py-1.5 text-sm font-extrabold text-plum-800 shadow-lg backdrop-blur">{promo.badge}</span>
          )}
          {upcoming && promo.starts_at && (
            <span className="absolute left-4 top-4 rounded-full bg-plum-900/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              Próximamente · {formatDate(promo.starts_at, { day: "numeric", month: "short" })}
            </span>
          )}
          <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white">
            <span className="grid size-9 place-items-center rounded-full bg-white/25 backdrop-blur"><Icon className="size-4" /></span>
            <span className="text-xs font-semibold uppercase tracking-widest">{promo.subtitle}</span>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <h3 className="font-display text-xl font-bold text-plum-900">{promo.title}</h3>
          <p className="text-sm leading-relaxed text-plum-700/85">{promo.description}</p>
          {promo.ends_at && !upcoming && <p className={clsx("text-xs font-semibold", t.accent)}>Válido hasta el {formatDate(promo.ends_at, { day: "numeric", month: "long" })}</p>}
          <Link href={promo.product_id ? "/tienda" : "/tienda?c=pasteles"} className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-bold text-plum-700 transition-all group-hover:gap-2">
            {upcoming ? "Ver catálogo" : "Aprovechar"} <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

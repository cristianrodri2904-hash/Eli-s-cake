"use client";
import { motion } from "framer-motion";
import { Check, MessageSquareQuote, ShoppingBag, Sparkles } from "lucide-react";
import { useState } from "react";
import { ProductImage } from "./ProductImage";
import { Tilt } from "@/components/ui/Tilt";
import { useCart } from "@/lib/cart-store";
import { useStore } from "@/components/site/StoreProvider";
import { displayPrice, promoForProduct, promoLabel } from "@/lib/pricing";
import { money } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const add = useCart((s) => s.add);
  const { promos, openQuote } = useStore();
  const [added, setAdded] = useState(false);
  const promo = promoForProduct(product.id, promos);
  const label = promoLabel(promo);
  const quote = product.is_quote_only || product.price == null;
  const finalPrice = !quote ? displayPrice(product.price!, promo) : 0;

  const onAdd = () => {
    if (quote) return openQuote(product);
    add({ productId: product.id, slug: product.slug, name: product.name, price: product.price!, image: product.image_url });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 80, scale: 0.9, rotate: index % 2 ? 3 : -3, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.9, delay: (index % 4) * 0.12, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
    <Tilt className="h-full rounded-[2rem]" max={7}>
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] glass transition-[box-shadow,transform] duration-500 hover:shadow-glow">
      <div className="relative">
        <ProductImage src={product.image_url} alt={product.name} className="aspect-[4/5] w-full rounded-t-[2rem]" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="chip glass-strong text-plum-700">{product.category_name}</span>
          {product.is_featured && (
            <span className="chip bg-plum-700/85 text-white backdrop-blur">
              <Sparkles className="size-3" /> Favorito
            </span>
          )}
        </div>
        {label && (
          <motion.span
            initial={{ rotate: -12, scale: 0.6 }}
            animate={{ rotate: -8, scale: 1 }}
            className="absolute right-4 top-4 grid size-14 place-items-center rounded-full bg-gradient-to-br from-blush-400 to-blush-500 text-sm font-bold text-white shadow-lg ring-4 ring-white/60"
          >
            {label}
          </motion.span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <h3 className="font-display text-xl font-bold leading-tight text-plum-900">{product.name}</h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-plum-700/80">{product.description}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          {quote ? (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-plum-500">Precio</p>
              <p className="script text-2xl leading-none text-plum-700">Cotización personalizada</p>
            </div>
          ) : (
            <div>
              {finalPrice < product.price! && <p className="text-xs text-plum-400 line-through">{money(product.price!)}</p>}
              <p className="text-2xl font-bold text-plum-800">{money(finalPrice)}</p>
              {promo?.discount_type === "2x1" && <p className="text-xs font-semibold text-blush-500">¡Lleva 2, paga 1!</p>}
            </div>
          )}
        </div>
        <motion.button
          whileTap={{ scale: 0.94 }}
          whileHover={{ scale: 1.02 }}
          onClick={onAdd}
          className={quote ? "btn-outline w-full" : "btn-primary w-full"}
          aria-label={quote ? `Cotizar ${product.name}` : `Agregar ${product.name} al carrito`}
        >
          {quote ? (
            <>
              <MessageSquareQuote className="size-4" /> Cotizar pastel
            </>
          ) : added ? (
            <>
              <Check className="size-4" /> ¡Agregado!
            </>
          ) : (
            <>
              <ShoppingBag className="size-4" /> Agregar al carrito
            </>
          )}
        </motion.button>
      </div>
    </article>
    </Tilt>
    </motion.div>
  );
}

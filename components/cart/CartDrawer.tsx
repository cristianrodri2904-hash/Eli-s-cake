"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { useStore } from "@/components/site/StoreProvider";
import { computeOrder } from "@/lib/pricing";
import { money } from "@/lib/format";
import { QtyControl } from "./QtyControl";

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove } = useCart();
  const { promos, shippingFee } = useStore();
  const totals = computeOrder(
    items.map((i) => ({ productId: i.productId, name: i.name, unitPrice: i.price, quantity: i.quantity })),
    promos,
    "recoger",
    shippingFee
  );

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[60] bg-plum-950/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-label="Carrito de compras"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 260 }}
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col bg-gradient-to-b from-plum-50 to-blush-50 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-plum-100 px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-plum-900">Tu carrito</h2>
                <p className="text-xs text-plum-500">{items.length ? `${items.reduce((n, i) => n + i.quantity, 0)} artículos` : "Aún está vacío"}</p>
              </div>
              <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-white" aria-label="Cerrar carrito">
                <X />
              </button>
            </div>

            <div data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {items.length === 0 && (
                <div className="grid h-full place-items-center text-center">
                  <div className="space-y-4">
                    <div className="mx-auto grid size-24 animate-float place-items-center rounded-full bg-white shadow-soft">
                      <ShoppingBag className="size-10 text-plum-400" />
                    </div>
                    <p className="font-display text-xl text-plum-800">Tu carrito te espera</p>
                    <p className="text-sm text-plum-500">Descubre nuestros postres y panadería recién horneada.</p>
                    <Link href="/tienda" onClick={() => setOpen(false)} className="btn-primary">Ver tienda</Link>
                  </div>
                </div>
              )}
              <AnimatePresence initial={false}>
                {items.map((it) => {
                  const line = totals.lines.find((l) => l.productId === it.productId);
                  return (
                    <motion.div key={it.productId} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60, height: 0, marginTop: 0 }} className="glass flex gap-3 rounded-3xl p-3">
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-plum-100">
                        {it.image && <Image src={it.image} alt={it.name} fill sizes="80px" className="object-cover" />}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-2 text-sm font-semibold text-plum-900">{it.name}</p>
                          <button onClick={() => remove(it.productId)} className="shrink-0 rounded-full p-1.5 text-plum-400 transition hover:bg-blush-100 hover:text-blush-500" aria-label={`Eliminar ${it.name}`}>
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                        <p className="text-xs text-plum-500">{money(it.price)} c/u {line?.promoLabel && <span className="ml-1 rounded-full bg-blush-100 px-2 py-0.5 font-bold text-blush-500">{line.promoLabel}</span>}</p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <QtyControl size="sm" value={it.quantity} onChange={(n) => setQty(it.productId, n)} />
                          <div className="text-right">
                            {line && line.discount > 0 && <p className="text-[11px] text-plum-400 line-through">{money(it.price * it.quantity)}</p>}
                            <p className="font-bold text-plum-800">{money(line?.lineTotal ?? it.price * it.quantity)}</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {items.length > 0 && (
              <div className="space-y-3 border-t border-plum-100 bg-white/60 px-6 py-5 backdrop-blur">
                <div className="flex justify-between text-sm text-plum-700"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-sm font-semibold text-blush-500"><span>Descuentos</span><span>-{money(totals.discount)}</span></div>
                )}
                <div className="flex justify-between text-xs text-plum-500"><span>Envío a domicilio (opcional)</span><span>{money(shippingFee)}</span></div>
                <div className="flex justify-between font-display text-xl font-bold text-plum-900"><span>Total</span><span>{money(totals.total)}</span></div>
                <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full py-4 text-base">
                  Finalizar pedido <ArrowRight className="size-4" />
                </Link>
                <button onClick={() => setOpen(false)} className="w-full text-center text-sm font-semibold text-plum-600 hover:text-plum-800">Seguir comprando</button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

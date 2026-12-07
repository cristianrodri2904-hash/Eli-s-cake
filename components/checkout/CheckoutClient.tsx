"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, CreditCard, FileText, Landmark, Loader2, Lock, ShieldCheck, Store, Truck, Upload, X } from "lucide-react";
import clsx from "clsx";
import { useCart } from "@/lib/cart-store";
import { useHydrated, useStore } from "@/components/site/StoreProvider";
import { computeOrder } from "@/lib/pricing";
import { money } from "@/lib/format";
import { QtyControl } from "@/components/cart/QtyControl";
import { AddressFields, emptyAddress, type AddressValue } from "./AddressFields";
import { CardGateway } from "./CardGateway";
import type { DeliveryMethod, PaymentMethod } from "@/lib/types";

type Bank = { name: string; holder: string; number: string; type: string };

export const LAST_ORDER_KEY = "elis-last-order";

function Option({ on, onClick, icon: Icon, title, text }: { on: boolean; onClick: () => void; icon: typeof Store; title: string; text: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={clsx("relative flex items-start gap-3 rounded-3xl p-4 text-left ring-2 transition-all", on ? "bg-white ring-plum-500 shadow-glow" : "bg-white/50 ring-transparent hover:bg-white/80 hover:ring-plum-200")}>
      <span className={clsx("grid size-11 shrink-0 place-items-center rounded-2xl transition", on ? "bg-plum-700 text-white" : "bg-plum-100 text-plum-700")}><Icon className="size-5" /></span>
      <span><span className="block font-bold text-plum-900">{title}</span><span className="block text-xs text-plum-600">{text}</span></span>
      <span className={clsx("absolute right-4 top-4 size-5 rounded-full border-2 transition", on ? "border-plum-600 bg-plum-600 shadow-[inset_0_0_0_3px_white]" : "border-plum-300")} />
    </button>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.06 }} className="glass rounded-[2rem] p-5 sm:p-7">
      <h2 className="mb-5 flex items-center gap-3 font-display text-xl font-bold text-plum-900">
        <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-plum-600 to-plum-400 font-sans text-sm text-white">{n}</span>
        {title}
      </h2>
      {children}
    </motion.section>
  );
}


export function CheckoutClient({ bank, storeAddress }: { bank: Bank; storeAddress: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { items, setQty, remove, clear } = useCart();
  const { promos, shippingFee } = useStore();

  const [delivery, setDelivery] = useState<DeliveryMethod>("recoger");
  const [payment, setPayment] = useState<PaymentMethod>("transferencia");
  const [addr, setAddr] = useState<AddressValue>(emptyAddress);
  const [proof, setProof] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const totals = useMemo(
    () => computeOrder(items.map((i) => ({ productId: i.productId, name: i.name, unitPrice: i.price, quantity: i.quantity })), promos, delivery, shippingFee),
    [items, promos, delivery, shippingFee]
  );

  if (!hydrated) return <div className="grid min-h-[40vh] place-items-center"><Loader2 className="size-8 animate-spin text-plum-500" /></div>;

  if (items.length === 0)
    return (
      <div className="glass mx-auto max-w-lg rounded-[2rem] p-10 text-center">
        <p className="script text-5xl text-plum-500">¡Ups!</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-plum-900">Tu carrito está vacío</h2>
        <p className="mt-2 text-plum-600">Agrega algunas delicias antes de finalizar tu pedido.</p>
        <Link href="/tienda" className="btn-primary mt-6">Ir a la tienda</Link>
      </div>
    );

  function onProof(f: File | null) {
    setError("");
    if (!f) return setProof(null);
    if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type)) return setError("El comprobante debe ser una imagen (JPG, PNG, WEBP) o PDF.");
    if (f.size > 5 * 1024 * 1024) return setError("El comprobante no debe superar 5 MB.");
    setProof(f);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    if (delivery === "domicilio" && (addr.colonia.trim().length < 3 || addr.street.trim().length < 3 || addr.city.trim().length < 3)) return setError("Completa la colonia, calle/casa y ciudad de entrega.");
    if (payment === "transferencia" && !proof) return setError("Adjunta el comprobante de tu transferencia.");

    const payload = {
      firstName: String(f.get("firstName") || ""),
      lastName: String(f.get("lastName") || ""),
      phone: String(f.get("phone") || ""),
      email: String(f.get("email") || ""),
      notes: String(f.get("notes") || ""),
      website: String(f.get("website") || ""),
      delivery,
      payment,
      address: delivery === "domicilio" ? addr : null,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    };
    const body = new FormData();
    body.set("payload", JSON.stringify(payload));
    if (payment === "transferencia" && proof) body.set("proof", proof);

    setLoading(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No pudimos procesar tu pedido.");
      sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ summary: data.summary, whatsappUrl: data.whatsappUrl }));
      clear();
      router.push(`/pedido/confirmado?n=${encodeURIComponent(data.summary.orderNumber)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-6">
        <Step n={1} title="Tus datos">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="fn">Nombre *</label><input id="fn" name="firstName" required minLength={2} maxLength={60} className="input" autoComplete="given-name" /></div>
            <div><label className="label" htmlFor="ln">Apellido *</label><input id="ln" name="lastName" required minLength={2} maxLength={60} className="input" autoComplete="family-name" /></div>
            <div><label className="label" htmlFor="ph">Teléfono / WhatsApp *</label><input id="ph" name="phone" required inputMode="tel" pattern="[0-9+\-\s]{8,16}" placeholder="9999-9999" className="input" autoComplete="tel" /></div>
            <div><label className="label" htmlFor="em">Correo (opcional)</label><input id="em" name="email" type="email" maxLength={120} className="input" autoComplete="email" /></div>
          </div>
        </Step>

        <Step n={2} title="Entrega">
          <div className="grid gap-3 sm:grid-cols-2">
            <Option on={delivery === "recoger"} onClick={() => setDelivery("recoger")} icon={Store} title="Recoger en tienda" text={`Sin costo · ${storeAddress}`} />
            <Option on={delivery === "domicilio"} onClick={() => setDelivery("domicilio")} icon={Truck} title="Envío a domicilio" text={`Costo de envío ${money(shippingFee)}`} />
          </div>
          <AnimatePresence initial={false}>
            {delivery === "domicilio" && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="pt-5">
                  <AddressFields value={addr} onChange={setAddr} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Step>

        <Step n={3} title="Método de pago">
          <div className="grid gap-3 sm:grid-cols-2">
            <Option on={payment === "transferencia"} onClick={() => setPayment("transferencia")} icon={Landmark} title="Transferencia bancaria" text="Adjunta tu comprobante" />
            <Option on={payment === "tarjeta"} onClick={() => { setError(""); setPayment("tarjeta"); }} icon={CreditCard} title="Tarjeta de crédito / débito" text="Visa, Mastercard, AMEX · POS o enlace de pago" />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {payment === "transferencia" ? (
              <motion.div key="t" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-5 space-y-4">
                <div className="rounded-3xl bg-gradient-to-br from-plum-700 to-plum-500 p-5 text-white shadow-glow">
                  <p className="text-xs font-semibold uppercase tracking-widest text-plum-100">Datos para transferir</p>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                    <dt className="text-plum-100">Banco</dt><dd className="font-semibold">{bank.name}</dd>
                    <dt className="text-plum-100">Titular</dt><dd className="font-semibold">{bank.holder}</dd>
                    <dt className="text-plum-100">Tipo</dt><dd className="font-semibold">{bank.type}</dd>
                    <dt className="text-plum-100">Cuenta</dt>
                    <dd className="flex items-center gap-2 font-mono text-base font-bold">
                      {bank.number}
                      <button type="button" onClick={() => { navigator.clipboard?.writeText(bank.number.replace(/\D/g, "")); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="rounded-full bg-white/20 p-1.5 hover:bg-white/30" aria-label="Copiar número de cuenta"><Copy className="size-3.5" /></button>
                      {copied && <span className="font-sans text-xs">¡Copiado!</span>}
                    </dd>
                    <dt className="text-plum-100">Monto</dt><dd className="text-lg font-bold">{money(totals.total)}</dd>
                  </dl>
                </div>
                <div>
                  <span className="label">Comprobante de pago *</span>
                  {proof ? (
                    <div className="flex items-center gap-3 rounded-2xl bg-mint-100 p-3 ring-1 ring-mint-200">
                      {proof.type.startsWith("image/") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={URL.createObjectURL(proof)} alt="Vista previa del comprobante" className="size-14 rounded-xl object-cover" />
                      ) : (
                        <span className="grid size-14 place-items-center rounded-xl bg-white"><FileText className="text-plum-600" /></span>
                      )}
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-plum-900">{proof.name}</p><p className="text-xs text-plum-600">{(proof.size / 1024).toFixed(0)} KB</p></div>
                      <button type="button" onClick={() => setProof(null)} className="rounded-full p-2 hover:bg-white" aria-label="Quitar comprobante"><X className="size-4" /></button>
                    </div>
                  ) : (
                    <label className="group flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-plum-300 bg-white/50 p-6 text-center transition hover:border-plum-500 hover:bg-white">
                      <Upload className="size-7 text-plum-500 transition group-hover:-translate-y-1" />
                      <span className="text-sm font-semibold text-plum-800">Toca para adjuntar tu comprobante</span>
                      <span className="text-xs text-plum-500">JPG, PNG, WEBP o PDF · máx. 5 MB</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => onProof(e.target.files?.[0] ?? null)} />
                    </label>
                  )}
                  <p className="mt-2 text-xs text-plum-500">Al confirmar, te llevaremos a WhatsApp con el resumen de tu pedido para enviarlo junto al comprobante.</p>
                </div>
              </motion.div>
            ) : (
              <motion.div key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <CardGateway total={money(totals.total)} />
              </motion.div>
            )}
          </AnimatePresence>
        </Step>

        <Step n={4} title="Notas del pedido">
          <textarea name="notes" rows={3} maxLength={500} className="input resize-none" placeholder="Hora preferida de entrega, dedicatoria, alergias…" />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        </Step>
      </div>

      <aside className="glass-strong sticky top-28 space-y-4 rounded-[2rem] p-5 sm:p-7">
        <h2 className="font-display text-2xl font-bold text-plum-900">Resumen</h2>
        <ul data-lenis-prevent className="max-h-80 space-y-3 overflow-y-auto pr-1">
          {items.map((it) => {
            const line = totals.lines.find((l) => l.productId === it.productId)!;
            return (
              <li key={it.productId} className="flex gap-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-plum-100">{it.image && <Image src={it.image} alt={it.name} fill sizes="64px" className="object-cover" />}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <p className="line-clamp-2 text-sm font-semibold text-plum-900">{it.name}</p>
                    <button type="button" onClick={() => remove(it.productId)} className="shrink-0 text-plum-400 hover:text-blush-500" aria-label={`Eliminar ${it.name}`}><X className="size-4" /></button>
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <QtyControl size="sm" value={it.quantity} onChange={(n) => setQty(it.productId, n)} />
                    <div className="text-right">
                      {line.discount > 0 && <span className="mr-1 rounded-full bg-blush-100 px-2 py-0.5 text-[10px] font-bold text-blush-500">{line.promoLabel}</span>}
                      <span className="text-sm font-bold text-plum-800">{money(line.lineTotal)}</span>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="space-y-2 border-t border-plum-100 pt-4 text-sm">
          <div className="flex justify-between text-plum-700"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
          {totals.discount > 0 && <div className="flex justify-between font-semibold text-blush-500"><span>Descuentos</span><span>-{money(totals.discount)}</span></div>}
          <div className="flex justify-between text-plum-700"><span>Envío</span><span>{delivery === "domicilio" ? money(totals.shipping) : "Gratis (retiro)"}</span></div>
          <motion.div key={totals.total} initial={{ scale: 0.97 }} animate={{ scale: 1 }} className="flex justify-between pt-2 font-display text-2xl font-bold text-plum-900"><span>Total</span><span>{money(totals.total)}</span></motion.div>
        </div>
        {error && <p role="alert" className="rounded-2xl bg-blush-100 px-4 py-3 text-sm font-medium text-blush-500">{error}</p>}
        <button disabled={loading} className="btn-primary w-full py-4 text-base">
          {loading ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-4" />}
          {loading ? "Procesando…" : `Confirmar pedido · ${money(totals.total)}`}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-plum-500"><ShieldCheck className="size-3.5" /> Tus datos se envían de forma segura</p>
      </aside>
    </form>
  );
}

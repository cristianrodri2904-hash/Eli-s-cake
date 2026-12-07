"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, MapPin, Store } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { money, formatDate } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/icons";
import type { OrderSummary } from "@/lib/types";
import { LAST_ORDER_KEY } from "./CheckoutClient";

type Data = { summary: OrderSummary; whatsappUrl: string };

export function Confirmation({ initial, orderNumber, paid }: { initial: Data | null; orderNumber: string; paid: boolean }) {
  const clear = useCart((s) => s.clear);
  const [data, setData] = useState<Data | null>(initial);
  const [loaded, setLoaded] = useState(Boolean(initial));

  useEffect(() => {
    if (paid) clear();
    if (!initial) {
      try {
        const raw = sessionStorage.getItem(LAST_ORDER_KEY);
        const d = raw ? (JSON.parse(raw) as Data) : null;
        if (d && d.summary.orderNumber === orderNumber) setData(d);
      } catch {}
      setLoaded(true);
    }
  }, [initial, orderNumber, paid, clear]);

  const s = data?.summary;

  return (
    <div className="mx-auto max-w-3xl">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", damping: 12 }} className="mx-auto grid size-24 place-items-center rounded-full bg-gradient-to-br from-mint-200 to-mint-100 shadow-soft">
        <CheckCircle2 className="size-12 text-mint-600" />
      </motion.div>
      <div className="mt-6 text-center">
        <p className="script text-5xl text-plum-500">¡Gracias{s ? `, ${s.firstName}` : ""}!</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-plum-900">{paid ? "Pago recibido, pedido confirmado" : "Tu pedido fue registrado"}</h1>
        <p className="mt-3 text-plum-600">Número de pedido</p>
        <p className="mt-1 inline-block rounded-full bg-white px-6 py-2 font-mono text-xl font-bold tracking-wider text-plum-800 shadow-soft">{orderNumber}</p>
      </div>

      {data && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-8 rounded-[2rem] bg-gradient-to-br from-[#25D366]/15 to-mint-100 p-6 text-center ring-1 ring-[#25D366]/30">
          <p className="font-semibold text-plum-900">
            {s?.payment === "transferencia" ? "Último paso: envía el resumen y tu comprobante por WhatsApp para que confirmemos tu pedido." : "Último paso: envía el resumen por WhatsApp y coordinamos el cobro con tarjeta (POS o enlace de pago)."}
          </p>
          <a href={data.whatsappUrl} target="_blank" rel="noopener" className="btn-whatsapp mt-4 px-8 py-4 text-base">
            <WhatsAppIcon /> Enviar pedido por WhatsApp
          </a>
        </motion.div>
      )}

      {s && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass mt-8 rounded-[2rem] p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-plum-900">Resumen del pedido</h2>
          <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <div><dt className="text-plum-500">Cliente</dt><dd className="font-semibold text-plum-900">{s.firstName} {s.lastName}</dd></div>
            <div><dt className="text-plum-500">Teléfono</dt><dd className="font-semibold text-plum-900">{s.phone}</dd></div>
            <div><dt className="text-plum-500">Fecha</dt><dd className="font-semibold text-plum-900">{formatDate(s.createdAt, { dateStyle: "medium", timeStyle: "short" })}</dd></div>
            <div><dt className="text-plum-500">Pago</dt><dd className="font-semibold text-plum-900">{s.payment === "transferencia" ? "Transferencia bancaria" : "Tarjeta (POS / enlace de pago)"}</dd></div>
            <div className="sm:col-span-2">
              <dt className="text-plum-500">Entrega</dt>
              <dd className="flex items-start gap-2 font-semibold text-plum-900">
                {s.delivery === "domicilio" ? <><MapPin className="mt-0.5 size-4 shrink-0" /> {s.address}{s.addressReference ? ` (${s.addressReference})` : ""}</> : <><Store className="mt-0.5 size-4 shrink-0" /> Recoger en tienda</>}
              </dd>
            </div>
          </dl>
          <ul className="mt-6 divide-y divide-plum-100 border-y border-plum-100">
            {s.lines.map((l) => (
              <li key={l.productId + l.name} className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-plum-800"><strong>{l.quantity} ×</strong> {l.name} {l.promoLabel && <span className="ml-1 rounded-full bg-blush-100 px-2 py-0.5 text-[10px] font-bold text-blush-500">{l.promoLabel}</span>}</span>
                <span className="font-semibold text-plum-900">{money(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between text-plum-700"><span>Subtotal</span><span>{money(s.subtotal)}</span></div>
            {s.discount > 0 && <div className="flex justify-between text-blush-500"><span>Descuentos</span><span>-{money(s.discount)}</span></div>}
            <div className="flex justify-between text-plum-700"><span>Envío</span><span>{money(s.shipping)}</span></div>
            <div className="flex justify-between pt-2 font-display text-2xl font-bold text-plum-900"><span>Total</span><span>{money(s.total)}</span></div>
          </div>
        </motion.div>
      )}

      {loaded && !s && <p className="glass mt-8 rounded-3xl p-6 text-center text-plum-700">Guarda tu número de pedido. Si tienes dudas, escríbenos por WhatsApp.</p>}

      <div className="mt-10 text-center">
        <Link href="/tienda" className="btn-ghost px-8">Seguir comprando</Link>
      </div>
    </div>
  );
}

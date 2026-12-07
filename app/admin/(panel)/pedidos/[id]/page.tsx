import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Phone, Store } from "lucide-react";
import { Badge, ORDER_STATUS, PAYMENT_STATUS } from "@/components/admin/labels";
import { OrderControls, ProofButton } from "@/components/admin/OrderControls";
import { WhatsAppIcon } from "@/components/ui/icons";
import { adminOrder } from "@/lib/server/admin-data";
import { getAdminPath, requireAdmin } from "@/lib/auth";
import { formatDate, money } from "@/lib/format";

export default async function PedidoDetalle({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const o = await adminOrder(id);
  if (!o) notFound();
  const phone = o.phone.replace(/\D/g, "");
  const wa = `https://wa.me/${phone.length === 8 ? "504" + phone : phone}?text=${encodeURIComponent(`¡Hola ${o.first_name}! Te escribimos de Eli's Cakes sobre tu pedido ${o.order_number} 🧁`)}`;

  return (
    <>
      <Link href={`${getAdminPath()}/pedidos`} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-plum-600 hover:text-plum-900"><ArrowLeft className="size-4" /> Pedidos</Link>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-2xl font-bold text-plum-900">{o.order_number}</h1>
        <Badge map={ORDER_STATUS} value={o.status} />
        <Badge map={PAYMENT_STATUS} value={o.payment_status} />
        <span className="text-sm text-plum-500">{formatDate(o.created_at, { dateStyle: "full", timeStyle: "short" })}</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-3xl bg-white p-6 shadow-soft">
            <h2 className="mb-4 font-display text-xl font-bold text-plum-900">Productos</h2>
            <ul className="divide-y divide-plum-50">
              {o.order_items?.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 py-3 text-sm">
                  <span><strong>{i.quantity} ×</strong> {i.name} <span className="text-plum-400">({money(i.unit_price)} c/u)</span> {i.promo_label && <span className="ml-1 rounded-full bg-blush-100 px-2 py-0.5 text-[10px] font-bold text-blush-500">{i.promo_label}</span>}</span>
                  <span className="font-semibold">{money(i.line_total)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-plum-100 pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between text-blush-500"><dt>Descuentos</dt><dd>-{money(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Envío</dt><dd>{money(o.shipping)}</dd></div>
              <div className="flex justify-between pt-2 font-display text-xl font-bold"><dt>Total</dt><dd>{money(o.total)}</dd></div>
            </dl>
          </section>
          <section className="rounded-3xl bg-white p-6 shadow-soft">
            <h2 className="mb-4 font-display text-xl font-bold text-plum-900">Cliente y entrega</h2>
            <p className="font-semibold text-plum-900">{o.first_name} {o.last_name}</p>
            <p className="flex items-center gap-2 text-sm text-plum-700"><Phone className="size-4" /> {o.phone}</p>
            {o.email && <p className="text-sm text-plum-700">{o.email}</p>}
            <div className="mt-4 rounded-2xl bg-plum-50 p-4 text-sm text-plum-800">
              {o.delivery_method === "domicilio" ? (
                <>
                  <p className="flex items-start gap-2 font-semibold"><MapPin className="mt-0.5 size-4 shrink-0" /> {o.address}</p>
                  {o.address_reference && <p className="ml-6 text-plum-600">Ref.: {o.address_reference}</p>}
                  {o.lat != null && <a className="ml-6 mt-1 inline-block font-semibold text-plum-600 underline" href={`https://www.google.com/maps?q=${o.lat},${o.lng}`} target="_blank" rel="noopener">Abrir en Google Maps</a>}
                </>
              ) : (
                <p className="flex items-center gap-2 font-semibold"><Store className="size-4" /> Recoge en tienda</p>
              )}
            </div>
            {o.notes && <p className="mt-4 rounded-2xl bg-butter-100 p-4 text-sm text-plum-800"><strong>Notas:</strong> {o.notes}</p>}
          </section>
        </div>
        <aside className="space-y-4">
          <section className="rounded-3xl bg-white p-6 shadow-soft">
            <h2 className="mb-4 font-display text-xl font-bold text-plum-900">Gestión</h2>
            <OrderControls id={o.id} status={o.status} paymentStatus={o.payment_status} />
          </section>
          <section className="space-y-3 rounded-3xl bg-white p-6 shadow-soft">
            <p className="text-sm text-plum-700">Pago: <strong>{o.payment_method === "tarjeta" ? "Tarjeta (POS / enlace de pago)" : "Transferencia bancaria"}</strong></p>
            {o.proof_path && <ProofButton path={o.proof_path} />}
            <a href={wa} target="_blank" rel="noopener" className="btn-whatsapp w-full"><WhatsAppIcon /> Escribir al cliente</a>
          </section>
        </aside>
      </div>
    </>
  );
}

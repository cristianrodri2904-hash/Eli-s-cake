import Link from "next/link";
import { Landmark, CreditCard, Store, Truck } from "lucide-react";
import { PageTitle } from "@/components/admin/AdminShell";
import { Badge, ORDER_STATUS, PAYMENT_STATUS } from "@/components/admin/labels";
import { adminOrders } from "@/lib/server/admin-data";
import { getAdminPath, requireAdmin } from "@/lib/auth";
import { formatDate, money } from "@/lib/format";

export default async function PedidosPage({ searchParams }: { searchParams: Promise<{ estado?: string; q?: string }> }) {
  await requireAdmin();
  const { estado = "todos", q = "" } = await searchParams;
  const base = getAdminPath();
  const orders = await adminOrders({ status: estado, q });
  return (
    <>
      <PageTitle title="Pedidos" subtitle={`${orders.length} resultados`} />
      <form className="mb-6 flex flex-wrap gap-3">
        <input name="q" defaultValue={q} placeholder="N.º de pedido, nombre o teléfono" className="input flex-1 sm:max-w-sm" />
        <select name="estado" defaultValue={estado} className="input w-auto">
          <option value="todos">Todos los estados</option>
          {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <button className="btn-primary">Filtrar</button>
      </form>
      <div className="overflow-x-auto rounded-3xl bg-white shadow-soft">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-plum-50 text-left text-xs uppercase tracking-wider text-plum-500">
            <tr><th className="px-4 py-3">Pedido</th><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Entrega / pago</th><th className="px-4 py-3">Estado</th><th className="px-4 py-3 text-right">Total</th></tr>
          </thead>
          <tbody className="divide-y divide-plum-50">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-plum-50/60">
                <td className="px-4 py-3">
                  <Link href={`${base}/pedidos/${o.id}`} className="font-mono font-bold text-plum-800 hover:underline">{o.order_number}</Link>
                  <p className="text-xs text-plum-400">{formatDate(o.created_at, { dateStyle: "short", timeStyle: "short" })}</p>
                </td>
                <td className="px-4 py-3"><p className="font-semibold text-plum-900">{o.first_name} {o.last_name}</p><p className="text-xs text-plum-500">{o.phone}</p></td>
                <td className="px-4 py-3 text-plum-700">
                  <span className="flex items-center gap-1.5">{o.delivery_method === "domicilio" ? <Truck className="size-3.5" /> : <Store className="size-3.5" />}{o.delivery_method === "domicilio" ? "Domicilio" : "Recoger"}</span>
                  <span className="flex items-center gap-1.5 text-xs text-plum-500">{o.payment_method === "tarjeta" ? <CreditCard className="size-3.5" /> : <Landmark className="size-3.5" />}{o.payment_method === "tarjeta" ? "Tarjeta" : "Transferencia"}</span>
                </td>
                <td className="space-x-1 px-4 py-3"><Badge map={ORDER_STATUS} value={o.status} /> <Badge map={PAYMENT_STATUS} value={o.payment_status} /></td>
                <td className="px-4 py-3 text-right font-bold text-plum-900">{money(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="py-12 text-center text-plum-500">No hay pedidos.</p>}
      </div>
    </>
  );
}

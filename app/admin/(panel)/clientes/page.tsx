import { PageTitle } from "@/components/admin/AdminShell";
import { adminCustomers } from "@/lib/server/admin-data";
import { requireAdmin } from "@/lib/auth";
import { formatDate, money } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/icons";

export default async function ClientesPage() {
  await requireAdmin();
  const customers = await adminCustomers();
  return (
    <>
      <PageTitle title="Clientes" subtitle={`${customers.length} clientes registrados por sus pedidos`} />
      <div className="overflow-x-auto rounded-3xl bg-white shadow-soft">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="bg-plum-50 text-left text-xs uppercase tracking-wider text-plum-500">
            <tr><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Contacto</th><th className="px-4 py-3 text-center">Pedidos</th><th className="px-4 py-3 text-right">Total comprado</th><th className="px-4 py-3">Último pedido</th></tr>
          </thead>
          <tbody className="divide-y divide-plum-50">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-plum-50/60">
                <td className="px-4 py-3 font-semibold text-plum-900">{c.first_name} {c.last_name}</td>
                <td className="px-4 py-3">
                  <a href={`https://wa.me/${c.phone.length === 8 ? "504" + c.phone : c.phone}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-plum-700 hover:text-[#128C4A]"><WhatsAppIcon className="size-4" /> {c.phone}</a>
                  {c.email && <p className="text-xs text-plum-500">{c.email}</p>}
                </td>
                <td className="px-4 py-3 text-center font-bold">{c.orders_count}</td>
                <td className="px-4 py-3 text-right font-semibold">{money(Number(c.total_spent))}</td>
                <td className="px-4 py-3 text-plum-600">{c.last_order_at ? formatDate(c.last_order_at) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {customers.length === 0 && <p className="py-12 text-center text-plum-500">Aún no hay clientes.</p>}
      </div>
    </>
  );
}

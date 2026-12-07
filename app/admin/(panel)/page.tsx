import Link from "next/link";
import { ArrowRight, Banknote, MessageSquareQuote, Package, ShoppingBag, Users, Clock } from "lucide-react";
import { PageTitle } from "@/components/admin/AdminShell";
import { Badge, ORDER_STATUS, PAYMENT_STATUS } from "@/components/admin/labels";
import { adminOrders, adminStats } from "@/lib/server/admin-data";
import { getAdminPath, requireAdmin } from "@/lib/auth";
import { formatDate, money } from "@/lib/format";

export default async function Dashboard() {
  await requireAdmin();
  const base = getAdminPath();
  const [stats, recent] = await Promise.all([adminStats(), adminOrders({ limit: 8 })]);
  const cards = [
    { label: "Ventas (30 días)", value: money(stats.revenue30), icon: Banknote, cls: "from-plum-700 to-plum-500 text-white" },
    { label: "Pedidos (30 días)", value: stats.orders30, icon: ShoppingBag, cls: "from-blush-200 to-blush-100" },
    { label: "Pedidos nuevos", value: stats.pending, icon: Clock, cls: "from-butter-100 to-peach-100" },
    { label: "Cotizaciones nuevas", value: stats.newQuotes, icon: MessageSquareQuote, cls: "from-mint-200 to-mint-100" },
    { label: "Productos", value: stats.products, icon: Package, cls: "from-plum-100 to-white" },
    { label: "Clientes", value: stats.customers, icon: Users, cls: "from-plum-100 to-white" },
  ];
  return (
    <>
      <PageTitle title="¡Hola de nuevo! 🧁" subtitle="Así va tu repostería" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className={`rounded-3xl bg-gradient-to-br p-5 shadow-soft ${c.cls}`}>
            <c.icon className="size-5 opacity-70" />
            <p className="mt-3 font-display text-3xl font-bold">{c.value}</p>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-70">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 rounded-3xl bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-plum-900">Pedidos recientes</h2>
          <Link href={`${base}/pedidos`} className="flex items-center gap-1 text-sm font-semibold text-plum-600 hover:text-plum-900">Ver todos <ArrowRight className="size-4" /></Link>
        </div>
        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-plum-500">Aún no hay pedidos.</p>
        ) : (
          <ul className="divide-y divide-plum-50">
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`${base}/pedidos/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-2 py-3 hover:bg-plum-50">
                  <div>
                    <p className="font-mono text-sm font-bold text-plum-800">{o.order_number}</p>
                    <p className="text-xs text-plum-500">{o.first_name} {o.last_name} · {formatDate(o.created_at, { dateStyle: "short", timeStyle: "short" })}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge map={ORDER_STATUS} value={o.status} />
                    <Badge map={PAYMENT_STATUS} value={o.payment_status} />
                    <span className="w-24 text-right font-bold text-plum-900">{money(o.total)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

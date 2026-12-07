import { PageTitle } from "@/components/admin/AdminShell";
import { QuoteStatus } from "@/components/admin/QuoteStatus";
import { adminQuotes } from "@/lib/server/admin-data";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/icons";

export default async function CotizacionesPage() {
  await requireAdmin();
  const quotes = await adminQuotes();
  return (
    <>
      <PageTitle title="Cotizaciones de pasteles" subtitle="Solicitudes enviadas desde la tienda" />
      <div className="grid gap-4 md:grid-cols-2">
        {quotes.map((q) => {
          const phone = q.phone.replace(/\D/g, "");
          return (
            <article key={q.id} className="rounded-3xl bg-white p-5 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-plum-400">{formatDate(q.created_at, { dateStyle: "medium", timeStyle: "short" })}</p>
                  <h3 className="font-display text-lg font-bold text-plum-900">{q.product_name}</h3>
                </div>
                <QuoteStatus id={q.id} value={q.status} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div><dt className="text-xs text-plum-500">Cliente</dt><dd className="font-semibold">{q.first_name} {q.last_name}</dd></div>
                <div><dt className="text-xs text-plum-500">Evento</dt><dd className="font-semibold">{q.event_date ? formatDate(q.event_date, { dateStyle: "long" }) : "—"}</dd></div>
                <div><dt className="text-xs text-plum-500">Porciones</dt><dd>{q.portions || "—"}</dd></div>
                <div><dt className="text-xs text-plum-500">Sabor</dt><dd>{q.flavor || "—"}</dd></div>
              </dl>
              {q.message && <p className="mt-3 rounded-2xl bg-plum-50 p-3 text-sm text-plum-800">{q.message}</p>}
              <a href={`https://wa.me/${phone.length === 8 ? "504" + phone : phone}?text=${encodeURIComponent(`¡Hola ${q.first_name}! Te compartimos la cotización de tu pastel «${q.product_name}» 🎂`)}`} target="_blank" rel="noopener" className="btn-whatsapp mt-4 w-full"><WhatsAppIcon /> Responder ({q.phone})</a>
            </article>
          );
        })}
      </div>
      {quotes.length === 0 && <p className="py-12 text-center text-plum-500">Aún no hay cotizaciones.</p>}
    </>
  );
}

"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, X } from "lucide-react";
import { useStore } from "@/components/site/StoreProvider";
import { ProductImage } from "./ProductImage";
import { WhatsAppIcon } from "@/components/ui/icons";

export function QuoteModal() {
  const { quoteProduct: p, openQuote } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!p) return;
    setError("");
    const k = (e: KeyboardEvent) => e.key === "Escape" && openQuote(null);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [p, openQuote]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!p) return;
    setLoading(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const body = Object.fromEntries(f.entries());
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, productId: p.id, productName: p.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo enviar la cotización");
      openQuote(null);
      window.location.href = data.whatsappUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <AnimatePresence>
      {p && (
        <motion.div data-lenis-prevent className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-plum-950/50 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => openQuote(null)}>
          <motion.div
            role="dialog"
            aria-modal
            aria-label={`Cotizar ${p.name}`}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: "spring", damping: 26, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong relative grid w-full max-w-3xl overflow-hidden rounded-[2rem] md:grid-cols-[1fr_1.3fr]"
          >
            <button onClick={() => openQuote(null)} className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white/80 hover:bg-white" aria-label="Cerrar">
              <X className="size-5" />
            </button>
            <ProductImage src={p.image_url} alt={p.name} className="hidden min-h-full md:block" zoom={false} sizes="400px" />
            <form onSubmit={submit} className="space-y-4 p-6 sm:p-8">
              <div>
                <p className="script text-3xl text-plum-500">Cotiza tu pastel</p>
                <h2 className="font-display text-2xl font-bold text-plum-900">{p.name}</h2>
                <p className="mt-1 text-sm text-plum-600">Cuéntanos los detalles y te responderemos por WhatsApp con tu cotización personalizada.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="label" htmlFor="q-fn">Nombre</label><input id="q-fn" name="firstName" required maxLength={60} className="input" autoComplete="given-name" /></div>
                <div><label className="label" htmlFor="q-ln">Apellido</label><input id="q-ln" name="lastName" required maxLength={60} className="input" autoComplete="family-name" /></div>
                <div><label className="label" htmlFor="q-ph">Teléfono</label><input id="q-ph" name="phone" required inputMode="tel" pattern="[0-9+\-\s]{8,16}" placeholder="9999-9999" className="input" autoComplete="tel" /></div>
                <div><label className="label" htmlFor="q-dt">Fecha del evento</label><input id="q-dt" name="eventDate" type="date" min={today} className="input" /></div>
                <div><label className="label" htmlFor="q-po">Porciones</label><input id="q-po" name="portions" maxLength={40} placeholder="Ej. 20 personas" className="input" /></div>
                <div><label className="label" htmlFor="q-fl">Sabor / relleno</label><input id="q-fl" name="flavor" maxLength={80} placeholder="Ej. Vainilla con fresa" className="input" /></div>
              </div>
              <div><label className="label" htmlFor="q-ms">Detalles o ideas</label><textarea id="q-ms" name="message" rows={3} maxLength={800} placeholder="Colores, temática, dedicatoria…" className="input resize-none" /></div>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              {error && <p className="rounded-2xl bg-blush-100 px-4 py-2 text-sm text-blush-500">{error}</p>}
              <button disabled={loading} className="btn-whatsapp w-full py-4">
                {loading ? <Loader2 className="size-5 animate-spin" /> : <WhatsAppIcon />} Enviar cotización por WhatsApp
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

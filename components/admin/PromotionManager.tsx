"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Modal, Toggle, ImageField } from "./Modal";
import { DISCOUNTS, THEMES } from "./labels";
import { deletePromotion, savePromotion } from "@/app/admin/actions";
import { isPromoLive, isPromoUpcoming } from "@/lib/pricing";
import { formatDate } from "@/lib/format";
import type { Promotion } from "@/lib/types";

export function PromotionManager({ promotions, products }: { promotions: Promotion[]; products: { id: string; name: string }[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Promotion | "new" | null>(null);
  const [error, setError] = useState("");
  const [dtype, setDtype] = useState("ninguno");
  const [pending, start] = useTransition();
  const p = editing && editing !== "new" ? editing : null;

  const open = (x: Promotion | "new") => {
    setError("");
    setDtype(x === "new" ? "ninguno" : x.discount_type);
    setEditing(x);
  };
  const state = (x: Promotion) =>
    !x.is_active ? ["Inactiva", "bg-zinc-100 text-zinc-500"] : isPromoLive(x) ? ["Vigente", "bg-emerald-100 text-emerald-700"] : isPromoUpcoming(x) ? ["Programada", "bg-sky-100 text-sky-700"] : ["Finalizada", "bg-zinc-100 text-zinc-500"];

  return (
    <>
      <div className="mb-6 flex justify-end"><button onClick={() => open("new")} className="btn-primary"><Plus className="size-4" /> Nueva promoción</button></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {promotions.map((x) => {
          const [label, cls] = state(x);
          return (
            <div key={x.id} className="overflow-hidden rounded-3xl bg-white shadow-soft">
              <div className="relative h-36 bg-plum-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {x.image_url && <img src={x.image_url} alt="" className="size-full object-cover" />}
                {x.badge && <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-plum-800 shadow">{x.badge}</span>}
                <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold ${cls}`}>{label}</span>
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-plum-400">{THEMES[x.theme]} · {DISCOUNTS[x.discount_type]}</p>
                <h3 className="font-display text-lg font-bold text-plum-900">{x.title}</h3>
                <p className="text-xs text-plum-500">{x.starts_at || x.ends_at ? `${x.starts_at ? formatDate(x.starts_at) : "…"} → ${x.ends_at ? formatDate(x.ends_at) : "sin fin"}` : "Sin fecha límite"}</p>
                <div className="mt-3 flex gap-1">
                  <button onClick={() => open(x)} className="rounded-xl p-2 text-plum-600 hover:bg-plum-50" title="Editar"><Pencil className="size-4" /></button>
                  <button title="Eliminar" onClick={() => confirm(`¿Eliminar «${x.title}»?`) && start(async () => { const r = await deletePromotion(x.id); if (!r.ok) alert(r.error); router.refresh(); })} className="ml-auto rounded-xl p-2 text-rose-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="size-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {promotions.length === 0 && <p className="py-12 text-center text-plum-500">Aún no hay promociones.</p>}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={p ? "Editar promoción" : "Nueva promoción"} wide>
        <form
          key={p?.id ?? "new"}
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            start(async () => {
              const r = await savePromotion(fd);
              if (!r.ok) return setError(r.error || "Error");
              setEditing(null);
              router.refresh();
            });
          }}
        >
          {p && <input type="hidden" name="id" value={p.id} />}
          <div><label className="label">Título</label><input name="title" required defaultValue={p?.title} className="input" maxLength={80} /></div>
          <div><label className="label">Subtítulo</label><input name="subtitle" defaultValue={p?.subtitle ?? ""} className="input" maxLength={60} placeholder="Ej. 14 de febrero" /></div>
          <div className="sm:col-span-2"><label className="label">Descripción</label><textarea name="description" rows={2} defaultValue={p?.description ?? ""} className="input resize-none" maxLength={400} /></div>
          <div>
            <label className="label">Temática / evento</label>
            <select name="theme" defaultValue={p?.theme ?? "general"} className="input">{Object.entries(THEMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </div>
          <div><label className="label">Etiqueta (badge)</label><input name="badge" defaultValue={p?.badge ?? ""} className="input" maxLength={16} placeholder="-20% · 2x1 · Regalo" /></div>
          <div>
            <label className="label">Tipo de descuento</label>
            <select name="discount_type" value={dtype} onChange={(e) => setDtype(e.target.value)} className="input">{Object.entries(DISCOUNTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </div>
          <div>
            <label className="label">{dtype === "porcentaje" ? "Porcentaje (%)" : dtype === "monto" ? "Monto (L)" : "Valor"}</label>
            <input name="discount_value" type="number" min={0} step="0.01" defaultValue={p?.discount_value ?? 0} disabled={dtype === "ninguno" || dtype === "2x1"} className="input disabled:opacity-50" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Producto al que aplica</label>
            <select name="product_id" defaultValue={p?.product_id ?? ""} className="input">
              <option value="">— Ninguno (promoción informativa) —</option>
              {products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            <p className="mt-1 text-xs text-plum-500">El descuento se aplica automáticamente en el carrito y se recalcula en el servidor.</p>
          </div>
          <div><label className="label">Inicio</label><input name="starts_at" type="date" defaultValue={p?.starts_at ?? ""} className="input" /></div>
          <div><label className="label">Fin</label><input name="ends_at" type="date" defaultValue={p?.ends_at ?? ""} className="input" /></div>
          <div className="sm:col-span-2"><ImageField current={p?.image_url} /></div>
          <div><label className="label">Orden</label><input name="sort_order" type="number" min={0} defaultValue={p?.sort_order ?? 0} className="input" /></div>
          <div className="flex items-end"><Toggle name="is_active" label="Activa" defaultChecked={p?.is_active ?? true} /></div>
          {error && <p className="rounded-2xl bg-rose-50 px-4 py-2 text-sm text-rose-600 sm:col-span-2">{error}</p>}
          <div className="flex justify-end gap-3 sm:col-span-2"><button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancelar</button><button disabled={pending} className="btn-primary">{pending && <Loader2 className="size-4 animate-spin" />} Guardar</button></div>
        </form>
      </Modal>
    </>
  );
}

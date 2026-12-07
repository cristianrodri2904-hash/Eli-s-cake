"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Eye, EyeOff, Loader2, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import clsx from "clsx";
import { Modal, Toggle, ImageField } from "./Modal";
import { deleteProduct, saveProduct, toggleProduct } from "@/app/admin/actions";
import { money } from "@/lib/format";
import type { AdminProduct } from "@/lib/server/admin-data";
import type { Category } from "@/lib/types";

export function ProductManager({ products, categories }: { products: AdminProduct[]; categories: Category[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
  const [filter, setFilter] = useState("todas");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [quoteOnly, setQuoteOnly] = useState(false);

  const list = useMemo(
    () => products.filter((p) => (filter === "todas" || p.category_id === filter) && p.name.toLowerCase().includes(q.toLowerCase())),
    [products, filter, q]
  );

  const open = (p: AdminProduct | "new") => {
    setError("");
    setQuoteOnly(p !== "new" && p.is_quote_only);
    setEditing(p);
  };

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) {
        setError(r.error || "Error");
        if (!editing) alert(r.error);
        return;
      }
      after?.();
      router.refresh();
    });

  const p = editing && editing !== "new" ? editing : null;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-plum-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto" className="input pl-11" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input w-auto">
          <option value="todas">Todas las categorías</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button onClick={() => open("new")} className="btn-primary ml-auto"><Plus className="size-4" /> Nuevo producto</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((prod) => (
          <div key={prod.id} className={clsx("flex gap-4 rounded-3xl bg-white p-4 shadow-soft transition", !prod.is_active && "opacity-60")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={prod.image_url || "/images/logo-256.png"} alt="" className="size-24 shrink-0 rounded-2xl bg-plum-50 object-contain" />
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-plum-400">{prod.category?.name}</p>
              <p className="line-clamp-2 font-semibold text-plum-900">{prod.name}</p>
              <p className="text-sm font-bold text-plum-700">{prod.is_quote_only ? "Cotización" : money(prod.price ?? 0)}</p>
              <div className="mt-auto flex gap-1 pt-2">
                <button title="Editar" onClick={() => open(prod)} className="rounded-xl p-2 text-plum-600 hover:bg-plum-50"><Pencil className="size-4" /></button>
                <button title={prod.is_featured ? "Quitar de destacados" : "Destacar"} onClick={() => run(() => toggleProduct(prod.id, "is_featured", !prod.is_featured))} className={clsx("rounded-xl p-2 hover:bg-plum-50", prod.is_featured ? "text-amber-500" : "text-plum-300")}><Star className={clsx("size-4", prod.is_featured && "fill-current")} /></button>
                <button title={prod.is_active ? "Ocultar de la tienda" : "Mostrar en la tienda"} onClick={() => run(() => toggleProduct(prod.id, "is_active", !prod.is_active))} className="rounded-xl p-2 text-plum-600 hover:bg-plum-50">{prod.is_active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}</button>
                <button title="Eliminar" onClick={() => confirm(`¿Eliminar «${prod.name}»? Esta acción no se puede deshacer.`) && run(() => deleteProduct(prod.id))} className="ml-auto rounded-xl p-2 text-rose-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="size-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="py-12 text-center text-plum-500">No hay productos.</p>}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={p ? "Editar producto" : "Nuevo producto"} wide>
        <form
          key={p?.id ?? "new"}
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            run(() => saveProduct(fd), () => setEditing(null));
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          {p && <input type="hidden" name="id" value={p.id} />}
          <div className="sm:col-span-2"><label className="label">Nombre</label><input name="name" required defaultValue={p?.name} className="input" maxLength={120} /></div>
          <div className="sm:col-span-2"><label className="label">Descripción</label><textarea name="description" rows={3} defaultValue={p?.description ?? ""} className="input resize-none" maxLength={600} /></div>
          <div>
            <label className="label">Categoría</label>
            <select name="category_id" required defaultValue={p?.category_id ?? categories[0]?.id} className="input">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Precio (L)</label>
            <input name="price" type="number" min={0} step="0.01" defaultValue={p?.price ?? ""} disabled={quoteOnly} className="input disabled:opacity-50" placeholder={quoteOnly ? "Sin precio" : "0.00"} />
          </div>
          <div className="sm:col-span-2"><ImageField current={p?.image_url} /></div>
          <div><label className="label">Orden</label><input name="sort_order" type="number" min={0} defaultValue={p?.sort_order ?? 0} className="input" /></div>
          <div className="flex flex-col justify-end gap-3">
            <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-plum-800">
              <input type="checkbox" name="is_quote_only" checked={quoteOnly} onChange={(e) => setQuoteOnly(e.target.checked)} className="size-4 accent-plum-600" /> Solo cotización (sin precio)
            </label>
          </div>
          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <Toggle name="is_active" label="Visible en la tienda" defaultChecked={p?.is_active ?? true} />
            <Toggle name="is_featured" label="Destacado en inicio" defaultChecked={p?.is_featured ?? false} />
          </div>
          {error && <p className="rounded-2xl bg-rose-50 px-4 py-2 text-sm text-rose-600 sm:col-span-2">{error}</p>}
          <div className="flex justify-end gap-3 sm:col-span-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancelar</button>
            <button disabled={pending} className="btn-primary">{pending && <Loader2 className="size-4 animate-spin" />} Guardar</button>
          </div>
        </form>
      </Modal>
    </>
  );
}

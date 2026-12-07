"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Modal, Toggle, ImageField } from "./Modal";
import { deleteCategory, saveCategory } from "@/app/admin/actions";
import type { Category } from "@/lib/types";

export function CategoryManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const c = editing && editing !== "new" ? editing : null;

  return (
    <>
      <div className="mb-6 flex justify-end"><button onClick={() => { setError(""); setEditing("new"); }} className="btn-primary"><Plus className="size-4" /> Nueva categoría</button></div>
      <div className="grid gap-4 md:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.id} className={`overflow-hidden rounded-3xl bg-white shadow-soft ${cat.is_active ? "" : "opacity-60"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cat.image_url || "/images/logo-256.png"} alt="" className="h-40 w-full bg-plum-50 object-cover" />
            <div className="p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-plum-900">{cat.name}</h3>
                <span className="text-xs font-semibold text-plum-500">{counts[cat.id] ?? 0} productos</span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-plum-600">{cat.description}</p>
              <div className="mt-3 flex gap-1">
                <button onClick={() => { setError(""); setEditing(cat); }} className="rounded-xl p-2 text-plum-600 hover:bg-plum-50" title="Editar"><Pencil className="size-4" /></button>
                <button
                  title="Eliminar"
                  onClick={() =>
                    confirm(`¿Eliminar la categoría «${cat.name}»?`) &&
                    start(async () => {
                      const r = await deleteCategory(cat.id);
                      if (!r.ok) alert(r.error);
                      router.refresh();
                    })
                  }
                  className="ml-auto rounded-xl p-2 text-rose-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={c ? "Editar categoría" : "Nueva categoría"}>
        <form
          key={c?.id ?? "new"}
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            start(async () => {
              const r = await saveCategory(fd);
              if (!r.ok) return setError(r.error || "Error");
              setEditing(null);
              router.refresh();
            });
          }}
        >
          {c && <input type="hidden" name="id" value={c.id} />}
          <div><label className="label">Nombre</label><input name="name" required defaultValue={c?.name} className="input" maxLength={60} /></div>
          <div><label className="label">Descripción</label><textarea name="description" rows={2} defaultValue={c?.description ?? ""} className="input resize-none" maxLength={300} /></div>
          <ImageField current={c?.image_url} />
          <div className="grid grid-cols-2 items-end gap-4">
            <div><label className="label">Orden</label><input name="sort_order" type="number" min={0} defaultValue={c?.sort_order ?? 0} className="input" /></div>
            <Toggle name="is_active" label="Visible" defaultChecked={c?.is_active ?? true} />
          </div>
          {error && <p className="rounded-2xl bg-rose-50 px-4 py-2 text-sm text-rose-600">{error}</p>}
          <div className="flex justify-end gap-3"><button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancelar</button><button disabled={pending} className="btn-primary">{pending && <Loader2 className="size-4 animate-spin" />} Guardar</button></div>
        </form>
      </Modal>
    </>
  );
}

"use client";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-plum-950/40 p-4 backdrop-blur-sm sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div role="dialog" aria-modal aria-label={title} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onMouseDown={(e) => e.stopPropagation()} className={`relative my-8 w-full rounded-3xl bg-white p-6 shadow-2xl ${wide ? "max-w-3xl" : "max-w-xl"}`}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-plum-900">{title}</h2>
              <button onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-plum-50" aria-label="Cerrar"><X className="size-5" /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Toggle({ name, defaultChecked, label }: { name: string; defaultChecked?: boolean; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-plum-800">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="relative h-6 w-11 rounded-full bg-plum-200 transition peer-checked:bg-plum-600 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
      {label}
    </label>
  );
}

export function ImageField({ current, name = "image" }: { current?: string | null; name?: string }) {
  return (
    <div>
      <span className="label">Fotografía</span>
      <div className="flex items-center gap-4">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current} alt="" className="size-20 rounded-2xl bg-plum-50 object-contain ring-1 ring-plum-100" />
        ) : (
          <span className="grid size-20 place-items-center rounded-2xl bg-plum-50 text-xs text-plum-400">Sin foto</span>
        )}
        <input type="file" name={name} accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full text-sm text-plum-700 file:mr-3 file:rounded-full file:border-0 file:bg-plum-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-plum-700 hover:file:bg-plum-200" />
      </div>
      <input type="hidden" name="image_url" value={current ?? ""} />
      <p className="mt-1 text-xs text-plum-500">JPG, PNG, WEBP o AVIF · máx. 5 MB. Deja vacío para conservar la actual.</p>
    </div>
  );
}

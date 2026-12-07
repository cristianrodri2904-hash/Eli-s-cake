"use client";
import { Minus, Plus } from "lucide-react";

export function QtyControl({ value, onChange, size = "md" }: { value: number; onChange: (n: number) => void; size?: "sm" | "md" }) {
  const s = size === "sm" ? "size-8" : "size-9";
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-white/80 p-1 ring-1 ring-plum-200">
      <button type="button" onClick={() => onChange(value - 1)} className={`${s} grid place-items-center rounded-full text-plum-700 transition hover:bg-plum-100`} aria-label="Disminuir cantidad">
        <Minus className="size-4" />
      </button>
      <span className="min-w-7 text-center text-sm font-bold tabular-nums text-plum-900" aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} className={`${s} grid place-items-center rounded-full text-plum-700 transition hover:bg-plum-100`} aria-label="Aumentar cantidad">
        <Plus className="size-4" />
      </button>
    </div>
  );
}

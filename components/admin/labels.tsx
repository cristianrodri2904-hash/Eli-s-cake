export const ORDER_STATUS: Record<string, { label: string; cls: string }> = {
  nuevo: { label: "Nuevo", cls: "bg-blush-100 text-blush-500" },
  confirmado: { label: "Confirmado", cls: "bg-plum-100 text-plum-700" },
  en_preparacion: { label: "En preparación", cls: "bg-butter-100 text-amber-700" },
  listo: { label: "Listo", cls: "bg-mint-100 text-mint-600" },
  en_camino: { label: "En camino", cls: "bg-sky-100 text-sky-700" },
  entregado: { label: "Entregado", cls: "bg-emerald-100 text-emerald-700" },
  cancelado: { label: "Cancelado", cls: "bg-zinc-100 text-zinc-500" },
};
export const PAYMENT_STATUS: Record<string, { label: string; cls: string }> = {
  pendiente: { label: "Pago pendiente", cls: "bg-amber-100 text-amber-700" },
  pagado: { label: "Pagado", cls: "bg-emerald-100 text-emerald-700" },
  fallido: { label: "Fallido", cls: "bg-rose-100 text-rose-600" },
  reembolsado: { label: "Reembolsado", cls: "bg-zinc-100 text-zinc-600" },
};
export const QUOTE_STATUS: Record<string, { label: string; cls: string }> = {
  nueva: { label: "Nueva", cls: "bg-blush-100 text-blush-500" },
  respondida: { label: "Respondida", cls: "bg-plum-100 text-plum-700" },
  aceptada: { label: "Aceptada", cls: "bg-emerald-100 text-emerald-700" },
  descartada: { label: "Descartada", cls: "bg-zinc-100 text-zinc-500" },
};
export const THEMES: Record<string, string> = {
  general: "General",
  navidad: "Navidad",
  sanvalentin: "San Valentín",
  madre: "Día de la Madre",
  padre: "Día del Padre",
  cumpleanos: "Cumpleaños",
  temporada: "Temporada",
};
export const DISCOUNTS: Record<string, string> = { ninguno: "Sin descuento (informativa)", porcentaje: "Porcentaje (%)", monto: "Monto fijo (L) por unidad", "2x1": "2x1" };

export function Badge({ map, value }: { map: Record<string, { label: string; cls: string }>; value: string }) {
  const m = map[value] ?? { label: value, cls: "bg-zinc-100 text-zinc-600" };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${m.cls}`}>{m.label}</span>;
}

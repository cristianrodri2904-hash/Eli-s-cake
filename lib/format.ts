const fmt = new Intl.NumberFormat("es-HN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money = (n: number) => `L ${fmt.format(Number.isFinite(n) ? n : 0)}`;

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const formatDate = (iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) => {
  if (!iso) return "";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00`) : new Date(iso);
  return new Intl.DateTimeFormat("es-HN", { timeZone: "America/Tegucigalpa", ...opts }).format(d);
};

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);

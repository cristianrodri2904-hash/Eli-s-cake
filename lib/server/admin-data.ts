import "server-only";
import { createServiceClient } from "@/lib/supabase/admin";
import type { Category, Promotion } from "@/lib/types";

export type AdminProduct = {
  id: string;
  slug: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number | null;
  is_quote_only: boolean;
  image_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  category: { name: string; slug: string } | null;
};

export type AdminOrder = {
  id: string;
  order_number: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string | null;
  delivery_method: "recoger" | "domicilio";
  address: string | null;
  address_reference: string | null;
  lat: number | null;
  lng: number | null;
  payment_method: "transferencia" | "tarjeta";
  payment_status: string;
  status: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  notes: string | null;
  proof_path: string | null;
  created_at: string;
  customer_id: string | null;
  order_items?: { id: string; name: string; unit_price: number; quantity: number; discount: number; line_total: number; promo_label: string | null }[];
};

const num = <T extends Record<string, unknown>>(r: T, keys: (keyof T)[]) => {
  const o = { ...r };
  for (const k of keys) if (o[k] != null) (o as Record<string, unknown>)[k as string] = Number(o[k]);
  return o;
};

export async function adminCategories() {
  const { data, error } = await createServiceClient().from("categories").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  return data as Category[];
}

export async function adminProducts() {
  const { data, error } = await createServiceClient().from("products").select("*, category:categories(name, slug)").order("sort_order");
  if (error) throw new Error(error.message);
  return (data as AdminProduct[]).map((p) => num(p, ["price"]));
}

export async function adminPromotions() {
  const { data, error } = await createServiceClient().from("promotions").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  return (data as Promotion[]).map((p) => num(p, ["discount_value"]));
}

export async function adminOrders(opts: { status?: string; q?: string; limit?: number } = {}) {
  let q = createServiceClient().from("orders").select("*").order("created_at", { ascending: false }).limit(opts.limit ?? 200);
  if (opts.status && opts.status !== "todos") q = q.eq("status", opts.status);
  if (opts.q) {
    const term = opts.q.replace(/[%,()]/g, " ").trim();
    if (term) q = q.or(`order_number.ilike.%${term}%,first_name.ilike.%${term}%,last_name.ilike.%${term}%,phone.ilike.%${term}%`);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data as AdminOrder[]).map((o) => num(o, ["subtotal", "discount", "shipping", "total"]));
}

export async function adminOrder(id: string) {
  const { data, error } = await createServiceClient().from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const o = num(data as AdminOrder, ["subtotal", "discount", "shipping", "total"]);
  o.order_items = (o.order_items || []).map((i) => num(i, ["unit_price", "discount", "line_total"]));
  return o;
}

export async function adminCustomers() {
  const { data, error } = await createServiceClient().from("customers").select("*").order("last_order_at", { ascending: false, nullsFirst: false }).limit(500);
  if (error) throw new Error(error.message);
  return data as { id: string; first_name: string; last_name: string; phone: string; email: string | null; orders_count: number; total_spent: number; last_order_at: string | null; created_at: string }[];
}

export async function adminQuotes() {
  const { data, error } = await createServiceClient().from("quotes").select("*").order("created_at", { ascending: false }).limit(300);
  if (error) throw new Error(error.message);
  return data as { id: string; product_name: string; first_name: string; last_name: string; phone: string; event_date: string | null; portions: string | null; flavor: string | null; message: string | null; status: string; created_at: string }[];
}

export async function adminStats() {
  const db = createServiceClient();
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  const [orders, products, customers, quotes] = await Promise.all([
    db.from("orders").select("total, status, payment_status, created_at").gte("created_at", since),
    db.from("products").select("id", { count: "exact", head: true }),
    db.from("customers").select("id", { count: "exact", head: true }),
    db.from("quotes").select("id", { count: "exact", head: true }).eq("status", "nueva"),
  ]);
  const list = (orders.data || []) as { total: number; status: string; payment_status: string }[];
  const valid = list.filter((o) => o.status !== "cancelado");
  return {
    orders30: valid.length,
    revenue30: valid.reduce((s, o) => s + Number(o.total), 0),
    pending: list.filter((o) => o.status === "nuevo").length,
    products: products.count ?? 0,
    customers: customers.count ?? 0,
    newQuotes: quotes.count ?? 0,
  };
}

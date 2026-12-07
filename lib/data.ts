import "server-only";
import catalog from "@/data/catalog.json";
import { createPublicClient } from "./supabase/public";
import { isSupabaseConfigured } from "./supabase/config";
import { isPromoLive, isPromoUpcoming } from "./pricing";
import type { Category, Product, Promotion, PromoTheme, DiscountType } from "./types";

/* ───────── Datos de demostración (cuando Supabase aún no está configurado) ───────── */
const demoCategories: Category[] = catalog.categories.map((c) => ({
  id: c.slug,
  slug: c.slug,
  name: c.name,
  description: c.description,
  image_url: c.image_url,
  sort_order: c.sort_order,
  is_active: true,
}));

const demoProducts: Product[] = catalog.products.map((p) => {
  const cat = demoCategories.find((c) => c.slug === p.category)!;
  return {
    id: p.slug,
    slug: p.slug,
    category_id: cat.id,
    category_slug: cat.slug,
    category_name: cat.name,
    name: p.name,
    description: p.description,
    price: p.price,
    is_quote_only: p.is_quote_only,
    image_url: p.image_url,
    is_featured: p.is_featured,
    is_active: true,
    sort_order: p.sort_order,
  };
});

const demoPromotions: Promotion[] = catalog.promotions.map((p) => ({
  id: p.slug,
  title: p.title,
  subtitle: p.subtitle,
  description: p.description,
  badge: p.badge,
  theme: p.theme as PromoTheme,
  image_url: p.image_url,
  discount_type: p.discount_type as DiscountType,
  discount_value: p.discount_value,
  product_id: p.product,
  starts_at: p.starts_at,
  ends_at: p.ends_at,
  is_active: true,
  sort_order: p.sort_order,
}));

export const isDemoMode = () => !isSupabaseConfigured();

/* ───────── Mapeadores ───────── */
type ProductRow = Omit<Product, "category_slug" | "category_name" | "price"> & {
  price: number | string | null;
  category: { slug: string; name: string } | null;
};
const mapProduct = (r: ProductRow): Product => ({
  ...r,
  price: r.price == null ? null : Number(r.price),
  category_slug: r.category?.slug ?? "",
  category_name: r.category?.name ?? "",
});
const mapPromo = (r: Promotion & { discount_value: number | string }): Promotion => ({
  ...r,
  discount_value: Number(r.discount_value),
});

/* ───────── Consultas públicas ───────── */
export async function getCategories(): Promise<Category[]> {
  if (isDemoMode()) return demoCategories;
  const { data, error } = await createPublicClient()
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) {
    console.error("[getCategories]", error.message);
    return [];
  }
  return data as Category[];
}

export async function getProducts(opts: { featured?: boolean } = {}): Promise<Product[]> {
  if (isDemoMode()) {
    const list = opts.featured ? demoProducts.filter((p) => p.is_featured) : demoProducts;
    return [...list].sort(sortProducts);
  }
  let q = createPublicClient()
    .from("products")
    .select("*, category:categories!inner(slug, name, sort_order, is_active)")
    .eq("is_active", true)
    .eq("category.is_active", true);
  if (opts.featured) q = q.eq("is_featured", true);
  const { data, error } = await q.order("sort_order");
  if (error) {
    console.error("[getProducts]", error.message);
    return [];
  }
  return (data as unknown as ProductRow[]).map(mapProduct).sort(sortProducts);
}

const catOrder = (slug: string) => ["pasteles", "panaderia", "postres"].indexOf(slug) + 1 || 99;
const sortProducts = (a: Product, b: Product) =>
  catOrder(a.category_slug) - catOrder(b.category_slug) || a.sort_order - b.sort_order;

/** Productos por id (para recalcular precios en el servidor) */
export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (isDemoMode()) return demoProducts.filter((p) => ids.includes(p.id));
  const { data, error } = await createPublicClient()
    .from("products")
    .select("*, category:categories(slug, name)")
    .in("id", ids)
    .eq("is_active", true);
  if (error) throw new Error(error.message);
  return (data as unknown as ProductRow[]).map(mapProduct);
}

export async function getAllPromotions(): Promise<Promotion[]> {
  if (isDemoMode()) return demoPromotions;
  const { data, error } = await createPublicClient()
    .from("promotions")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) {
    console.error("[getPromotions]", error.message);
    return [];
  }
  return (data as Promotion[]).map(mapPromo);
}

export async function getPromotions() {
  const all = await getAllPromotions();
  return {
    live: all.filter((p) => isPromoLive(p)),
    upcoming: all.filter((p) => isPromoUpcoming(p)),
  };
}

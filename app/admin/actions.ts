"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { adminEmail, getAdminPath, requireAdmin } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { BUCKET_PRODUCTS, isSupabaseConfigured } from "@/lib/supabase/config";
import { signedProofUrl } from "@/lib/server/orders";
import { slugify } from "@/lib/format";

export type ActionResult = { ok: boolean; error?: string };

const refreshStore = () => revalidatePath("/", "layout");
const msg = (e: unknown) => (e instanceof Error ? e.message : "Error inesperado");

/* ───────────── Autenticación ───────────── */
export async function login(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase no está configurado." };
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  if (!email || !password) return { ok: false, error: "Ingresa tu correo y contraseña." };
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { ok: false, error: "Credenciales incorrectas." };
  if ((data.user.email || "").toLowerCase() !== adminEmail()) {
    await supabase.auth.signOut();
    return { ok: false, error: "Esta cuenta no tiene acceso al panel." };
  }
  redirect(getAdminPath());
}

export async function logout() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect(`${getAdminPath()}/login`);
}

/* ───────────── Imágenes ───────────── */
const IMG_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

async function uploadImage(file: FormDataEntryValue | null, folder: string, name: string) {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!IMG_TYPES[file.type]) throw new Error("La imagen debe ser JPG, PNG, WEBP o AVIF.");
  if (file.size > 5 * 1024 * 1024) throw new Error("La imagen no debe superar 5 MB.");
  const db = createServiceClient();
  const path = `${folder}/${slugify(name) || "img"}-${Date.now()}.${IMG_TYPES[file.type]}`;
  const { error } = await db.storage.from(BUCKET_PRODUCTS).upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(`No se pudo subir la imagen: ${error.message}`);
  return db.storage.from(BUCKET_PRODUCTS).getPublicUrl(path).data.publicUrl;
}

const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true";
const optText = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s ? s : null;
};

/* ───────────── Categorías ───────────── */
const CategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300).nullable(),
  sort_order: z.coerce.number().int().min(0).max(999),
  is_active: z.boolean(),
});

export async function saveCategory(form: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const id = optText(form.get("id"));
    const parsed = CategorySchema.safeParse({
      name: form.get("name"),
      description: optText(form.get("description")),
      sort_order: form.get("sort_order") || 0,
      is_active: bool(form.get("is_active")),
    });
    if (!parsed.success) return { ok: false, error: "Revisa los campos del formulario." };
    const image_url = (await uploadImage(form.get("image"), "categorias", parsed.data.name)) ?? optText(form.get("image_url"));
    const db = createServiceClient();
    const row = { ...parsed.data, image_url };
    const { error } = id ? await db.from("categories").update(row).eq("id", id) : await db.from("categories").insert({ ...row, slug: slugify(parsed.data.name) });
    if (error) throw new Error(error.code === "23505" ? "Ya existe una categoría con ese nombre." : error.message);
    refreshStore();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: msg(e) };
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requireAdmin();
  const { error } = await createServiceClient().from("categories").delete().eq("id", id);
  if (error) return { ok: false, error: error.code === "23503" ? "No se puede eliminar: la categoría tiene productos. Muévelos o desactívala." : error.message };
  refreshStore();
  return { ok: true };
}

/* ───────────── Productos ───────────── */
const ProductSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().max(600).nullable(),
    category_id: z.string().uuid(),
    price: z.number().min(0).max(100000).nullable(),
    is_quote_only: z.boolean(),
    is_featured: z.boolean(),
    is_active: z.boolean(),
    sort_order: z.coerce.number().int().min(0).max(9999),
  })
  .refine((p) => p.is_quote_only || p.price != null, { message: "Indica el precio o marca «Solo cotización»." });

export async function saveProduct(form: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const id = optText(form.get("id"));
    const priceRaw = optText(form.get("price"));
    const parsed = ProductSchema.safeParse({
      name: form.get("name"),
      description: optText(form.get("description")),
      category_id: form.get("category_id"),
      price: priceRaw == null ? null : Number(priceRaw),
      is_quote_only: bool(form.get("is_quote_only")),
      is_featured: bool(form.get("is_featured")),
      is_active: bool(form.get("is_active")),
      sort_order: form.get("sort_order") || 0,
    });
    if (!parsed.success) {
      const custom = parsed.error.issues.find((i) => i.code === "custom");
      return { ok: false, error: custom?.message ?? "Revisa los campos del formulario." };
    }
    const data = { ...parsed.data, price: parsed.data.is_quote_only ? null : parsed.data.price };
    const image_url = (await uploadImage(form.get("image"), "productos", data.name)) ?? optText(form.get("image_url"));
    const db = createServiceClient();
    if (id) {
      const { error } = await db.from("products").update({ ...data, image_url }).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      let slug = slugify(data.name);
      const { data: clash } = await db.from("products").select("id").eq("slug", slug).maybeSingle();
      if (clash) slug = `${slug}-${Date.now().toString(36)}`;
      const { error } = await db.from("products").insert({ ...data, image_url, slug });
      if (error) throw new Error(error.message);
    }
    refreshStore();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: msg(e) };
  }
}

export async function toggleProduct(id: string, field: "is_active" | "is_featured", value: boolean): Promise<ActionResult> {
  await requireAdmin();
  if (field !== "is_active" && field !== "is_featured") return { ok: false, error: "Campo inválido" };
  const { error } = await createServiceClient().from("products").update({ [field]: value }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  refreshStore();
  return { ok: true };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await requireAdmin();
  const { error } = await createServiceClient().from("products").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  refreshStore();
  return { ok: true };
}

/* ───────────── Promociones ───────────── */
const PromoSchema = z
  .object({
    title: z.string().trim().min(2).max(80),
    subtitle: z.string().trim().max(60).nullable(),
    description: z.string().trim().max(400).nullable(),
    badge: z.string().trim().max(16).nullable(),
    theme: z.enum(["general", "navidad", "sanvalentin", "madre", "padre", "cumpleanos", "temporada"]),
    discount_type: z.enum(["ninguno", "porcentaje", "monto", "2x1"]),
    discount_value: z.number().min(0).max(100000),
    product_id: z.string().uuid().nullable(),
    starts_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
    ends_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
    is_active: z.boolean(),
    sort_order: z.coerce.number().int().min(0).max(999),
  })
  .refine((p) => p.discount_type !== "porcentaje" || p.discount_value <= 100, { message: "El porcentaje no puede superar 100." })
  .refine((p) => p.discount_type === "ninguno" || p.product_id, { message: "Elige el producto al que aplica el descuento." })
  .refine((p) => !p.starts_at || !p.ends_at || p.starts_at <= p.ends_at, { message: "La fecha de fin debe ser posterior al inicio." });

export async function savePromotion(form: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const id = optText(form.get("id"));
    const parsed = PromoSchema.safeParse({
      title: form.get("title"),
      subtitle: optText(form.get("subtitle")),
      description: optText(form.get("description")),
      badge: optText(form.get("badge")),
      theme: form.get("theme"),
      discount_type: form.get("discount_type"),
      discount_value: Number(form.get("discount_value") || 0),
      product_id: optText(form.get("product_id")),
      starts_at: optText(form.get("starts_at")),
      ends_at: optText(form.get("ends_at")),
      is_active: bool(form.get("is_active")),
      sort_order: form.get("sort_order") || 0,
    });
    if (!parsed.success) {
      const custom = parsed.error.issues.find((i) => i.code === "custom");
      return { ok: false, error: custom?.message ?? "Revisa los campos del formulario." };
    }
    const image_url = (await uploadImage(form.get("image"), "promociones", parsed.data.title)) ?? optText(form.get("image_url"));
    const db = createServiceClient();
    const row = { ...parsed.data, image_url };
    const { error } = id ? await db.from("promotions").update(row).eq("id", id) : await db.from("promotions").insert(row);
    if (error) throw new Error(error.message);
    refreshStore();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: msg(e) };
  }
}

export async function deletePromotion(id: string): Promise<ActionResult> {
  await requireAdmin();
  const { error } = await createServiceClient().from("promotions").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  refreshStore();
  return { ok: true };
}

/* ───────────── Pedidos y cotizaciones ───────────── */
const OrderUpdate = z.object({
  status: z.enum(["nuevo", "confirmado", "en_preparacion", "listo", "en_camino", "entregado", "cancelado"]),
  payment_status: z.enum(["pendiente", "pagado", "fallido", "reembolsado"]),
});

export async function updateOrder(id: string, values: { status: string; payment_status: string }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = OrderUpdate.safeParse(values);
  if (!parsed.success) return { ok: false, error: "Estado inválido" };
  const { error } = await createServiceClient().from("orders").update(parsed.data).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function getProofLink(path: string): Promise<string | null> {
  await requireAdmin();
  if (!/^EC-\d{6}-[A-Z0-9]{6}\/[\w.-]+$/.test(path)) return null;
  return signedProofUrl(path, 60 * 30);
}

export async function updateQuote(id: string, status: string): Promise<ActionResult> {
  await requireAdmin();
  if (!["nueva", "respondida", "aceptada", "descartada"].includes(status)) return { ok: false, error: "Estado inválido" };
  const { error } = await createServiceClient().from("quotes").update({ status }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

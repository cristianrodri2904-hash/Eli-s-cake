// Carga el catálogo inicial (data/catalog.json) en Supabase.
// Uso: npm run seed   (requiere .env.local con NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY)
import { readFileSync } from "node:fs";
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });
config();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("✖ Configura NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY en .env.local");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const catalog = JSON.parse(readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"));

const must = (res, what) => {
  if (res.error) {
    console.error(`✖ ${what}:`, res.error.message);
    process.exit(1);
  }
  return res.data;
};

const cats = must(
  await db
    .from("categories")
    .upsert(catalog.categories.map(({ slug, name, description, image_url, sort_order }) => ({ slug, name, description, image_url, sort_order })), { onConflict: "slug" })
    .select("id, slug"),
  "categorías"
);
const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
console.log(`✔ ${cats.length} categorías`);

const prods = must(
  await db
    .from("products")
    .upsert(
      catalog.products.map((p) => ({
        slug: p.slug,
        category_id: catId[p.category],
        name: p.name,
        description: p.description,
        price: p.price,
        is_quote_only: p.is_quote_only,
        image_url: p.image_url,
        is_featured: p.is_featured,
        sort_order: p.sort_order,
      })),
      { onConflict: "slug" }
    )
    .select("id, slug"),
  "productos"
);
const prodId = Object.fromEntries(prods.map((p) => [p.slug, p.id]));
console.log(`✔ ${prods.length} productos`);

const existing = must(await db.from("promotions").select("title"), "promociones");
const titles = new Set(existing.map((p) => p.title));
const newPromos = catalog.promotions
  .filter((p) => !titles.has(p.title))
  .map(({ slug, product, ...p }) => ({ ...p, product_id: product ? prodId[product] ?? null : null }));
if (newPromos.length) must(await db.from("promotions").insert(newPromos), "promociones");
console.log(`✔ ${newPromos.length} promociones nuevas (${existing.length} ya existían)`);
console.log("Listo. 🎂");

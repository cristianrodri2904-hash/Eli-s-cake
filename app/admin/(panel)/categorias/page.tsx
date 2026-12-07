import { PageTitle } from "@/components/admin/AdminShell";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { adminCategories, adminProducts } from "@/lib/server/admin-data";
import { requireAdmin } from "@/lib/auth";

export default async function CategoriasPage() {
  await requireAdmin();
  const [categories, products] = await Promise.all([adminCategories(), adminProducts()]);
  const counts: Record<string, number> = {};
  for (const p of products) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;
  return (
    <>
      <PageTitle title="Categorías" subtitle="Organiza el catálogo de la tienda" />
      <CategoryManager categories={categories} counts={counts} />
    </>
  );
}

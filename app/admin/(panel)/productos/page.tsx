import { PageTitle } from "@/components/admin/AdminShell";
import { ProductManager } from "@/components/admin/ProductManager";
import { adminCategories, adminProducts } from "@/lib/server/admin-data";
import { requireAdmin } from "@/lib/auth";

export default async function ProductosPage() {
  await requireAdmin();
  const [products, categories] = await Promise.all([adminProducts(), adminCategories()]);
  return (
    <>
      <PageTitle title="Productos" subtitle={`${products.length} productos · los cambios se reflejan en la tienda al instante`} />
      <ProductManager products={products} categories={categories} />
    </>
  );
}

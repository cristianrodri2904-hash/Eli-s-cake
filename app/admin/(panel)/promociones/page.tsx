import { PageTitle } from "@/components/admin/AdminShell";
import { PromotionManager } from "@/components/admin/PromotionManager";
import { adminProducts, adminPromotions } from "@/lib/server/admin-data";
import { requireAdmin } from "@/lib/auth";

export default async function PromocionesAdmin() {
  await requireAdmin();
  const [promotions, products] = await Promise.all([adminPromotions(), adminProducts()]);
  return (
    <>
      <PageTitle title="Promociones" subtitle="Descuentos, 2x1, temporadas y fechas especiales" />
      <PromotionManager promotions={promotions} products={products.filter((p) => !p.is_quote_only).map((p) => ({ id: p.id, name: p.name }))} />
    </>
  );
}

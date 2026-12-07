import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { StoreProvider } from "@/components/site/StoreProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { QuoteModal } from "@/components/product/QuoteModal";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { getPromotions, isDemoMode } from "@/lib/data";
import { site } from "@/lib/site";

export const revalidate = 60;

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const { live } = await getPromotions();
  return (
    <StoreProvider promos={live} shippingFee={site.shippingFee}>
      <SmoothScroll />
      <ScrollProgress />
      <div className="bg-dreamy relative min-h-dvh overflow-x-clip">
        {isDemoMode() && (
          <div className="fixed bottom-4 left-4 z-[45] hidden max-w-[16rem] sm:block rounded-2xl bg-plum-900/85 px-4 py-2 text-[11px] font-medium text-plum-100 shadow-lg backdrop-blur">
            Modo demostración: configura Supabase en <code>.env.local</code> para guardar pedidos y usar el panel.
          </div>
        )}
        <Header />
        <main>{children}</main>
        <Footer />
      </div>
      <CartDrawer />
      <QuoteModal />
      <WhatsAppFab />
    </StoreProvider>
  );
}

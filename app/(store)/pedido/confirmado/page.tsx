import type { Metadata } from "next";
import { Confirmation } from "@/components/checkout/Confirmation";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pedido confirmado", robots: { index: false } };

export default async function ConfirmadoPage({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const { n = "" } = await searchParams;
  const orderNumber = /^EC-\d{6}-[A-Z0-9]{6}$/.test(n) ? n : "";
  return (
    <section className="px-5 pb-10 pt-32 sm:px-8 sm:pt-40">
      {orderNumber ? <Confirmation initial={null} orderNumber={orderNumber} paid={false} /> : <p className="text-center text-plum-600">No encontramos el pedido.</p>}
    </section>
  );
}

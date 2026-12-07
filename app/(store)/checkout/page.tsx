import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Finalizar pedido", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-10 pt-32 sm:px-8 sm:pt-36">
      <div className="mb-10 text-center">
        <span className="eyebrow">Casi listo</span>
        <h1 className="section-title mt-5">Finaliza tu <span className="script text-6xl text-plum-500">pedido</span></h1>
      </div>
      <CheckoutClient bank={site.bank} storeAddress={site.address} />
    </section>
  );
}

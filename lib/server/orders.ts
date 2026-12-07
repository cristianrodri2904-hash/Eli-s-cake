import "server-only";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/admin";
import { BUCKET_PROOFS } from "@/lib/supabase/config";
import type { OrderSummary } from "@/lib/types";

type OrderRow = {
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
  subtotal: number | string;
  discount: number | string;
  shipping: number | string;
  total: number | string;
  notes: string | null;
  proof_path: string | null;
  created_at: string;
  order_items: { product_id: string | null; name: string; unit_price: number | string; quantity: number; discount: number | string; line_total: number | string; promo_label: string | null }[];
};

export function rowToSummary(o: OrderRow, proofUrl?: string | null): OrderSummary {
  return {
    orderNumber: o.order_number,
    firstName: o.first_name,
    lastName: o.last_name,
    phone: o.phone,
    email: o.email,
    delivery: o.delivery_method,
    address: o.address,
    addressReference: o.address_reference,
    lat: o.lat,
    lng: o.lng,
    payment: o.payment_method,
    subtotal: Number(o.subtotal),
    discount: Number(o.discount),
    shipping: Number(o.shipping),
    total: Number(o.total),
    notes: o.notes,
    proofUrl: proofUrl ?? null,
    createdAt: o.created_at,
    lines: (o.order_items || []).map((i) => ({
      productId: i.product_id ?? "",
      name: i.name,
      unitPrice: Number(i.unit_price),
      quantity: i.quantity,
      discount: Number(i.discount),
      lineTotal: Number(i.line_total),
      promoLabel: i.promo_label,
    })),
  };
}

export async function getOrderByNumber(orderNumber: string) {
  if (!isServiceConfigured()) return null;
  const db = createServiceClient();
  const { data } = await db.from("orders").select("*, order_items(*)").eq("order_number", orderNumber).maybeSingle();
  return data as (OrderRow & { id: string; payment_status: string; customer_id: string | null }) | null;
}

export async function signedProofUrl(path: string | null, seconds = 60 * 60 * 24 * 7) {
  if (!path || !isServiceConfigured()) return null;
  const { data } = await createServiceClient().storage.from(BUCKET_PROOFS).createSignedUrl(path, seconds);
  return data?.signedUrl ?? null;
}

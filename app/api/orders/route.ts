import { NextResponse } from "next/server";
import { z } from "zod";
import { getAllPromotions, getProductsByIds, isDemoMode } from "@/lib/data";
import { computeOrder } from "@/lib/pricing";
import { generateOrderNumber } from "@/lib/order-number";
import { orderWhatsappUrl } from "@/lib/whatsapp";
import { site } from "@/lib/site";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/admin";
import { BUCKET_PROOFS } from "@/lib/supabase/config";
import { signedProofUrl } from "@/lib/server/orders";
import type { OrderSummary } from "@/lib/types";

export const runtime = "nodejs";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const Schema = z.object({
  firstName: text(2, 60),
  lastName: text(2, 60),
  phone: z.string().trim().regex(/^[0-9+\-\s]{8,16}$/, "Teléfono inválido"),
  email: z.union([z.string().trim().email().max(120), z.literal("")]).optional(),
  notes: z.string().trim().max(500).optional(),
  website: z.string().max(0, "spam").optional(), // honeypot
  delivery: z.enum(["recoger", "domicilio"]),
  payment: z.enum(["transferencia", "tarjeta"]),
  address: z
    .object({
      colonia: text(3, 100),
      street: text(3, 150),
      city: text(3, 60),
      reference: z.string().trim().max(200).optional().default(""),
      lat: z.number().min(-90).max(90).nullable(),
      lng: z.number().min(-180).max(180).nullable(),
    })
    .nullable(),
  items: z.array(z.object({ productId: z.string().min(1).max(80), quantity: z.number().int().min(1).max(99) })).min(1).max(50),
});

const PROOF_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  if (!rateLimit(`order:${clientIp(req.headers)}`, 8, 60_000)) return fail("Demasiados intentos. Espera un minuto.", 429);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Solicitud inválida");
  }
  let parsed;
  try {
    parsed = Schema.safeParse(JSON.parse(String(form.get("payload") || "{}")));
  } catch {
    return fail("Solicitud inválida");
  }
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(issue?.path.includes("phone") ? "Revisa tu número de teléfono." : "Revisa los datos del formulario.");
  }
  const input = parsed.data;
  if (input.delivery === "domicilio" && !input.address) return fail("Falta la dirección de entrega.");

  // Comprobante
  const proof = form.get("proof");
  const proofFile = proof instanceof File && proof.size > 0 ? proof : null;
  if (input.payment === "transferencia") {
    if (!proofFile) return fail("Adjunta el comprobante de la transferencia.");
    if (!PROOF_TYPES[proofFile.type]) return fail("Formato de comprobante no permitido.");
    if (proofFile.size > 5 * 1024 * 1024) return fail("El comprobante supera 5 MB.");
  }

  // Precios SIEMPRE desde la base de datos (nunca desde el navegador)
  const qty = new Map<string, number>();
  for (const it of input.items) qty.set(it.productId, Math.min(99, (qty.get(it.productId) || 0) + it.quantity));
  const products = await getProductsByIds([...qty.keys()]);
  const sellable = products.filter((p) => !p.is_quote_only && p.price != null);
  if (sellable.length !== qty.size) return fail("Algunos productos ya no están disponibles. Actualiza tu carrito.", 409);

  const promos = await getAllPromotions();
  const totals = computeOrder(
    sellable.map((p) => ({ productId: p.id, name: p.name, unitPrice: p.price!, quantity: qty.get(p.id)! })),
    promos,
    input.delivery,
    site.shippingFee
  );

  const summary: OrderSummary = {
    orderNumber: generateOrderNumber(),
    firstName: input.firstName,
    lastName: input.lastName,
    phone: input.phone,
    email: input.email || null,
    delivery: input.delivery,
    address:
      input.delivery === "domicilio"
        ? `${input.address!.street}, ${/^(col\.?|colonia|bo\.?|barrio|res\.?|residencial)\s/i.test(input.address!.colonia) ? "" : "Col. "}${input.address!.colonia}, ${input.address!.city}`
        : null,
    addressReference: input.delivery === "domicilio" ? input.address!.reference || null : null,
    lat: input.delivery === "domicilio" ? input.address!.lat : null,
    lng: input.delivery === "domicilio" ? input.address!.lng : null,
    payment: input.payment,
    lines: totals.lines,
    subtotal: totals.subtotal,
    discount: totals.discount,
    shipping: totals.shipping,
    total: totals.total,
    notes: input.notes || null,
    createdAt: new Date().toISOString(),
  };

  // ── Persistencia (Supabase) ──
  let orderId: string | null = null;
  if (!isDemoMode()) {
    if (!isServiceConfigured()) return fail("La tienda no está configurada para recibir pedidos (falta SUPABASE_SECRET_KEY).", 503);
    const db = createServiceClient();

    // Cliente (por teléfono)
    const phoneKey = input.phone.replace(/\D/g, "");
    const { data: existing } = await db.from("customers").select("id, orders_count, total_spent").eq("phone", phoneKey).maybeSingle();
    let customerId = existing?.id as string | undefined;
    if (existing) {
      await db.from("customers").update({ first_name: input.firstName, last_name: input.lastName, email: input.email || null }).eq("id", existing.id);
    } else {
      const { data: c } = await db.from("customers").insert({ first_name: input.firstName, last_name: input.lastName, phone: phoneKey, email: input.email || null }).select("id").single();
      customerId = c?.id;
    }

    // Pedido (reintenta si el número colisiona)
    for (let attempt = 0; attempt < 4 && !orderId; attempt++) {
      if (attempt > 0) summary.orderNumber = generateOrderNumber();
      const { data, error } = await db
        .from("orders")
        .insert({
          order_number: summary.orderNumber,
          customer_id: customerId ?? null,
          first_name: summary.firstName,
          last_name: summary.lastName,
          phone: summary.phone,
          email: summary.email,
          delivery_method: summary.delivery,
          address: summary.address,
          address_reference: summary.addressReference,
          lat: summary.lat,
          lng: summary.lng,
          payment_method: summary.payment,
          subtotal: summary.subtotal,
          discount: summary.discount,
          shipping: summary.shipping,
          total: summary.total,
          notes: summary.notes,
        })
        .select("id")
        .single();
      if (data) orderId = data.id;
      else if (error && error.code !== "23505") {
        console.error("[orders] insert", error.message);
        return fail("No pudimos guardar tu pedido. Intenta de nuevo.", 500);
      }
    }
    if (!orderId) return fail("No pudimos generar el número de pedido.", 500);

    const { error: itemsErr } = await db.from("order_items").insert(
      summary.lines.map((l) => ({
        order_id: orderId,
        product_id: l.productId,
        name: l.name,
        unit_price: l.unitPrice,
        quantity: l.quantity,
        discount: l.discount,
        line_total: l.lineTotal,
        promo_label: l.promoLabel ?? null,
      }))
    );
    if (itemsErr) {
      await db.from("orders").delete().eq("id", orderId);
      console.error("[orders] items", itemsErr.message);
      return fail("No pudimos guardar tu pedido. Intenta de nuevo.", 500);
    }

    if (customerId) {
      await db
        .from("customers")
        .update({
          orders_count: (existing?.orders_count ?? 0) + 1,
          total_spent: Number(existing?.total_spent ?? 0) + summary.total,
          last_order_at: summary.createdAt,
        })
        .eq("id", customerId);
    }

    if (proofFile) {
      const path = `${summary.orderNumber}/comprobante-${Date.now()}.${PROOF_TYPES[proofFile.type]}`;
      const { error: upErr } = await db.storage.from(BUCKET_PROOFS).upload(path, proofFile, { contentType: proofFile.type, upsert: false });
      if (upErr) console.error("[orders] proof", upErr.message);
      else {
        await db.from("orders").update({ proof_path: path }).eq("id", orderId);
        summary.proofUrl = await signedProofUrl(path);
      }
    }
  }

  return NextResponse.json({ summary, whatsappUrl: orderWhatsappUrl(summary) });
}

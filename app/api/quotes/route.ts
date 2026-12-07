import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isDemoMode } from "@/lib/data";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/admin";
import { quoteWhatsappText } from "@/lib/whatsapp";
import { waLink } from "@/lib/site";

const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);
const Schema = z.object({
  productId: z.string().max(80),
  productName: z.string().trim().min(2).max(120),
  firstName: z.string().trim().min(2).max(60),
  lastName: z.string().trim().min(2).max(60),
  phone: z.string().trim().regex(/^[0-9+\-\s]{8,16}$/),
  eventDate: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal("")]).optional().transform((v) => v || null),
  portions: opt(40),
  flavor: opt(80),
  message: opt(800),
  website: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  if (!rateLimit(`quote:${clientIp(req.headers)}`, 6, 60_000)) return NextResponse.json({ error: "Demasiados intentos. Espera un minuto." }, { status: 429 });
  const parsed = Schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Revisa los datos del formulario." }, { status: 400 });
  const q = parsed.data;

  if (!isDemoMode() && isServiceConfigured()) {
    const uuid = /^[0-9a-f-]{36}$/i.test(q.productId) ? q.productId : null;
    const { error } = await createServiceClient().from("quotes").insert({
      product_id: uuid,
      product_name: q.productName,
      first_name: q.firstName,
      last_name: q.lastName,
      phone: q.phone,
      event_date: q.eventDate,
      portions: q.portions,
      flavor: q.flavor,
      message: q.message,
    });
    if (error) console.error("[quotes]", error.message);
  }
  return NextResponse.json({ whatsappUrl: waLink(quoteWhatsappText(q)) });
}

import { money, formatDate } from "./format";
import { site, waLink } from "./site";
import type { OrderSummary } from "./types";

export function orderWhatsappText(o: OrderSummary) {
  const L: string[] = [];
  L.push(`🧁 *NUEVO PEDIDO · ${site.name}*`);
  L.push(`*N.º de pedido:* ${o.orderNumber}`);
  L.push(`*Fecha:* ${formatDate(o.createdAt, { dateStyle: "medium", timeStyle: "short" })}`);
  L.push("");
  L.push(`👤 *Cliente:* ${o.firstName} ${o.lastName}`);
  L.push(`📞 *Teléfono:* ${o.phone}`);
  if (o.email) L.push(`✉️ *Correo:* ${o.email}`);
  L.push("");
  L.push(`🛍️ *Productos:*`);
  for (const l of o.lines) {
    L.push(`• ${l.quantity} × ${l.name} — ${money(l.lineTotal)}${l.promoLabel ? ` (promo ${l.promoLabel})` : ""}`);
  }
  L.push("");
  L.push(`*Subtotal:* ${money(o.subtotal)}`);
  if (o.discount > 0) L.push(`*Descuentos:* -${money(o.discount)}`);
  L.push(`*Envío:* ${money(o.shipping)}`);
  L.push(`💰 *TOTAL:* ${money(o.total)}`);
  L.push("");
  if (o.delivery === "domicilio") {
    L.push(`🚚 *Entrega:* Envío a domicilio`);
    if (o.address) L.push(`📍 *Dirección:* ${o.address}`);
    if (o.addressReference) L.push(`*Referencia:* ${o.addressReference}`);
    if (o.lat != null && o.lng != null) L.push(`🗺️ *Mapa:* https://www.google.com/maps?q=${o.lat},${o.lng}`);
  } else {
    L.push(`🏪 *Entrega:* Recoger en tienda`);
  }
  L.push(
    `💳 *Método de pago:* ${o.payment === "transferencia" ? "Transferencia bancaria" : "Tarjeta (cobrar con POS o enlace de pago)"}`
  );
  if (o.notes) L.push(`📝 *Notas:* ${o.notes}`);
  if (o.payment === "transferencia") {
    L.push("");
    if (o.proofUrl) L.push(`🧾 *Comprobante:* ${o.proofUrl}`);
    L.push(`Adjunto también la imagen del comprobante en este chat. ¡Gracias!`);
  }
  return L.join("\n");
}

export const orderWhatsappUrl = (o: OrderSummary) => waLink(orderWhatsappText(o));

export type QuoteInput = {
  productName: string;
  firstName: string;
  lastName: string;
  phone: string;
  eventDate?: string | null;
  portions?: string | null;
  flavor?: string | null;
  message?: string | null;
};

export function quoteWhatsappText(q: QuoteInput) {
  const L = [
    `🎂 *SOLICITUD DE COTIZACIÓN · ${site.name}*`,
    `*Pastel:* ${q.productName}`,
    `👤 *Cliente:* ${q.firstName} ${q.lastName}`,
    `📞 *Teléfono:* ${q.phone}`,
  ];
  if (q.eventDate) L.push(`📅 *Fecha del evento:* ${formatDate(q.eventDate, { dateStyle: "long" })}`);
  if (q.portions) L.push(`🍰 *Porciones:* ${q.portions}`);
  if (q.flavor) L.push(`✨ *Sabor / relleno:* ${q.flavor}`);
  if (q.message) L.push(`📝 *Detalles:* ${q.message}`);
  return L.join("\n");
}

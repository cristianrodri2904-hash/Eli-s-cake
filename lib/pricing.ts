import { round2 } from "./format";
import type { DeliveryMethod, OrderLine, Promotion } from "./types";

/** Fecha de hoy en Honduras, formato YYYY-MM-DD */
export function todayHN(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Tegucigalpa" }).format(now);
}

export function isPromoLive(p: Pick<Promotion, "is_active" | "starts_at" | "ends_at">, now = new Date()) {
  if (!p.is_active) return false;
  const today = todayHN(now);
  if (p.starts_at && today < p.starts_at) return false;
  if (p.ends_at && today > p.ends_at) return false;
  return true;
}

export function isPromoUpcoming(p: Pick<Promotion, "is_active" | "starts_at">, now = new Date()) {
  return p.is_active && !!p.starts_at && todayHN(now) < p.starts_at;
}

/** Busca la promoción vigente con descuento aplicable a un producto */
export function promoForProduct(productId: string, promos: Promotion[]) {
  return promos.find((p) => p.product_id === productId && p.discount_type !== "ninguno" && isPromoLive(p)) ?? null;
}

export function lineDiscount(unitPrice: number, quantity: number, promo: Promotion | null) {
  if (!promo) return 0;
  const gross = unitPrice * quantity;
  let d = 0;
  switch (promo.discount_type) {
    case "porcentaje":
      d = gross * (Math.min(Math.max(promo.discount_value, 0), 100) / 100);
      break;
    case "monto":
      d = Math.min(promo.discount_value, unitPrice) * quantity;
      break;
    case "2x1":
      d = Math.floor(quantity / 2) * unitPrice;
      break;
  }
  return round2(Math.min(d, gross));
}

export function promoLabel(promo: Promotion | null) {
  if (!promo) return null;
  if (promo.discount_type === "2x1") return "2x1";
  if (promo.discount_type === "porcentaje") return `-${promo.discount_value}%`;
  if (promo.discount_type === "monto") return `-L ${promo.discount_value}`;
  return null;
}

/** Precio unitario efectivo (para mostrar en tarjetas) */
export function displayPrice(price: number, promo: Promotion | null) {
  if (!promo || promo.discount_type === "2x1") return price;
  return round2(price - lineDiscount(price, 1, promo));
}

export type CartInput = { productId: string; name: string; unitPrice: number; quantity: number };

export function computeOrder(items: CartInput[], promos: Promotion[], delivery: DeliveryMethod, shippingFee: number) {
  const lines: OrderLine[] = items.map((it) => {
    const promo = promoForProduct(it.productId, promos);
    const gross = round2(it.unitPrice * it.quantity);
    const discount = lineDiscount(it.unitPrice, it.quantity, promo);
    return {
      productId: it.productId,
      name: it.name,
      unitPrice: it.unitPrice,
      quantity: it.quantity,
      discount,
      lineTotal: round2(gross - discount),
      promoLabel: discount > 0 ? promoLabel(promo) : null,
    };
  });
  const subtotal = round2(lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0));
  const discount = round2(lines.reduce((s, l) => s + l.discount, 0));
  const shipping = delivery === "domicilio" && lines.length > 0 ? shippingFee : 0;
  const total = round2(subtotal - discount + shipping);
  return { lines, subtotal, discount, shipping, total };
}

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export type Product = {
  id: string;
  slug: string;
  category_id: string;
  category_slug: string;
  category_name: string;
  name: string;
  description: string | null;
  price: number | null;
  is_quote_only: boolean;
  image_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
};

export type DiscountType = "ninguno" | "porcentaje" | "monto" | "2x1";
export type PromoTheme = "general" | "navidad" | "sanvalentin" | "madre" | "cumpleanos" | "padre" | "temporada";

export type Promotion = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  badge: string | null;
  theme: PromoTheme;
  image_url: string | null;
  discount_type: DiscountType;
  discount_value: number;
  product_id: string | null;
  starts_at: string | null; // YYYY-MM-DD
  ends_at: string | null;
  is_active: boolean;
  sort_order: number;
};

export type DeliveryMethod = "recoger" | "domicilio";
export type PaymentMethod = "transferencia" | "tarjeta";

export type OrderLine = {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  discount: number;
  lineTotal: number;
  promoLabel?: string | null;
};

export type OrderSummary = {
  orderNumber: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string | null;
  delivery: DeliveryMethod;
  address?: string | null;
  addressReference?: string | null;
  lat?: number | null;
  lng?: number | null;
  payment: PaymentMethod;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  notes?: string | null;
  proofUrl?: string | null;
  createdAt: string;
};

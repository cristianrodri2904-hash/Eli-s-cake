const env = (v: string | undefined, fallback: string) => (v && v.trim() ? v.trim() : fallback);

export const site = {
  name: "Eli's Cakes",
  tagline: "Repostería artesanal hecha con amor",
  url: env(process.env.NEXT_PUBLIC_SITE_URL, "http://localhost:3000").replace(/\/$/, ""),
  whatsapp: env(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, "50499090437").replace(/\D/g, ""),
  email: env(process.env.NEXT_PUBLIC_CONTACT_EMAIL, "cristianrodri2904@gmail.com"),
  address: env(process.env.NEXT_PUBLIC_STORE_ADDRESS, "Tegucigalpa, Honduras"),
  hours: env(process.env.NEXT_PUBLIC_STORE_HOURS, "Lunes a sábado · 8:00 a. m. – 6:00 p. m."),
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
  shippingFee: Number(env(process.env.NEXT_PUBLIC_SHIPPING_FEE, "35")) || 35,
  bank: {
    name: env(process.env.NEXT_PUBLIC_BANK_NAME, "Banco (configurar)"),
    holder: env(process.env.NEXT_PUBLIC_BANK_ACCOUNT_HOLDER, "Eli's Cakes"),
    number: env(process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER, "0000-0000-0000"),
    type: env(process.env.NEXT_PUBLIC_BANK_ACCOUNT_TYPE, "Cuenta de ahorro"),
  },
};

/** Número local legible: 9909-0437 */
export const whatsappDisplay = (() => {
  const local = site.whatsapp.replace(/^504/, "");
  return local.length === 8 ? `+504 ${local.slice(0, 4)}-${local.slice(4)}` : `+${site.whatsapp}`;
})();

export const waLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

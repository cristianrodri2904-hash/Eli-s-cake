export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/** true cuando las variables públicas de Supabase están configuradas */
export const isSupabaseConfigured = () => Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

export const BUCKET_PRODUCTS = "productos"; // público: fotos de productos y promociones
export const BUCKET_PROOFS = "comprobantes"; // privado: comprobantes de transferencia

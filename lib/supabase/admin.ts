import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./config";

const SECRET = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const isServiceConfigured = () => Boolean(SUPABASE_URL && SECRET);

/**
 * Cliente con clave secreta: omite RLS. SOLO se usa en el servidor
 * (rutas API y server actions que ya verificaron permisos).
 */
export function createServiceClient() {
  if (!isServiceConfigured()) throw new Error("Falta SUPABASE_SECRET_KEY o NEXT_PUBLIC_SUPABASE_URL");
  return createClient(SUPABASE_URL, SECRET, { auth: { persistSession: false, autoRefreshToken: false } });
}

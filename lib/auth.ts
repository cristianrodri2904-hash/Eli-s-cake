import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";

export function getAdminPath() {
  const raw = (process.env.ADMIN_PATH || "/panel-eli").trim();
  const p = "/" + raw.replace(/^\/+|\/+$/g, "");
  return p === "/" ? "/panel-eli" : p;
}

export const adminEmail = () => (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

/** Devuelve el usuario si es el administrador autorizado; si no, null */
export async function getAdminUser() {
  if (!isSupabaseConfigured() || !adminEmail()) return null;
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  if ((data.user.email || "").toLowerCase() !== adminEmail()) return null;
  return data.user;
}

export async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) redirect(`${getAdminPath()}/login`);
  return user;
}

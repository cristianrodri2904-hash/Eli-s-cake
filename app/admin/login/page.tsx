import { redirect } from "next/navigation";
import { getAdminPath, getAdminUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdminUser()) redirect(getAdminPath());
  return (
    <main className="bg-dreamy grid min-h-dvh place-items-center p-4">
      <LoginForm configured={isSupabaseConfigured()} />
    </main>
  );
}

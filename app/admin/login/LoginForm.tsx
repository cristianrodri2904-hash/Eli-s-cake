"use client";
import Image from "next/image";
import { useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { login } from "../actions";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="glass-strong w-full max-w-sm space-y-5 rounded-[2rem] p-8">
      <div className="text-center">
        <Image src="/images/logo-256.png" alt="Eli's Cakes" width={88} height={88} className="mx-auto" />
        <h1 className="mt-3 font-display text-2xl font-bold text-plum-900">Panel de administración</h1>
        <p className="text-sm text-plum-500">Acceso exclusivo</p>
      </div>
      {!configured && <p className="rounded-2xl bg-amber-50 p-3 text-xs text-amber-700">Configura Supabase en las variables de entorno para habilitar el panel.</p>}
      <div><label className="label" htmlFor="email">Correo</label><input id="email" name="email" type="email" required autoComplete="username" className="input" /></div>
      <div><label className="label" htmlFor="password">Contraseña</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
      {state?.error && <p role="alert" className="rounded-2xl bg-blush-100 px-4 py-2 text-sm text-blush-500">{state.error}</p>}
      <button disabled={pending || !configured} className="btn-primary w-full py-3.5">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />} Ingresar
      </button>
    </form>
  );
}

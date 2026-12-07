"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { ExternalLink, LayoutDashboard, LogOut, Menu, MessageSquareQuote, Package, Percent, ShoppingBag, Tag, Users, X } from "lucide-react";
import { logout } from "@/app/admin/actions";

const nav = [
  { href: "", label: "Resumen", icon: LayoutDashboard },
  { href: "/pedidos", label: "Pedidos", icon: ShoppingBag },
  { href: "/productos", label: "Productos", icon: Package },
  { href: "/categorias", label: "Categorías", icon: Tag },
  { href: "/promociones", label: "Promociones", icon: Percent },
  { href: "/cotizaciones", label: "Cotizaciones", icon: MessageSquareQuote },
  { href: "/clientes", label: "Clientes", icon: Users },
];

export function AdminShell({ base, email, children }: { base: string; email: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const current = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\/admin/, "");

  const Nav = (
    <nav className="space-y-1">
      {nav.map((n) => {
        const active = n.href === "" ? current === "" || current === "/" : current.startsWith(n.href);
        return (
          <Link key={n.href} href={base + n.href} onClick={() => setOpen(false)} className={clsx("flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition", active ? "bg-white text-plum-900 shadow-soft" : "text-plum-100 hover:bg-white/10")}>
            <n.icon className="size-4" /> {n.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-plum-50 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className={clsx("fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-gradient-to-b from-plum-900 to-plum-800 p-5 transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="mb-8 flex items-center gap-3">
          <Image src="/images/logo-256.png" alt="" width={44} height={44} />
          <div>
            <p className="script text-2xl leading-none text-white">Eli&apos;s Cakes</p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-plum-300">Panel privado</p>
          </div>
        </div>
        {Nav}
        <div className="mt-auto space-y-2 border-t border-white/10 pt-4">
          <a href="/" target="_blank" className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-plum-200 hover:text-white"><ExternalLink className="size-3.5" /> Ver tienda</a>
          <p className="truncate px-4 text-[11px] text-plum-300">{email}</p>
          <form action={logout}>
            <button className="flex w-full items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-plum-100 hover:bg-white/10"><LogOut className="size-4" /> Cerrar sesión</button>
          </form>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-plum-950/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-plum-100 bg-white/80 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-xl hover:bg-plum-50" aria-label="Menú">{open ? <X /> : <Menu />}</button>
          <p className="script text-2xl text-plum-800">Eli&apos;s Cakes</p>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold text-plum-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-plum-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

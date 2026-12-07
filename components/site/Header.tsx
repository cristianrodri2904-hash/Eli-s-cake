"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { useRef } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import clsx from "clsx";
import { useCart, cartCount } from "@/lib/cart-store";
import { useHydrated } from "./StoreProvider";
import { waLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/icons";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/tienda", label: "Tienda" },
  { href: "/tienda?c=pasteles", label: "Pasteles" },
  { href: "/promociones", label: "Promociones" },
  { href: "/#contacto", label: "Contacto" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [pathname]);
  const bag = useAnimationControls();
  const prev = useRef(count);
  useEffect(() => {
    if (count > prev.current) bag.start({ rotate: [0, -16, 14, -8, 0], scale: [1, 1.25, 1], transition: { duration: 0.6 } });
    prev.current = count;
  }, [count, bag]);

  return (
    <motion.header initial={{ y: -100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <div
        className={clsx(
          "mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full px-3 py-2 transition-all duration-500 sm:px-5",
          scrolled ? "glass-strong" : "bg-white/30 backdrop-blur-md ring-1 ring-white/50"
        )}
      >
        <Link href="/" className="flex items-center gap-2.5" aria-label="Eli's Cakes — inicio">
          <Image src="/images/logo-256.png" alt="" width={48} height={48} priority className="size-11 transition-transform duration-500 hover:rotate-[-8deg] sm:size-12" />
          <span className="hidden leading-none sm:block">
            <span className="script block text-3xl text-plum-800">Eli&apos;s</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.35em] text-plum-500">Cakes</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {links.map((l) => {
            const active = l.href === pathname;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={clsx(
                  "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  active ? "text-plum-900" : "text-plum-700/80 hover:text-plum-900"
                )}
              >
                {active && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-white shadow-soft" />}
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a href={waLink("¡Hola Eli's Cakes! Quisiera información 🧁")} target="_blank" rel="noopener" className="hidden size-11 place-items-center rounded-full bg-[#25D366]/15 text-[#128C4A] transition hover:bg-[#25D366] hover:text-white sm:grid" aria-label="WhatsApp">
            <WhatsAppIcon />
          </a>
          <motion.button animate={bag} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={() => setOpen(true)} className="relative grid size-11 place-items-center rounded-full bg-plum-800 text-white shadow-glow transition-colors hover:bg-plum-700" aria-label={`Abrir carrito (${count} artículos)`}>
            <ShoppingBag className="size-5" />
            <AnimatePresence>
              {count > 0 && (
                <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-blush-400 px-1 text-[11px] font-bold text-white ring-2 ring-white">
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
          <button onClick={() => setMenu((m) => !m)} className="grid size-11 place-items-center rounded-full text-plum-800 hover:bg-white/60 lg:hidden" aria-label="Menú" aria-expanded={menu}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.nav
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            className="glass-strong mx-auto mt-2 max-w-7xl rounded-3xl p-3 lg:hidden"
            aria-label="Móvil"
          >
            {links.map((l, i) => (
              <motion.div key={l.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                <Link href={l.href} className="block rounded-2xl px-4 py-3 font-semibold text-plum-800 hover:bg-plum-50">
                  {l.label}
                </Link>
              </motion.div>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

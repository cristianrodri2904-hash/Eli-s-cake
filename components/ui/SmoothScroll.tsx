"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useCart } from "@/lib/cart-store";
import { useStore } from "@/components/site/StoreProvider";

/** Desplazamiento suave e inercial en toda la tienda */
export function SmoothScroll() {
  const cartOpen = useCart((s) => s.open);
  const { quoteProduct } = useStore();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 1, anchors: { offset: -90 } });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  useEffect(() => {
    const l = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (!l) return;
    if (cartOpen || quoteProduct) l.stop();
    else l.start();
  }, [cartOpen, quoteProduct]);

  return null;
}

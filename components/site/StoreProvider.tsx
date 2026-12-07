"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Product, Promotion } from "@/lib/types";

type Ctx = { promos: Promotion[]; shippingFee: number; quoteProduct: Product | null; openQuote: (p: Product | null) => void };
const StoreCtx = createContext<Ctx>({ promos: [], shippingFee: 35, quoteProduct: null, openQuote: () => {} });

export function StoreProvider({ promos, shippingFee, children }: { promos: Promotion[]; shippingFee: number; children: React.ReactNode }) {
  const [quoteProduct, openQuote] = useState<Product | null>(null);
  return <StoreCtx.Provider value={{ promos, shippingFee, quoteProduct, openQuote }}>{children}</StoreCtx.Provider>;
}

export const useStore = () => useContext(StoreCtx);

/** Evita desajustes de hidratación con el carrito guardado en localStorage */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

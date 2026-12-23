"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/lib/shop/sets";
import { ShopHeader } from "./ShopHeader";

const CheckoutDialog = dynamic(() => import("./CheckoutDialog"), { ssr: false });

type Shop = {
  /** True when the live stock says a product cannot be bought. */
  isOut: (slug: string) => boolean;
  /** Straight to payment with these items. The cart stays as it is. */
  pay: (items: CartItem[]) => void;
};

const ShopContext = createContext<Shop | null>(null);

export function useShop(): Shop {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop needs ShopShell around it");
  return shop;
}

/** Header and payment window of every store page. */
export function ShopShell({ outOfStock, category, children }: { outOfStock: string[]; category?: string; children: React.ReactNode }) {
  const [paying, setPaying] = useState<CartItem[] | null>(null);

  const isOut = useCallback((slug: string) => outOfStock.includes(slug), [outOfStock]);
  const shop = useMemo<Shop>(() => ({ isOut, pay: setPaying }), [isOut]);

  // Coming back from Stripe with the browser's back button can restore this page with the window still open
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPaying(null);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  return (
    <ShopContext.Provider value={shop}>
      <ShopHeader category={category} />
      {children}
      {paying && <CheckoutDialog items={paying} onClose={() => setPaying(null)} />}
    </ShopContext.Provider>
  );
}

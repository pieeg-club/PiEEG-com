"use client";

import { usePathname } from "next/navigation";
import { isShopPath } from "@/lib/shop/routes";

/** The redesigned store pages have their own header, and nothing floats over their bottom bar. */
export function HideOnShop({ children }: { children: React.ReactNode }) {
  return isShopPath(usePathname()) ? null : children;
}

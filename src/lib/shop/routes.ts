import type { ShopProduct } from "./products.ts";

export const FLAGSHIP_SLUGS = ["ironbci-32", "pieeg-16"] as const;
export type FlagshipSlug = (typeof FLAGSHIP_SLUGS)[number];

/** Every store page has its own header and is always light, except the demo payment page used in development. */
export const SHOP_PATH = /^\/store(\/(?!checkout\/demo)|$)/;

export function isShopPath(pathname: string | null | undefined): boolean {
  return SHOP_PATH.test(pathname ?? "");
}

export function isFlagship(slug: string): slug is FlagshipSlug {
  return (FLAGSHIP_SLUGS as readonly string[]).includes(slug);
}

/** Quote form opened with these items, e.g. /store/quote?items=ironbci-32:11,32ch-wet-cap:11 */
export function quoteHref(items: { slug: string; qty: number }[]): string {
  const value = items.filter((i) => i.qty > 0).map((i) => `${i.slug}:${i.qty}`).join(",");
  return value ? `/store/quote?items=${value}` : "/store/quote";
}

/** The page of the board a cap or a case is sold with, with that cap or case already chosen. */
export const withBoardHref = (product: ShopProduct) => `/store/${product.soldWith}?with=${product.group === "caps" ? "cap" : "case"}`;

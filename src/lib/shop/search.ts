import type { ShopProduct } from "./products.ts";

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ");

/** Finds a product by its name, use or platform. Every word typed has to match, in any order. */
export function matches(product: ShopProduct, text: string): boolean {
  const { name, line, card, search = "" } = product;
  const words = plain(text).split(" ").filter(Boolean);
  // "ironbci32" and "pieeg 16" find the same boards as their written names
  const haystack = plain(`${name} ${name.replace(/[^a-z0-9]/gi, "")} ${line} ${card.line} ${card.title ?? ""} ${search}`);
  return words.every((word) => haystack.includes(word));
}

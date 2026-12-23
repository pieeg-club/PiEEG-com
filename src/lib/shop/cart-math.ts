/** Cart rules without any browser code, so they can be tested. */
import { money, priceCart, progress, unitAfterDiscount } from "./pricing.ts";
import { BUYABLE_SLUGS, getShopProduct } from "./products.ts";
import { cents, SETS, type CartItem } from "./sets.ts";

export type Cart = Readonly<Record<string, number>>;

export const MAX_QTY = 500;

export const cleanQty = (value: unknown): number =>
  Math.min(MAX_QTY, Math.max(0, Math.floor(Number(value)) || 0));

/** Keeps only products the cart can hold. Whatever was stored, the result is safe to use. */
export function cleanCart(raw: unknown): Cart {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const cart: Record<string, number> = {};
  for (const slug of BUYABLE_SLUGS) {
    const qty = cleanQty(source[slug]);
    if (qty > 0) cart[slug] = qty;
  }
  return cart;
}

export const cartItems = (cart: Cart): CartItem[] =>
  BUYABLE_SLUGS.filter((slug) => cart[slug] > 0).map((slug) => ({ slug, qty: cart[slug] }));

export function priceItems(items: CartItem[]) {
  const lines = items.map(({ slug, qty }) => ({
    id: slug,
    unitCents: cents(slug),
    qty,
    isBoard: getShopProduct(slug).isBoard,
  }));
  const totals = priceCart(lines);
  return {
    ...totals,
    count: items.reduce((n, i) => n + i.qty, 0),
    lines: lines.map((line) => {
      const unitCents = unitAfterDiscount(line, totals.boards);
      return { slug: line.id, qty: line.qty, fullUnitCents: line.unitCents, unitCents, totalCents: unitCents * line.qty };
    }),
  };
}

export type Missing = { slug: string; qty: number; board: string; kind: "cap" | "case" };

/** Caps, then cases, that would complete the boards in the cart. */
export function missingItems(cart: Cart): Missing[] {
  const find = (kind: "cap" | "case") =>
    (Object.keys(SETS) as (keyof typeof SETS)[]).flatMap((board) => {
      const slug = SETS[board][kind];
      const qty = (cart[board] ?? 0) - (cart[slug] ?? 0);
      return qty > 0 ? [{ slug, qty, board, kind }] : [];
    });
  return [...find("cap"), ...find("case")];
}

/** The one offer above the bottom bar. */
export function cartOffer(cart: Cart, isOut: (slug: string) => boolean = () => false) {
  const next = missingItems(cart).find((m) => !isOut(m.slug));
  if (!next) return null;
  const price = money(next.qty * cents(next.slug));
  return next.kind === "cap"
    ? {
        ...next,
        text: `Recording the brain? Add ${next.qty > 1 ? "the caps" : "the cap"}`,
        action: `Add ${next.qty > 1 ? `${next.qty}, ` : ""}${price}`,
      }
    : { ...next, text: "Protect the board", action: `Add ${next.qty > 1 ? `${next.qty} cases` : "the case"}, ${price}` };
}

export { progress };

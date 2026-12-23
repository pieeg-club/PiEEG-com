/** Quote form rules without any browser code, so they can be tested. */
import { priceItems, cleanQty } from "./cart-math.ts";
import { getShopProduct, isShopProduct, PRODUCTS } from "./products.ts";
import type { CartItem } from "./sets.ts";

export type QuoteItems = Readonly<Record<string, number>>;

/** Reads "ironbci-32:11,32ch-wet-cap:11". Unknown products and wrong numbers are left out. */
export function readItems(value: string | null | undefined): QuoteItems {
  const items: Record<string, number> = {};
  for (const part of (value ?? "").split(",")) {
    const [slug, qty = "1"] = part.split(":");
    if (isShopProduct(slug) && cleanQty(qty) > 0) items[slug] = cleanQty(qty);
  }
  return items;
}

export const quoteItems = (items: QuoteItems): CartItem[] =>
  PRODUCTS.filter((p) => items[p.slug] > 0).map((p) => ({ slug: p.slug, qty: items[p.slug] }));

/** The caps that would complete the boards of the quote. The 8-channel boards take the dry or the wet cap. */
export function capOffer(items: QuoteItems): CartItem | null {
  const n = (slug: string) => items[slug] ?? 0;
  const pairs: [boards: number, caps: number, cap: string][] = [
    [n("ironbci-32"), n("32ch-wet-cap"), "32ch-wet-cap"],
    [n("pieeg-16"), n("16ch-cap"), "16ch-cap"],
    [n("pieeg") + n("ironbci"), n("8ch-dry-cap") + n("8ch-wet-cap"), "8ch-dry-cap"],
  ];
  const next = pairs.find(([boards, caps]) => boards > caps);
  return next ? { slug: next[2], qty: next[0] - next[1] } : null;
}

export const PAYMENTS = [
  { id: "invoice_po", label: "Purchase order" },
  { id: "wire_transfer", label: "Bank transfer" },
  { id: "credit_card", label: "Card" },
  { id: "grant_quote", label: "Grant application" },
] as const;
export type Payment = (typeof PAYMENTS)[number]["id"];

export type QuoteFields = { email: string; name: string; org: string; country: string; phone: string; note: string };

export const FIELD_ERRORS: Partial<Record<keyof QuoteFields, string>> = {
  email: "Enter your email, for example name@university.edu",
  name: "Enter your name",
  org: "Enter your university or organisation",
  country: "Enter the country we ship to",
};

export function wrongFields(fields: QuoteFields): (keyof QuoteFields)[] {
  return (Object.keys(FIELD_ERRORS) as (keyof QuoteFields)[]).filter((key) =>
    key === "email" ? !/^\S+@\S+\.\S{2,}$/.test(fields.email.trim()) : !fields[key].trim()
  );
}

/** What the backend receives at POST /v1/orders. */
export function quotePayload(items: QuoteItems, fields: QuoteFields, payment: Payment | null) {
  const list = quoteItems(items);
  const { percent, boards } = priceItems(list);
  const open = list.map((i) => getShopProduct(i.slug)).filter((p) => p.priceUsd === null);
  const notes = [
    fields.note.trim(),
    percent > 0 ? `Shown to the buyer: ${percent}% off ${boards} boards.` : "",
    open.length > 0 ? `Price to set in the quote: ${open.map((p) => p.name).join(", ")}.` : "",
  ].filter(Boolean);
  return {
    contactName: fields.name.trim(),
    email: fields.email.trim(),
    organization: fields.org.trim(),
    country: fields.country.trim(),
    phone: fields.phone.trim() || undefined,
    items: list.map(({ slug, qty }) => {
      const product = getShopProduct(slug);
      return { productId: slug, productName: product.name, quantity: qty, unitPrice: product.priceUsd ?? 0 };
    }),
    paymentPreference: payment ?? "flexible",
    notes: notes.join("\n") || undefined,
  };
}

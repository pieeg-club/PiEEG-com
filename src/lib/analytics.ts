import type { CompletedOrderReceipt, NormalizedCartLine } from "@/lib/direct-checkout";
import { priceItems } from "@/lib/shop/cart-math";
import { getShopProduct } from "@/lib/shop/products";
import type { CartItem } from "@/lib/shop/sets";

type GtagFn = (command: string, targetOrEvent: string, params?: Record<string, unknown>) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
  }
}

const DEFAULT_GOOGLE_ADS_CONVERSION_SEND_TO = "AW-18467963184/NK-nCKfm5oIdELCCm-ZE";

const STRIPE_PURCHASE_ADS_SEND_TO =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_SEND_TO || DEFAULT_GOOGLE_ADS_CONVERSION_SEND_TO;

function getGtag(): GtagFn | null {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return null;
  }
  return window.gtag;
}

function toGaItems(lines: NormalizedCartLine[]) {
  return lines.map((line) => ({
    item_id: line.sku,
    item_name: line.name,
    price: line.unitPriceUsd,
    quantity: line.quantity,
  }));
}

/** Store events. Prices come from the store's product list, after the volume discount. */
export function trackShop(
  event: "view_item" | "add_to_cart" | "remove_from_cart" | "view_cart" | "generate_lead",
  items: CartItem[]
): void {
  const gtag = getGtag();
  if (!gtag || items.length === 0) return;

  const { lines, totalCents } = priceItems(items);
  gtag("event", event, {
    currency: "USD",
    value: totalCents / 100,
    items: lines.map((line) => {
      const product = getShopProduct(line.slug);
      return {
        item_id: product.sku ?? product.slug,
        item_name: product.name,
        price: line.unitCents / 100,
        quantity: line.qty,
      };
    }),
  });
}

export function trackStripeBeginCheckout(params: {
  lines: NormalizedCartLine[];
  valueUsd: number;
  shippingUsd?: number;
  shippingTier?: string;
  country: string;
}): void {
  const gtag = getGtag();
  if (!gtag || params.lines.length === 0) return;

  gtag("event", "begin_checkout", {
    currency: "USD",
    value: params.valueUsd,
    shipping: params.shippingUsd ?? 0,
    shipping_tier: params.shippingTier,
    country: params.country,
    items: toGaItems(params.lines),
    transport_type: "beacon",
  });
}

export function trackStripePurchase(receipt: CompletedOrderReceipt): void {
  if (receipt.mode !== "stripe") return;

  const gtag = getGtag();
  if (!gtag) return;

  const transactionId = receipt.orderRef || receipt.sessionId;
  const dedupeKey = `pieeg_ga_purchase_${receipt.sessionId || receipt.orderRef}`;

  try {
    if (window.sessionStorage.getItem(dedupeKey) === "1") return;
  } catch {
    // Ignore storage access errors in restricted browsers
  }

  gtag("event", "purchase", {
    transaction_id: transactionId,
    currency: "USD",
    value: receipt.totalUsd,
    tax: receipt.taxUsd,
    shipping: receipt.shippingUsd,
    items: toGaItems(receipt.lines),
    transport_type: "beacon",
  });

  gtag("event", "conversion", {
    send_to: STRIPE_PURCHASE_ADS_SEND_TO,
    value: receipt.totalUsd,
    currency: "USD",
    transaction_id: transactionId,
    transport_type: "beacon",
  });

  try {
    window.sessionStorage.setItem(dedupeKey, "1");
  } catch {
    // Ignore storage access errors
  }
}

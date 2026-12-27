import type { CompletedOrderReceipt, NormalizedCartLine } from "@/lib/direct-checkout";
import {
  trackMetaAddToCart,
  trackMetaInitiateCheckout,
  trackMetaPageView,
  trackMetaPurchase,
  trackMetaViewContent,
} from "@/lib/meta-pixel";
import { trackXPurchase } from "@/lib/x-pixel";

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

export function trackPageView(): void {
  trackMetaPageView();
}

export function trackViewContent(params: {
  id: string;
  name: string;
  category?: string;
  valueUsd?: number;
}): void {
  trackMetaViewContent(params);
}

export function trackAddToCart(params: {
  lines: NormalizedCartLine[];
  valueUsd: number;
}): void {
  trackMetaAddToCart(params);
}

export function trackDirectViewCart(params: {
  lines: NormalizedCartLine[];
  valueUsd: number;
}): void {
  if (params.lines.length === 0) return;

  const gtag = getGtag();
  if (!gtag) return;

  gtag("event", "view_cart", {
    currency: "USD",
    value: params.valueUsd,
    items: toGaItems(params.lines),
  });
}

export function trackStripeBeginCheckout(params: {
  lines: NormalizedCartLine[];
  valueUsd: number;
  shippingUsd?: number;
  shippingTier?: string;
  country: string;
}): void {
  if (params.lines.length === 0) return;

  trackMetaInitiateCheckout({
    lines: params.lines,
    valueUsd: params.valueUsd,
  });

  const gtag = getGtag();
  if (!gtag) return;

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

  trackMetaPurchase(receipt);
  trackXPurchase(receipt);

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

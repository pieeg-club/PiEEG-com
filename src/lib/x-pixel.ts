import type { CompletedOrderReceipt } from "@/lib/direct-checkout";

export const X_PIXEL_ID = process.env.NEXT_PUBLIC_X_PIXEL_ID || "rog87";
export const X_PURCHASE_EVENT_ID =
  process.env.NEXT_PUBLIC_X_PURCHASE_EVENT_ID || "tw-rog87-rog8c";

type TwqFn = ((
  command: string,
  targetOrEvent: string,
  params?: Record<string, unknown>
) => void) & {
  exe?: (...args: unknown[]) => void;
  queue?: unknown[];
  version?: string;
};

declare global {
  interface Window {
    twq?: TwqFn;
  }
}

function getTwq(): TwqFn | null {
  if (typeof window === "undefined" || typeof window.twq !== "function") {
    return null;
  }
  return window.twq;
}

export function trackXPurchase(receipt: CompletedOrderReceipt): void {
  if (receipt.mode !== "stripe" || typeof window === "undefined") return;

  const twq = getTwq();
  if (!twq) return;

  const transactionId = receipt.orderRef || receipt.sessionId;
  const dedupeKey = `pieeg_x_purchase_${receipt.sessionId || receipt.orderRef}`;

  try {
    if (window.sessionStorage.getItem(dedupeKey) === "1") return;
  } catch {
    // Ignore storage access errors in restricted browsers
  }

  const payload: Record<string, unknown> = {
    value: receipt.totalUsd,
    currency: "USD",
    conversion_id: transactionId,
    contents: receipt.lines.map((line) => ({
      content_id: line.sku || line.slug,
      content_name: line.name,
      content_price: line.unitPriceUsd,
      num_items: line.quantity,
    })),
  };

  if (receipt.customerEmail) {
    payload.email_address = receipt.customerEmail.trim().toLowerCase();
  }

  twq("event", X_PURCHASE_EVENT_ID, payload);

  try {
    window.sessionStorage.setItem(dedupeKey, "1");
  } catch {
    // Ignore storage access errors
  }
}

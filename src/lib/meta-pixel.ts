import type { CompletedOrderReceipt, NormalizedCartLine } from "@/lib/direct-checkout";

export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID || "2264067007480046";

type FbqFn = ((
  command: string,
  eventOrId: string,
  params?: Record<string, unknown>,
  options?: { eventID?: string }
) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  push?: (...args: unknown[]) => void;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

export interface MetaUserDataInput {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export function generateMetaEventId(prefix = "evt"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getFbq(): FbqFn | null {
  if (typeof window === "undefined" || typeof window.fbq !== "function") {
    return null;
  }
  return window.fbq;
}

function splitFullName(fullName?: string): { firstName?: string; lastName?: string } {
  const trimmed = fullName?.trim();
  if (!trimmed) return {};
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0] };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

function sendToCapi(payload: {
  eventName: string;
  eventId: string;
  eventSourceUrl?: string;
  customData?: Record<string, unknown>;
  userData?: MetaUserDataInput;
  useBeacon?: boolean;
}): void {
  if (typeof window === "undefined") return;

  const body = JSON.stringify({
    eventName: payload.eventName,
    eventId: payload.eventId,
    eventSourceUrl: payload.eventSourceUrl || window.location.href,
    customData: payload.customData,
    userData: payload.userData,
  });

  if (payload.useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    try {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/meta/capi", blob)) {
        return;
      }
    } catch {
      // Fall back to keepalive fetch
    }
  }

  fetch("/api/meta/capi", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {
    // Never surface tracking errors to users
  });
}

function trackMetaEvent(params: {
  eventName: string;
  isCustom?: boolean;
  eventId?: string;
  customData?: Record<string, unknown>;
  userData?: MetaUserDataInput;
  useBeacon?: boolean;
}): void {
  if (typeof window === "undefined") return;

  const eventId = params.eventId || generateMetaEventId(params.eventName.toLowerCase());
  const fbq = getFbq();

  if (fbq) {
    const command = params.isCustom ? "trackCustom" : "track";
    fbq(command, params.eventName, params.customData || {}, { eventID: eventId });
  }

  sendToCapi({
    eventName: params.eventName,
    eventId,
    eventSourceUrl: window.location.href,
    customData: params.customData,
    userData: params.userData,
    useBeacon: params.useBeacon,
  });
}

export function trackMetaPageView(): void {
  trackMetaEvent({
    eventName: "PageView",
  });
}

export function trackMetaViewContent(params: {
  id: string;
  name: string;
  category?: string;
  valueUsd?: number;
}): void {
  const customData: Record<string, unknown> = {
    content_ids: [params.id],
    content_name: params.name,
    content_type: "product",
  };
  if (params.category) customData.content_category = params.category;
  if (typeof params.valueUsd === "number" && Number.isFinite(params.valueUsd)) {
    customData.value = params.valueUsd;
    customData.currency = "USD";
  }

  trackMetaEvent({
    eventName: "ViewContent",
    customData,
  });
}

function toMetaContents(lines: NormalizedCartLine[]) {
  return lines.map((line) => ({
    id: line.sku || line.slug,
    quantity: line.quantity,
    item_price: line.unitPriceUsd,
  }));
}

export function trackMetaAddToCart(params: {
  lines: NormalizedCartLine[];
  valueUsd: number;
}): void {
  if (params.lines.length === 0) return;

  trackMetaEvent({
    eventName: "AddToCart",
    customData: {
      content_ids: params.lines.map((l) => l.sku || l.slug),
      contents: toMetaContents(params.lines),
      content_type: "product",
      num_items: params.lines.reduce((s, l) => s + l.quantity, 0),
      value: params.valueUsd,
      currency: "USD",
    },
  });
}

export function trackMetaInitiateCheckout(params: {
  lines: NormalizedCartLine[];
  valueUsd: number;
}): void {
  if (params.lines.length === 0) return;

  trackMetaEvent({
    eventName: "InitiateCheckout",
    useBeacon: true,
    customData: {
      content_ids: params.lines.map((l) => l.sku || l.slug),
      contents: toMetaContents(params.lines),
      content_type: "product",
      num_items: params.lines.reduce((s, l) => s + l.quantity, 0),
      value: params.valueUsd,
      currency: "USD",
    },
  });
}

export function trackMetaPurchase(receipt: CompletedOrderReceipt): void {
  if (receipt.mode !== "stripe" || typeof window === "undefined") return;

  const transactionId = receipt.orderRef || receipt.sessionId;
  const dedupeKey = `pieeg_meta_purchase_${receipt.sessionId || receipt.orderRef}`;

  try {
    if (window.sessionStorage.getItem(dedupeKey) === "1") return;
  } catch {
    // Ignore storage access errors in restricted browsers
  }

  const { firstName, lastName } = splitFullName(receipt.customerName);

  trackMetaEvent({
    eventName: "Purchase",
    eventId: `purchase_${transactionId}`,
    useBeacon: true,
    customData: {
      order_id: transactionId,
      content_ids: receipt.lines.map((l) => l.sku || l.slug),
      contents: toMetaContents(receipt.lines),
      content_type: "product",
      num_items: receipt.lines.reduce((s, l) => s + l.quantity, 0),
      value: receipt.totalUsd,
      currency: "USD",
    },
    userData: {
      email: receipt.customerEmail,
      phone: receipt.customerPhone,
      firstName,
      lastName,
      city: receipt.shippingAddress?.city,
      state: receipt.shippingAddress?.state,
      postalCode: receipt.shippingAddress?.postalCode,
      country: receipt.shippingAddress?.country,
    },
  });

  try {
    window.sessionStorage.setItem(dedupeKey, "1");
  } catch {
    // Ignore storage access errors
  }
}

export function trackMetaLead(params: {
  contentName: string;
  valueUsd?: number;
  fullName?: string;
  userData?: MetaUserDataInput;
}): void {
  const customData: Record<string, unknown> = {
    content_name: params.contentName,
  };
  if (typeof params.valueUsd === "number" && Number.isFinite(params.valueUsd)) {
    customData.value = params.valueUsd;
    customData.currency = "USD";
  }

  const nameParts = splitFullName(params.fullName);

  trackMetaEvent({
    eventName: "Lead",
    customData,
    userData: {
      ...nameParts,
      ...params.userData,
    },
  });
}

export function trackMetaCompleteRegistration(params: {
  contentName: string;
  userData?: MetaUserDataInput;
}): void {
  trackMetaEvent({
    eventName: "CompleteRegistration",
    customData: {
      content_name: params.contentName,
      status: true,
    },
    userData: params.userData,
  });
}

export function trackMetaOutboundClick(params: {
  distributor: string;
  destinationUrl: string;
  linkText?: string;
}): void {
  trackMetaEvent({
    eventName: "OutboundClick",
    isCustom: true,
    useBeacon: true,
    customData: {
      distributor: params.distributor,
      destination_url: params.destinationUrl,
      ...(params.linkText ? { content_name: params.linkText.slice(0, 120) } : {}),
    },
  });
}

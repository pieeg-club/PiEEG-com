import { getStoreProduct, type StoreProduct } from "./store-catalog";

export type LiveAvailabilityStatus = "InStock" | "OutOfStock";

export interface LiveAvailabilitySnapshot {
  updatedAt: string | null;
  items: Record<string, LiveAvailabilityStatus>;
}

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_PIEEG_CLOUD_URL ||
  "https://pieeg-cloud.fly.dev"
).replace(/\/$/, "");

const CLIENT_CACHE_TTL_MS = 60_000;
let clientCache: { snapshot: LiveAvailabilitySnapshot; expiresAt: number } | null = null;
let clientInFlight: Promise<LiveAvailabilitySnapshot | null> | null = null;

function parseSnapshot(data: unknown): LiveAvailabilitySnapshot | null {
  if (!data || typeof data !== "object") return null;
  const candidate = data as Partial<LiveAvailabilitySnapshot>;
  if (!candidate.items || typeof candidate.items !== "object") return null;
  return {
    updatedAt: typeof candidate.updatedAt === "string" ? candidate.updatedAt : null,
    items: candidate.items as Record<string, LiveAvailabilityStatus>,
  };
}

export async function getLiveAvailability(): Promise<LiveAvailabilitySnapshot | null> {
  try {
    const res = await fetch(`${API_BASE}/v1/store/availability`, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(2500),
      headers: { Accept: "application/json" },
    });

    if (!res.ok) return null;
    return parseSnapshot(await res.json());
  } catch {
    return null;
  }
}

export async function fetchClientLiveAvailability(options?: {
  force?: boolean;
}): Promise<LiveAvailabilitySnapshot | null> {
  const force = Boolean(options?.force);
  if (!force && clientCache && clientCache.expiresAt > Date.now()) {
    return clientCache.snapshot;
  }
  if (!force && clientInFlight) {
    return clientInFlight;
  }

  const req = (async () => {
    try {
      const res = await fetch(`${API_BASE}/v1/store/availability`, {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) return clientCache?.snapshot ?? null;
      const snapshot = parseSnapshot(await res.json());
      if (snapshot) {
        clientCache = { snapshot, expiresAt: Date.now() + CLIENT_CACHE_TTL_MS };
      }
      return snapshot ?? clientCache?.snapshot ?? null;
    } catch {
      return clientCache?.snapshot ?? null;
    }
  })();

  if (!force) {
    clientInFlight = req;
    req.finally(() => {
      if (clientInFlight === req) {
        clientInFlight = null;
      }
    });
  }
  return req;
}

function normalizeElecrowPath(rawUrl: string): string {
  try {
    return new URL(rawUrl.trim(), "https://www.elecrow.com").pathname.replace(/\/+$/, "").toLowerCase();
  } catch {
    return rawUrl.trim().replace(/^https?:\/\/[^/]+/i, "").replace(/\/+$/, "").toLowerCase();
  }
}

export function applyLiveAvailabilityToProduct(
  product: StoreProduct,
  snapshot: LiveAvailabilitySnapshot | null
): StoreProduct {
  if (!snapshot || !product.elecrowUrl) return product;
  if (product.availability === "Kickstarter" || product.availability === "ComingSoon") {
    return product;
  }

  const liveStatus = snapshot.items[normalizeElecrowPath(product.elecrowUrl)];
  if (liveStatus !== "InStock" && liveStatus !== "OutOfStock") return product;

  return {
    ...product,
    availability: liveStatus,
  };
}

export function applyLiveAvailability(
  products: StoreProduct[],
  snapshot: LiveAvailabilitySnapshot | null
): StoreProduct[] {
  if (!snapshot) return products;
  return products.map((product) => applyLiveAvailabilityToProduct(product, snapshot));
}

export function getProductLiveAvailability(
  slug: string,
  snapshot: LiveAvailabilitySnapshot | null
): StoreProduct["availability"] | null {
  const base = getStoreProduct(slug);
  if (!base) return null;
  return applyLiveAvailabilityToProduct(base, snapshot).availability;
}

export function isDirectCheckoutAvailable(
  primarySlug: string,
  snapshot: LiveAvailabilitySnapshot | null,
  addonSlug?: string
): boolean {
  const primary = getStoreProduct(primarySlug);
  if (!primary?.directCheckout) return false;
  if (applyLiveAvailabilityToProduct(primary, snapshot).availability !== "InStock") {
    return false;
  }
  if (addonSlug) {
    const addon = getStoreProduct(addonSlug);
    if (!addon || applyLiveAvailabilityToProduct(addon, snapshot).availability !== "InStock") {
      return false;
    }
  }
  return true;
}

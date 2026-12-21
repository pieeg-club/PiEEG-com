import type { StoreProduct } from "./store-catalog";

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

export async function getLiveAvailability(): Promise<LiveAvailabilitySnapshot | null> {
  try {
    const res = await fetch(`${API_BASE}/v1/store/availability`, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(2500),
      headers: { Accept: "application/json" },
    });

    if (!res.ok) return null;
    const data = (await res.json()) as Partial<LiveAvailabilitySnapshot>;
    if (!data || typeof data.items !== "object" || data.items == null) return null;

    return {
      updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : null,
      items: data.items as Record<string, LiveAvailabilityStatus>,
    };
  } catch {
    return null;
  }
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

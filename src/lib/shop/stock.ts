import { getAllStoreProducts } from "@/lib/store-catalog";
import { applyLiveAvailability, getLiveAvailability } from "@/lib/store-availability";

/** Slugs that cannot be bought right now, from the same live stock as the rest of the store. */
export async function getOutOfStock(): Promise<string[]> {
  const products = applyLiveAvailability(getAllStoreProducts(), await getLiveAvailability());
  return products.filter((p) => p.availability === "OutOfStock").map((p) => p.slug);
}

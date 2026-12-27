import { STORE_PRODUCTS, type StoreProduct } from "@/lib/store-catalog";

export interface DirectCheckoutItemCatalog {
  slug: string;
  name: string;
  displayName: string;
  shortLabel: string;
  sku: string;
  unitPriceUsd: number;
  weightGrams: number;
  image: string;
  isPrimary?: boolean;
  companions?: string[];
  elecrowUrl?: string;
  storePath: string;
  hardwarePath: string;
  githubUrl?: string;
  tagline: string;
}

function toDirectItem(
  product: StoreProduct,
  isPrimary: boolean
): DirectCheckoutItemCatalog | null {
  const price = isPrimary
    ? (product.directPrice ?? (typeof product.price === "number" ? product.price : null))
    : (typeof product.price === "number" ? product.price : null);
  if (typeof price !== "number" || !product.sku) return null;

  return {
    slug: product.slug,
    name: product.name,
    displayName: product.name,
    shortLabel: product.shortName || product.name,
    sku: product.sku,
    unitPriceUsd: price,
    weightGrams: product.weightGrams ?? 100,
    image: product.heroImage,
    isPrimary,
    companions: isPrimary ? product.directCompanions : undefined,
    elecrowUrl: product.elecrowUrl,
    storePath: product.storePath,
    hardwarePath: product.hardwarePath,
    githubUrl: product.githubUrl,
    tagline: product.tagline,
  };
}

// Single source of truth: derived automatically from STORE_PRODUCTS.
// To enable Buy Direct for a new product, set `directCheckout: true` (plus `directPrice`,
// `weightGrams`, and optional `directCompanions`) on its entry in `src/lib/store-catalog.ts`.
const productBySlug = new Map(STORE_PRODUCTS.map((p) => [p.slug, p]));
const catalogMap: Record<string, DirectCheckoutItemCatalog> = {};
const companionToPrimaryMap = new Map<string, string>();

for (const product of STORE_PRODUCTS) {
  if (!product.directCheckout) continue;
  const primaryItem = toDirectItem(product, true);
  if (!primaryItem) continue;
  catalogMap[product.slug] = primaryItem;

  for (const compSlug of product.directCompanions ?? []) {
    if (!companionToPrimaryMap.has(compSlug)) {
      companionToPrimaryMap.set(compSlug, product.slug);
    }
    if (!catalogMap[compSlug]) {
      const compProduct = productBySlug.get(compSlug);
      const compItem = compProduct ? toDirectItem(compProduct, false) : null;
      if (compItem) {
        catalogMap[compSlug] = compItem;
      }
    }
  }
}

export const DIRECT_CHECKOUT_CATALOG: Record<string, DirectCheckoutItemCatalog> = catalogMap;

export function getDirectCompanions(primarySlug: string): DirectCheckoutItemCatalog[] {
  const slugs = DIRECT_CHECKOUT_CATALOG[primarySlug]?.companions ?? [];
  return slugs
    .map((slug) => DIRECT_CHECKOUT_CATALOG[slug])
    .filter((item): item is DirectCheckoutItemCatalog => Boolean(item));
}

export function getDirectPrimaryForCompanion(
  companionSlug: string
): DirectCheckoutItemCatalog | undefined {
  const primarySlug = companionToPrimaryMap.get(companionSlug);
  return primarySlug ? DIRECT_CHECKOUT_CATALOG[primarySlug] : undefined;
}

export function isDirectCompanionSlug(slug: string): boolean {
  return companionToPrimaryMap.has(slug);
}

export function getPrimaryDirectProduct(
  lines?: Array<{ slug: string }>
): DirectCheckoutItemCatalog | undefined {
  if (!Array.isArray(lines)) return undefined;
  const match = lines.find((l) => Boolean(DIRECT_CHECKOUT_CATALOG[l.slug]?.isPrimary));
  return match ? DIRECT_CHECKOUT_CATALOG[match.slug] : undefined;
}

export interface CartLineInput {
  slug: string;
  quantity: number;
}

export interface NormalizedCartLine {
  slug: string;
  name: string;
  shortLabel: string;
  sku: string;
  quantity: number;
  unitPriceUsd: number;
  lineTotalUsd: number;
  unitWeightGrams: number;
  lineWeightGrams: number;
  image: string;
}

export interface ShippingOptionQuote {
  id: string;
  label: string;
  rawCarrier: string;
  priceUsd: number;
  minDays: number;
  maxDays: number;
  speedTier: "economy" | "express";
}

export interface ShippingQuoteResult {
  country: string;
  weightGrams: number;
  currency: "USD";
  source: "live" | "fallback";
  rates: ShippingOptionQuote[];
}

export interface ShippingCountryOption {
  code: string;
  name: string;
  popular?: boolean;
}

export const SHIPPING_COUNTRIES: ShippingCountryOption[] = [
  { code: "GB", name: "United Kingdom", popular: true },
  { code: "US", name: "United States", popular: true },
  { code: "DE", name: "Germany", popular: true },
  { code: "FR", name: "France", popular: true },
  { code: "CA", name: "Canada", popular: true },
  { code: "AU", name: "Australia", popular: true },
  { code: "CH", name: "Switzerland", popular: true },
  { code: "NL", name: "Netherlands", popular: true },
  { code: "JP", name: "Japan", popular: true },
  { code: "SG", name: "Singapore", popular: true },
  { code: "AE", name: "United Arab Emirates" },
  { code: "AR", name: "Argentina" },
  { code: "AT", name: "Austria" },
  { code: "BE", name: "Belgium" },
  { code: "BG", name: "Bulgaria" },
  { code: "BR", name: "Brazil" },
  { code: "CL", name: "Chile" },
  { code: "CN", name: "China" },
  { code: "CO", name: "Colombia" },
  { code: "CY", name: "Cyprus" },
  { code: "CZ", name: "Czechia" },
  { code: "DK", name: "Denmark" },
  { code: "EE", name: "Estonia" },
  { code: "EG", name: "Egypt" },
  { code: "ES", name: "Spain" },
  { code: "FI", name: "Finland" },
  { code: "GR", name: "Greece" },
  { code: "HK", name: "Hong Kong SAR" },
  { code: "HR", name: "Croatia" },
  { code: "HU", name: "Hungary" },
  { code: "ID", name: "Indonesia" },
  { code: "IE", name: "Ireland" },
  { code: "IL", name: "Israel" },
  { code: "IN", name: "India" },
  { code: "IS", name: "Iceland" },
  { code: "IT", name: "Italy" },
  { code: "KR", name: "South Korea" },
  { code: "LT", name: "Lithuania" },
  { code: "LU", name: "Luxembourg" },
  { code: "LV", name: "Latvia" },
  { code: "MA", name: "Morocco" },
  { code: "MT", name: "Malta" },
  { code: "MX", name: "Mexico" },
  { code: "MY", name: "Malaysia" },
  { code: "NO", name: "Norway" },
  { code: "NZ", name: "New Zealand" },
  { code: "PH", name: "Philippines" },
  { code: "PL", name: "Poland" },
  { code: "PT", name: "Portugal" },
  { code: "QA", name: "Qatar" },
  { code: "RO", name: "Romania" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "SE", name: "Sweden" },
  { code: "SI", name: "Slovenia" },
  { code: "SK", name: "Slovakia" },
  { code: "TH", name: "Thailand" },
  { code: "TR", name: "Turkey" },
  { code: "TW", name: "Taiwan" },
  { code: "UA", name: "Ukraine" },
  { code: "VN", name: "Vietnam" },
  { code: "ZA", name: "South Africa" },
];

export function getCountryName(code: string): string {
  const upper = code.trim().toUpperCase();
  return SHIPPING_COUNTRIES.find((c) => c.code === upper)?.name || upper;
}

export function isValidCountryCode(code: string): boolean {
  const upper = code.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(upper) && SHIPPING_COUNTRIES.some((c) => c.code === upper);
}

/**
 * Best-effort client-side country guess from browser timezone / locale so the
 * buyer immediately sees accurate shipping rates without extra clicks.
 */
export function detectDefaultCountryClient(): string {
  if (typeof window === "undefined") return "GB";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const tzMap: Record<string, string> = {
      "Europe/London": "GB",
      "Europe/Dublin": "IE",
      "Europe/Berlin": "DE",
      "Europe/Paris": "FR",
      "Europe/Amsterdam": "NL",
      "Europe/Zurich": "CH",
      "Europe/Madrid": "ES",
      "Europe/Rome": "IT",
      "Europe/Stockholm": "SE",
      "Europe/Warsaw": "PL",
      "Europe/Vienna": "AT",
      "Europe/Brussels": "BE",
      "Asia/Tokyo": "JP",
      "Asia/Singapore": "SG",
      "Asia/Seoul": "KR",
      "Asia/Hong_Kong": "HK",
      "Australia/Sydney": "AU",
      "Australia/Melbourne": "AU",
      "America/Toronto": "CA",
      "America/Vancouver": "CA",
    };
    if (tzMap[tz]) return tzMap[tz];
    if (tz.startsWith("America/")) return "US";
    if (tz.startsWith("Australia/")) return "AU";

    const lang = navigator.language || "";
    const parts = lang.split("-");
    if (parts.length >= 2) {
      const region = parts[parts.length - 1].toUpperCase();
      if (isValidCountryCode(region)) return region;
    }
  } catch {
    // Ignore and default to GB
  }
  return "US";
}

export function normalizeDirectCart(items: CartLineInput[]): {
  lines: NormalizedCartLine[];
  subtotalUsd: number;
  totalUnits: number;
  totalWeightGrams: number;
} {
  const merged = new Map<string, number>();
  for (const raw of items) {
    if (!raw || typeof raw.slug !== "string") continue;
    const spec = DIRECT_CHECKOUT_CATALOG[raw.slug];
    if (!spec) continue;
    const qty = Math.floor(Number(raw.quantity) || 0);
    if (qty <= 0) continue;
    merged.set(spec.slug, Math.min(25, (merged.get(spec.slug) || 0) + qty));
  }

  // Ensure primary product is always present if empty or valid
  const lines: NormalizedCartLine[] = [];
  for (const [slug, quantity] of merged.entries()) {
    const spec = DIRECT_CHECKOUT_CATALOG[slug];
    if (!spec) continue;
    lines.push({
      slug: spec.slug,
      name: spec.name,
      shortLabel: spec.shortLabel,
      sku: spec.sku,
      quantity,
      unitPriceUsd: spec.unitPriceUsd,
      lineTotalUsd: Number((spec.unitPriceUsd * quantity).toFixed(2)),
      unitWeightGrams: spec.weightGrams,
      lineWeightGrams: spec.weightGrams * quantity,
      image: spec.image,
    });
  }

  const subtotalUsd = Number(lines.reduce((s, l) => s + l.lineTotalUsd, 0).toFixed(2));
  const totalUnits = lines.reduce((s, l) => s + l.quantity, 0);
  const totalWeightGrams = Math.max(100, lines.reduce((s, l) => s + l.lineWeightGrams, 0));

  return { lines, subtotalUsd, totalUnits, totalWeightGrams };
}

export function parseElecrowCarrier(rawCarrier: string, rawPrice: number): ShippingOptionQuote | null {
  if (!rawCarrier || rawCarrier === "None" || !Number.isFinite(rawPrice) || rawPrice <= 0) {
    return null;
  }

  // Match e.g. "ShenZhenDHL(2-5 Business Days)" or "Economy Express ZT (10-12 Business Days)"
  const daysMatch = rawCarrier.match(/\((\d+)\s*-\s*(\d+)\s*Business\s*Days\)/i);
  const minDays = daysMatch ? Math.max(1, parseInt(daysMatch[1], 10)) : 5;
  const maxDays = daysMatch ? Math.max(minDays, parseInt(daysMatch[2], 10)) : 10;

  const baseName = rawCarrier
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();

  let label = baseName;
  if (/shenzhendhl|^dhl/i.test(baseName)) {
    label = "DHL Express";
  } else if (/fedex\s*ip/i.test(baseName)) {
    label = "FedEx International Priority";
  } else if (/ups\s*direct/i.test(baseName)) {
    label = "UPS Direct Line";
  } else if (/^ups/i.test(baseName)) {
    label = "UPS Worldwide Saver";
  } else if (/economy\s*express\s*zt/i.test(baseName)) {
    label = "Tracked Economy Air (ZT)";
  } else if (/economy\s*express/i.test(baseName)) {
    label = "Tracked Economy Express";
  } else if (/ocs\/ana/i.test(baseName)) {
    label = "OCS / ANA Express";
  } else if (/ocs\/eec/i.test(baseName)) {
    label = "OCS / EEC Express";
  }

  const id = rawCarrier
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  const speedTier: "economy" | "express" = maxDays <= 6 || /dhl|fedex|ups\s*\(/i.test(rawCarrier) ? "express" : "economy";

  // Round up to nearest cent so pass-through never under-collects Elecrow's fee
  const priceUsd = Math.ceil(rawPrice * 100) / 100;

  return {
    id,
    label,
    rawCarrier,
    priceUsd,
    minDays,
    maxDays,
    speedTier,
  };
}

const EU_COUNTRIES = new Set([
  "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR", "HR",
  "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK",
]);

const EU_VAT_RATES: Record<string, number> = {
  DE: 0.19, FR: 0.20, NL: 0.21, ES: 0.21, IT: 0.22, BE: 0.21, AT: 0.20, IE: 0.23,
  SE: 0.25, DK: 0.25, FI: 0.255, PL: 0.23, PT: 0.23, CZ: 0.21, GR: 0.24, HU: 0.27,
  LU: 0.17, RO: 0.19, BG: 0.20, HR: 0.25, CY: 0.19, EE: 0.22, LT: 0.21, LV: 0.21,
  MT: 0.18, SI: 0.22, SK: 0.23,
};

/**
 * Fallback dropship rate table (already reflects Elecrow's shipping * 1.1 + $1.50 formula)
 * used only if Elecrow's live endpoint is temporarily unreachable.
 */
export function buildFallbackDropshipRates(weightGrams: number, countryCode: string): ShippingOptionQuote[] {
  const upper = countryCode.toUpperCase();
  const extra100gSteps = Math.max(0, Math.ceil((weightGrams - 100) / 100));

  let econBase = 11.5;
  let dhlBase = 36.0;
  let fedexBase = 38.0;

  if (upper === "GB") {
    econBase = 7.99 + extra100gSteps * 1.65;
    fedexBase = 34.04 + extra100gSteps * 2.8;
    dhlBase = 43.21 + extra100gSteps * 3.1;
  } else if (upper === "US" || upper === "CA") {
    econBase = 10.51 + extra100gSteps * 1.95;
    dhlBase = 34.82 + extra100gSteps * 2.9;
    fedexBase = 55.71 + extra100gSteps * 3.4;
  } else if (EU_COUNTRIES.has(upper) || upper === "CH" || upper === "NO") {
    econBase = 15.05 + extra100gSteps * 2.1;
    fedexBase = 34.04 + extra100gSteps * 2.8;
    dhlBase = 43.21 + extra100gSteps * 3.1;
  } else if (["JP", "SG", "KR", "HK", "TW", "MY", "TH"].includes(upper)) {
    econBase = 10.72 + extra100gSteps * 1.5;
    dhlBase = 27.22 + extra100gSteps * 2.4;
    fedexBase = 28.41 + extra100gSteps * 2.5;
  } else if (upper === "AU" || upper === "NZ") {
    econBase = 16.96 + extra100gSteps * 2.2;
    dhlBase = 32.16 + extra100gSteps * 2.8;
    fedexBase = 49.65 + extra100gSteps * 3.3;
  } else {
    econBase = 17.5 + extra100gSteps * 2.5;
    dhlBase = 44.5 + extra100gSteps * 3.8;
    fedexBase = 52.0 + extra100gSteps * 4.1;
  }

  const candidates = [
    parseElecrowCarrier("Economy Express(6-11 Business Days)", econBase),
    parseElecrowCarrier("FedEx IP(3-5 Business Days)", fedexBase),
    parseElecrowCarrier("ShenZhenDHL(2-5 Business Days)", dhlBase),
  ].filter((r): r is ShippingOptionQuote => Boolean(r));

  return candidates.sort((a, b) => a.priceUsd - b.priceUsd);
}

export interface DemoTaxEstimate {
  ratePercent: number;
  taxAmountUsd: number;
  taxLabel: string;
  note: string;
}

/**
 * Estimates Stripe Tax for the interactive Demo Mode screen.
 * When live Stripe keys are configured, Stripe Tax (`automatic_tax.enabled = true`)
 * computes exact jurisdiction-level VAT/GST/Sales Tax dynamically.
 */
export function estimateDemoTax(params: {
  countryCode: string;
  subtotalUsd: number;
  shippingUsd: number;
  hasValidTaxId?: boolean;
}): DemoTaxEstimate {
  const country = params.countryCode.toUpperCase();
  const taxableBase = params.subtotalUsd + params.shippingUsd;

  if (country === "GB") {
    const rate = 0.20;
    return {
      ratePercent: 20,
      taxAmountUsd: Number((taxableBase * rate).toFixed(2)),
      taxLabel: "UK VAT (20%)",
      note: "Calculated via Stripe Tax for UK delivery (Edinburgh UK entity).",
    };
  }

  if (EU_COUNTRIES.has(country)) {
    if (params.hasValidTaxId) {
      return {
        ratePercent: 0,
        taxAmountUsd: 0,
        taxLabel: "EU VAT (0% Reverse Charge / B2B)",
        note: "Valid EU VAT / Institutional Tax ID applied (0% at checkout).",
      };
    }
    const rate = EU_VAT_RATES[country] ?? 0.20;
    const pct = Number((rate * 100).toFixed(1));
    return {
      ratePercent: pct,
      taxAmountUsd: Number((taxableBase * rate).toFixed(2)),
      taxLabel: `${country} VAT (${pct}%)`,
      note: "Estimated via Stripe Tax. Enter an EU VAT ID above if B2B exempt.",
    };
  }

  return {
    ratePercent: 0,
    taxAmountUsd: 0,
    taxLabel: "Export / Automatic Tax (0%)",
    note: "0% UK VAT on direct international dispatch outside the UK. Local courier import duties may apply.",
  };
}

export function formatMoneyUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export const DIRECT_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "https://pieeg-cloud.fly.dev";

const SHIPPING_CACHE_STORAGE_KEY = "pieeg_direct_shipping_cache_v1";
const STORE_CONFIG_CACHE_STORAGE_KEY = "pieeg_direct_store_config_v1";
const SHIPPING_PREFS_STORAGE_KEY = "pieeg_direct_shipping_prefs_v1";

const LIVE_SHIPPING_CACHE_TTL_MS = 15 * 60 * 1000;
const FALLBACK_SHIPPING_CACHE_TTL_MS = 60 * 1000;
const STORE_CONFIG_CACHE_TTL_MS = 15 * 60 * 1000;
const STORE_CONFIG_FALLBACK_TTL_MS = 60 * 1000;
const MAX_SHIPPING_CACHE_ENTRIES = 30;

interface CachedShippingEntry {
  data: ShippingQuoteResult;
  expiresAt: number;
  updatedAt: number;
}

interface CachedStoreConfigEntry {
  demoMode: boolean;
  expiresAt: number;
}

export interface DirectShippingPreferences {
  country?: string;
  selectedRateId?: string;
  poReference?: string;
}

const shippingQuoteMemoryCache = new Map<string, CachedShippingEntry>();
const inFlightShippingRequests = new Map<string, Promise<ShippingQuoteResult>>();
let storeConfigMemoryCache: CachedStoreConfigEntry | null = null;
let inFlightStoreConfigRequest: Promise<{ demoMode: boolean }> | null = null;

function normalizeShippingCacheParams(country: string, weightGrams: number): {
  country: string;
  weightGrams: number;
  key: string;
} {
  const normalizedCountry = country.trim().toUpperCase();
  const normalizedWeight = Math.max(100, Math.round(Number(weightGrams) || 100));
  return {
    country: normalizedCountry,
    weightGrams: normalizedWeight,
    key: `${normalizedCountry}:${normalizedWeight}`,
  };
}

function readSessionStorageJson<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeSessionStorageJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function isValidShippingCacheEntry(entry: unknown, now: number): entry is CachedShippingEntry {
  if (!entry || typeof entry !== "object") return false;
  const candidate = entry as Partial<CachedShippingEntry>;
  return (
    typeof candidate.expiresAt === "number" &&
    candidate.expiresAt > now &&
    Boolean(candidate.data) &&
    Array.isArray(candidate.data?.rates) &&
    candidate.data.rates.length > 0
  );
}

export function getCachedDirectShippingRates(
  country: string,
  weightGrams: number
): ShippingQuoteResult | null {
  const { key } = normalizeShippingCacheParams(country, weightGrams);
  const now = Date.now();

  const memEntry = shippingQuoteMemoryCache.get(key);
  if (memEntry) {
    if (memEntry.expiresAt > now) {
      return memEntry.data;
    }
    shippingQuoteMemoryCache.delete(key);
  }

  const stored = readSessionStorageJson<Record<string, CachedShippingEntry>>(
    SHIPPING_CACHE_STORAGE_KEY
  );
  if (!stored || typeof stored !== "object") return null;

  const entry = stored[key];
  if (isValidShippingCacheEntry(entry, now)) {
    shippingQuoteMemoryCache.set(key, entry);
    return entry.data;
  }

  return null;
}

export function seedDirectShippingRatesCache(data: ShippingQuoteResult): void {
  if (!data || !Array.isArray(data.rates) || data.rates.length === 0) return;
  const { country, weightGrams, key } = normalizeShippingCacheParams(
    data.country,
    data.weightGrams
  );
  const now = Date.now();
  const ttl =
    data.source === "live" ? LIVE_SHIPPING_CACHE_TTL_MS : FALLBACK_SHIPPING_CACHE_TTL_MS;
  const entry: CachedShippingEntry = {
    data: {
      ...data,
      country,
      weightGrams,
    },
    expiresAt: now + ttl,
    updatedAt: now,
  };

  shippingQuoteMemoryCache.set(key, entry);

  const stored =
    readSessionStorageJson<Record<string, CachedShippingEntry>>(SHIPPING_CACHE_STORAGE_KEY) || {};
  const nextStored: Record<string, CachedShippingEntry> = {};

  for (const [k, v] of Object.entries(stored)) {
    if (isValidShippingCacheEntry(v, now)) {
      nextStored[k] = v;
    }
  }
  nextStored[key] = entry;

  const keys = Object.keys(nextStored);
  if (keys.length > MAX_SHIPPING_CACHE_ENTRIES) {
    keys
      .sort((a, b) => (nextStored[a].updatedAt || 0) - (nextStored[b].updatedAt || 0))
      .slice(0, keys.length - MAX_SHIPPING_CACHE_ENTRIES)
      .forEach((oldestKey) => {
        delete nextStored[oldestKey];
      });
  }

  writeSessionStorageJson(SHIPPING_CACHE_STORAGE_KEY, nextStored);
}

export function getCachedShippingPreferences(): DirectShippingPreferences {
  const stored = readSessionStorageJson<DirectShippingPreferences>(SHIPPING_PREFS_STORAGE_KEY);
  if (!stored || typeof stored !== "object") return {};

  const result: DirectShippingPreferences = {};
  if (typeof stored.country === "string" && isValidCountryCode(stored.country)) {
    result.country = stored.country.trim().toUpperCase();
  }
  if (typeof stored.selectedRateId === "string" && stored.selectedRateId.length <= 64) {
    result.selectedRateId = stored.selectedRateId;
  }
  if (typeof stored.poReference === "string" && stored.poReference.length <= 80) {
    result.poReference = stored.poReference;
  }
  return result;
}

export function saveCachedShippingPreferences(patch: DirectShippingPreferences): void {
  const current = getCachedShippingPreferences();
  const next: DirectShippingPreferences = { ...current };

  if (patch.country !== undefined) {
    if (isValidCountryCode(patch.country)) {
      next.country = patch.country.trim().toUpperCase();
    }
  }
  if (patch.selectedRateId !== undefined) {
    next.selectedRateId = patch.selectedRateId.slice(0, 64);
  }
  if (patch.poReference !== undefined) {
    next.poReference = patch.poReference.slice(0, 80);
  }

  writeSessionStorageJson(SHIPPING_PREFS_STORAGE_KEY, next);
}

export interface DemoCheckoutSessionPayload {
  sessionId: string;
  createdAt: number;
  country: string;
  selectedShippingId: string;
  lines: NormalizedCartLine[];
  subtotalUsd: number;
  totalUnits: number;
  totalWeightGrams: number;
  rates: ShippingOptionQuote[];
  rateSource: "live" | "fallback";
  poReference?: string;
  customerEmail?: string;
}

export interface CompletedOrderReceipt {
  orderRef: string;
  sessionId: string;
  paidAt: string;
  mode: "demo" | "stripe";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  organization?: string;
  poReference?: string;
  taxId?: string;
  paymentMethodLabel: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    countryName: string;
  };
  lines: NormalizedCartLine[];
  shipping: ShippingOptionQuote;
  subtotalUsd: number;
  shippingUsd: number;
  taxLabel: string;
  taxUsd: number;
  totalUsd: number;
  totalWeightGrams: number;
  backendRecorded?: boolean;
}

function encodeClientDemoPayload(data: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return `local_${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")}`;
}

function decodeClientDemoPayload<T>(token: string): T | null {
  if (!token.startsWith("local_")) return null;
  try {
    const b64 = token.slice(6).replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "===".slice((b64.length + 3) % 4);
    const bin = atob(padded);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

export async function fetchDirectStoreConfig(options?: {
  forceRefresh?: boolean;
}): Promise<{ demoMode: boolean }> {
  const now = Date.now();
  if (!options?.forceRefresh) {
    if (storeConfigMemoryCache && storeConfigMemoryCache.expiresAt > now) {
      return { demoMode: storeConfigMemoryCache.demoMode };
    }
    const stored = readSessionStorageJson<CachedStoreConfigEntry>(STORE_CONFIG_CACHE_STORAGE_KEY);
    if (stored && typeof stored.demoMode === "boolean" && stored.expiresAt > now) {
      storeConfigMemoryCache = stored;
      return { demoMode: stored.demoMode };
    }
  }

  if (inFlightStoreConfigRequest) {
    return inFlightStoreConfigRequest;
  }

  const request = (async () => {
    try {
      const res = await fetch(`${DIRECT_API_BASE_URL}/v1/stripe/config`);
      if (res.ok) {
        const data = await res.json();
        const entry: CachedStoreConfigEntry = {
          demoMode: Boolean(data.demoMode),
          expiresAt: Date.now() + STORE_CONFIG_CACHE_TTL_MS,
        };
        storeConfigMemoryCache = entry;
        writeSessionStorageJson(STORE_CONFIG_CACHE_STORAGE_KEY, entry);
        return { demoMode: entry.demoMode };
      }
    } catch {
      // Offline / pre-deploy fallback
    }

    const fallbackEntry: CachedStoreConfigEntry = {
      demoMode: true,
      expiresAt: Date.now() + STORE_CONFIG_FALLBACK_TTL_MS,
    };
    storeConfigMemoryCache = fallbackEntry;
    writeSessionStorageJson(STORE_CONFIG_CACHE_STORAGE_KEY, fallbackEntry);
    return { demoMode: true };
  })().finally(() => {
    inFlightStoreConfigRequest = null;
  });

  inFlightStoreConfigRequest = request;
  return request;
}

export async function fetchDirectShippingRates(
  country: string,
  weightGrams: number,
  options?: { forceRefresh?: boolean }
): Promise<ShippingQuoteResult> {
  const normalized = normalizeShippingCacheParams(country, weightGrams);

  if (!options?.forceRefresh) {
    const cached = getCachedDirectShippingRates(normalized.country, normalized.weightGrams);
    if (cached) {
      return cached;
    }
  }

  const existing = inFlightShippingRequests.get(normalized.key);
  if (existing) {
    return existing;
  }

  const request = (async (): Promise<ShippingQuoteResult> => {
    try {
      const res = await fetch(`${DIRECT_API_BASE_URL}/v1/stripe/shipping-quote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: normalized.country,
          weightGrams: normalized.weightGrams,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.rates) && data.rates.length > 0) {
          const quote = data as ShippingQuoteResult;
          seedDirectShippingRatesCache(quote);
          return quote;
        }
      }
    } catch {
      // Fallback below if backend not yet deployed
    }

    const fallbackQuote: ShippingQuoteResult = {
      country: normalized.country,
      weightGrams: normalized.weightGrams,
      currency: "USD",
      source: "fallback",
      rates: buildFallbackDropshipRates(normalized.weightGrams, normalized.country),
    };
    seedDirectShippingRatesCache(fallbackQuote);
    return fallbackQuote;
  })().finally(() => {
    inFlightShippingRequests.delete(normalized.key);
  });

  inFlightShippingRequests.set(normalized.key, request);
  return request;
}

function readBrowserCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

export async function startDirectCheckout(params: {
  items: CartLineInput[];
  country: string;
  shippingOptionId?: string;
  poReference?: string;
}): Promise<{ mode: "stripe" | "demo"; url: string }> {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://pieeg.com";
  const fbp = readBrowserCookie("_fbp");
  const fbc = readBrowserCookie("_fbc");
  const eventSourceUrl = typeof window !== "undefined" ? window.location.href : undefined;

  try {
    const res = await fetch(`${DIRECT_API_BASE_URL}/v1/stripe/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...params,
        origin,
        ...(fbp ? { fbp } : {}),
        ...(fbc ? { fbc } : {}),
        ...(eventSourceUrl ? { eventSourceUrl } : {}),
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.url) return { mode: data.mode, url: data.url };
    } else if (res.status !== 404) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || err.error || "Unable to start checkout");
    }
  } catch (err) {
    if (err instanceof Error && !/Failed to fetch|NetworkError/i.test(err.message)) {
      throw err;
    }
  }

  // Pre-deploy local Demo fallback when backend /v1/stripe is not yet deployed
  const normalized = normalizeDirectCart(params.items);
  const rates = buildFallbackDropshipRates(normalized.totalWeightGrams, params.country);
  const chosen = rates.find((r) => r.id === params.shippingOptionId) || rates[0];
  const orderedRates = [chosen, ...rates.filter((r) => r.id !== chosen.id)];
  const demoSession: DemoCheckoutSessionPayload = {
    sessionId: `cs_demo_${Math.random().toString(36).slice(2, 10)}`,
    createdAt: Date.now(),
    country: params.country.toUpperCase(),
    selectedShippingId: chosen.id,
    lines: normalized.lines,
    subtotalUsd: normalized.subtotalUsd,
    totalUnits: normalized.totalUnits,
    totalWeightGrams: normalized.totalWeightGrams,
    rates: orderedRates,
    rateSource: "fallback",
    poReference: params.poReference,
  };
  const token = encodeClientDemoPayload(demoSession);
  return {
    mode: "demo",
    url: `/store/checkout/demo?token=${encodeURIComponent(token)}`,
  };
}

export async function completeDirectDemoCheckout(params: {
  token: string;
  session: DemoCheckoutSessionPayload;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  country: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  shipping: ShippingOptionQuote;
  organization?: string;
  taxId?: string;
  poReference?: string;
  paymentMethodLabel: string;
  taxLabel: string;
  taxUsd: number;
}): Promise<{ redirectUrl: string }> {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://pieeg.com";

  if (!params.token.startsWith("local_")) {
    const res = await fetch(`${DIRECT_API_BASE_URL}/v1/stripe/demo-complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: params.token,
        origin,
        customerName: params.customerName,
        customerEmail: params.customerEmail,
        customerPhone: params.customerPhone,
        country: params.country,
        line1: params.line1,
        line2: params.line2,
        city: params.city,
        state: params.state,
        postalCode: params.postalCode,
        shippingOptionId: params.shipping.id,
        organization: params.organization,
        taxId: params.taxId,
        poReference: params.poReference,
        paymentMethodLabel: params.paymentMethodLabel,
        taxLabel: params.taxLabel,
        taxUsd: params.taxUsd,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.redirectUrl) {
      throw new Error(data.message || data.error || "Demo payment failed");
    }
    return { redirectUrl: data.redirectUrl };
  }

  const totalUsd = Number(
    (params.session.subtotalUsd + params.shipping.priceUsd + params.taxUsd).toFixed(2)
  );
  const receipt: CompletedOrderReceipt = {
    orderRef: `DEMO-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
    sessionId: params.session.sessionId,
    paidAt: new Date().toISOString(),
    mode: "demo",
    customerName: params.customerName,
    customerEmail: params.customerEmail,
    customerPhone: params.customerPhone,
    organization: params.organization,
    poReference: params.poReference,
    taxId: params.taxId,
    paymentMethodLabel: params.paymentMethodLabel,
    shippingAddress: {
      line1: params.line1,
      line2: params.line2,
      city: params.city,
      state: params.state,
      postalCode: params.postalCode,
      country: params.country.toUpperCase(),
      countryName: getCountryName(params.country),
    },
    lines: params.session.lines,
    shipping: params.shipping,
    subtotalUsd: params.session.subtotalUsd,
    shippingUsd: params.shipping.priceUsd,
    taxLabel: params.taxLabel,
    taxUsd: params.taxUsd,
    totalUsd,
    totalWeightGrams: params.session.totalWeightGrams,
    backendRecorded: false,
  };
  const receiptToken = encodeClientDemoPayload(receipt);
  return {
    redirectUrl: `/store/checkout/success?demo_receipt=${encodeURIComponent(receiptToken)}`,
  };
}

export async function fetchDirectOrderStatus(params: {
  demoToken?: string | null;
  demoReceipt?: string | null;
  sessionId?: string | null;
}): Promise<{ session?: DemoCheckoutSessionPayload; receipt?: CompletedOrderReceipt }> {
  if (params.demoToken?.startsWith("local_")) {
    const session = decodeClientDemoPayload<DemoCheckoutSessionPayload>(params.demoToken);
    if (!session) throw new Error("Invalid demo session");
    return { session };
  }
  if (params.demoReceipt?.startsWith("local_")) {
    const receipt = decodeClientDemoPayload<CompletedOrderReceipt>(params.demoReceipt);
    if (!receipt) throw new Error("Invalid demo receipt");
    return { receipt };
  }

  const qs = new URLSearchParams();
  if (params.demoToken) qs.set("demo_token", params.demoToken);
  if (params.demoReceipt) qs.set("demo_receipt", params.demoReceipt);
  if (params.sessionId) qs.set("session_id", params.sessionId);

  const res = await fetch(`${DIRECT_API_BASE_URL}/v1/stripe/order-status?${qs.toString()}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || "Unable to verify order status");
  }
  if (data.receipt?.shippingAddress?.country) {
    data.receipt.shippingAddress.countryName = getCountryName(
      data.receipt.shippingAddress.country
    );
  }
  return { session: data.session, receipt: data.receipt };
}


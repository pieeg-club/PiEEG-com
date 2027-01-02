"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Lock,
  Truck,
  ShieldCheck,
  FileText,
  Plus,
  Minus,
  Check,
  Loader2,
  ExternalLink,
  Zap,
  Globe,
  Building2,
  GraduationCap,
  AlertCircle,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  DIRECT_CHECKOUT_CATALOG,
  SHIPPING_COUNTRIES,
  detectDefaultCountryClient,
  fetchDirectShippingRates,
  fetchDirectStoreConfig,
  formatMoneyUsd,
  getCachedDirectShippingRates,
  getCachedShippingPreferences,
  getDirectCompanions,
  normalizeDirectCart,
  saveCachedShippingPreferences,
  startDirectCheckout,
  type ShippingOptionQuote,
} from "@/lib/direct-checkout";
import {
  fetchClientLiveAvailability,
  getProductLiveAvailability,
  type LiveAvailabilitySnapshot,
} from "@/lib/store-availability";
import { trackStripeBeginCheckout } from "@/lib/analytics";

interface DirectCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  primarySlug?: string;
  elecrowUrl?: string;
  initialAddonSlug?: string;
}

export default function DirectCheckoutDrawer({
  open,
  onClose,
  primarySlug = "ironbci-32",
  elecrowUrl,
  initialAddonSlug,
}: DirectCheckoutDrawerProps) {
  const primarySpec =
    DIRECT_CHECKOUT_CATALOG[primarySlug] || DIRECT_CHECKOUT_CATALOG["ironbci-32"];
  const companions = useMemo(
    () => getDirectCompanions(primarySpec.slug),
    [primarySpec.slug]
  );
  const resolvedElecrowUrl = elecrowUrl || primarySpec.elecrowUrl;
  const primaryDisplayName = primarySpec.displayName || primarySpec.shortLabel;

  const [boardQty, setBoardQty] = useState<number>(1);
  const [addonQtys, setAddonQtys] = useState<Record<string, number>>({});

  // Reset quantities when switching primary product, and pre-select companion add-on when opened from its card/page
  useEffect(() => {
    setBoardQty(1);
    const nextAddons: Record<string, number> = {};
    for (const item of companions) {
      nextAddons[item.slug] = 0;
    }
    if (initialAddonSlug && companions.some((c) => c.slug === initialAddonSlug)) {
      nextAddons[initialAddonSlug] = 1;
    }
    setAddonQtys(nextAddons);
  }, [primarySpec.slug, companions, open, initialAddonSlug]);

  const [country, setCountry] = useState<string>("GB");
  const [countryReady, setCountryReady] = useState<boolean>(false);
  const [rates, setRates] = useState<ShippingOptionQuote[]>([]);
  const [selectedRateId, setSelectedRateId] = useState<string>("");
  const [rateSource, setRateSource] = useState<"live" | "fallback">("live");
  const [loadingRates, setLoadingRates] = useState<boolean>(false);

  const [showLabFields, setShowLabFields] = useState<boolean>(false);
  const [poReference, setPoReference] = useState<string>("");
  const [demoMode, setDemoMode] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveSnapshot, setLiveSnapshot] = useState<LiveAvailabilitySnapshot | null>(null);

  // Refresh live stock whenever the drawer opens so stale ISR pages cannot check out OOS items.
  useEffect(() => {
    if (!open) return;
    let active = true;
    fetchClientLiveAvailability({ force: true }).then((snapshot) => {
      if (!active || !snapshot) return;
      setLiveSnapshot(snapshot);
      setAddonQtys((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const slug of Object.keys(next)) {
          if (next[slug] > 0 && getProductLiveAvailability(slug, snapshot) === "OutOfStock") {
            next[slug] = 0;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    });
    return () => {
      active = false;
    };
  }, [open]);

  const isPrimaryOutOfStock =
    getProductLiveAvailability(primarySpec.slug, liveSnapshot) === "OutOfStock";

  // Restore session shipping preferences or detect buyer's country + fetch cached store config
  useEffect(() => {
    const prefs = getCachedShippingPreferences();
    setCountry(prefs.country || detectDefaultCountryClient());
    if (prefs.selectedRateId) {
      setSelectedRateId(prefs.selectedRateId);
    }
    if (prefs.poReference) {
      setPoReference(prefs.poReference);
      setShowLabFields(true);
    }
    setCountryReady(true);

    fetchDirectStoreConfig()
      .then((cfg) => setDemoMode(cfg.demoMode))
      .catch(() => {});
  }, []);

  // Persist shipping preferences for the browser session across drawer reopens and page navigations
  useEffect(() => {
    if (!countryReady) return;
    saveCachedShippingPreferences({
      country,
      selectedRateId,
      poReference,
    });
  }, [countryReady, country, selectedRateId, poReference]);

  // Lock page scroll & handle Escape key while drawer is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const cartItems = useMemo(() => {
    const items = [{ slug: primarySpec.slug, quantity: boardQty }];
    for (const item of companions) {
      const q = addonQtys[item.slug] || 0;
      if (q > 0) items.push({ slug: item.slug, quantity: q });
    }
    return items;
  }, [primarySpec.slug, companions, boardQty, addonQtys]);

  const cartSummary = useMemo(() => normalizeDirectCart(cartItems), [cartItems]);

  // Serve cached session shipping rates immediately, or debounce uncached backend quotes
  useEffect(() => {
    if (!open || !countryReady) return;

    const cached = getCachedDirectShippingRates(country, cartSummary.totalWeightGrams);
    if (cached) {
      const nextRates: ShippingOptionQuote[] = Array.isArray(cached.rates) ? cached.rates : [];
      setRates(nextRates);
      setRateSource(cached.source === "fallback" ? "fallback" : "live");
      setSelectedRateId((prev) =>
        nextRates.some((r) => r.id === prev) ? prev : nextRates[0]?.id || ""
      );
      setErrorMsg(null);
      setLoadingRates(false);
      return;
    }

    let cancelled = false;
    setLoadingRates(true);
    setErrorMsg(null);

    const timer = window.setTimeout(() => {
      fetchDirectShippingRates(country, cartSummary.totalWeightGrams)
        .then((data) => {
          if (cancelled) return;
          const nextRates: ShippingOptionQuote[] = Array.isArray(data.rates) ? data.rates : [];
          setRates(nextRates);
          setRateSource(data.source === "fallback" ? "fallback" : "live");
          setSelectedRateId((prev) =>
            nextRates.some((r) => r.id === prev) ? prev : nextRates[0]?.id || ""
          );
        })
        .catch(() => {
          if (!cancelled) {
            setErrorMsg("Could not refresh live shipping quote. Please try again.");
          }
        })
        .finally(() => {
          if (!cancelled) setLoadingRates(false);
        });
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, countryReady, country, cartSummary.totalWeightGrams]);

  if (!open || typeof document === "undefined") return null;

  const selectedRate = rates.find((r) => r.id === selectedRateId) || rates[0] || null;
  const preTaxTotal = cartSummary.subtotalUsd + (selectedRate?.priceUsd || 0);

  const popularCountries = SHIPPING_COUNTRIES.filter((c) => c.popular);
  const otherCountries = SHIPPING_COUNTRIES.filter((c) => !c.popular);

  const toggleAddon = (slug: string) => {
    if (getProductLiveAvailability(slug, liveSnapshot) === "OutOfStock") return;
    setAddonQtys((prev) => ({
      ...prev,
      [slug]: (prev[slug] || 0) > 0 ? 0 : 1,
    }));
  };

  const handleCheckout = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const latestSnapshot =
        liveSnapshot ?? (await fetchClientLiveAvailability({ force: true }));
      if (latestSnapshot) setLiveSnapshot(latestSnapshot);

      const outOfStockItem = cartItems.find(
        (item) => getProductLiveAvailability(item.slug, latestSnapshot) === "OutOfStock"
      );
      if (outOfStockItem) {
        const label =
          DIRECT_CHECKOUT_CATALOG[outOfStockItem.slug]?.displayName || outOfStockItem.slug;
        setErrorMsg(`${label} is currently out of stock and cannot be ordered right now.`);
        setSubmitting(false);
        return;
      }

      const data = await startDirectCheckout({
        items: cartItems,
        country,
        shippingOptionId: selectedRate?.id,
        poReference: poReference.trim() || undefined,
      });
      if (data.mode === "stripe") {
        trackStripeBeginCheckout({
          lines: cartSummary.lines,
          valueUsd: preTaxTotal,
          shippingUsd: selectedRate?.priceUsd,
          shippingTier: selectedRate?.label,
          country,
        });
      }
      window.location.href = data.url;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unable to start checkout");
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-9999 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      style={{ zIndex: 2147483647 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="direct-checkout-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg bg-white dark:bg-zinc-950 h-full flex flex-col shadow-2xl border-l border-zinc-200 dark:border-zinc-800 overflow-hidden">
        {/* ── Top Header ── */}
        <div className="px-5 py-4 border-b border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-3 bg-white dark:bg-zinc-950">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="direct-checkout-title"
                className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white"
              >
                Cart
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400">
                {cartSummary.totalUnits} {cartSummary.totalUnits === 1 ? "item" : "items"}
              </span>
              {demoMode && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  Demo
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Tracked worldwide shipping · Official PDF invoice included
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close direct checkout"
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Scrollable Body ── */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {isPrimaryOutOfStock && (
            <div className="p-3.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 text-xs font-semibold text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
              <span>
                {primaryDisplayName} is currently out of stock. Direct checkout is paused until
                inventory is replenished.
              </span>
            </div>
          )}

          {/* Primary Board Card */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/50">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-2 flex items-center justify-center shrink-0">
                <Image
                  src={primarySpec.image}
                  alt={primarySpec.shortLabel}
                  width={56}
                  height={56}
                  className="object-contain max-h-12 w-auto"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-black text-sm sm:text-base text-zinc-900 dark:text-white truncate">
                    {primaryDisplayName}
                  </h3>
                  <span className="font-black text-base text-zinc-900 dark:text-white shrink-0">
                    {formatMoneyUsd(primarySpec.unitPriceUsd * boardQty)}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                  {primarySpec.tagline}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-zinc-400">
                    SKU: {primarySpec.sku} · {primarySpec.weightGrams * boardQty}g
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900">
                    <button
                      type="button"
                      onClick={() => setBoardQty((q) => Math.max(1, q - 1))}
                      disabled={boardQty <= 1}
                      aria-label={`Decrease ${primaryDisplayName} quantity`}
                      className="p-1.5 text-zinc-600 dark:text-zinc-300 disabled:opacity-35 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-l-xl cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-black text-zinc-900 dark:text-white">
                      {boardQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBoardQty((q) => Math.min(20, q + 1))}
                      aria-label={`Increase ${primaryDisplayName} quantity`}
                      className="p-1.5 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-r-xl cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {boardQty >= 5 && (
              <div className="mt-3 pt-3 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs text-cyan-700 dark:text-cyan-300">
                <span className="flex items-center gap-1.5 font-semibold">
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  Ordering 5+ boards? Save 15-30% via Institutional Quote.
                </span>
                <Link
                  href="/store#bulk-orders"
                  onClick={onClose}
                  className="font-bold underline shrink-0"
                >
                  Bulk PO →
                </Link>
              </div>
            )}
          </div>

          {/* 1-Click Companion Add-ons */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Optional Lab Add-Ons (Ships Together)
              </span>
              <span className="text-[11px] text-zinc-400">Combined parcel rate</span>
            </div>
            <div className="space-y-2">
              {companions.map((item) => {
                const slug = item.slug;
                const addonOutOfStock =
                  getProductLiveAvailability(slug, liveSnapshot) === "OutOfStock";
                const qty = addonOutOfStock ? 0 : addonQtys[slug] || 0;
                const active = qty > 0;
                return (
                  <div
                    key={slug}
                    className={`p-3 rounded-2xl border transition-all ${
                      addonOutOfStock
                        ? "border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50/70 dark:bg-zinc-900/40 opacity-60"
                        : active
                          ? "border-cyan-500 bg-cyan-500/5 dark:bg-cyan-500/10"
                          : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleAddon(slug)}
                        disabled={addonOutOfStock}
                        aria-pressed={active}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          addonOutOfStock
                            ? "border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 cursor-not-allowed"
                            : active
                              ? "bg-cyan-600 border-cyan-600 text-white cursor-pointer"
                              : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer"
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </button>

                      <div className="w-10 h-10 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 p-1 flex items-center justify-center shrink-0">
                        <Image
                          src={item.image}
                          alt={item.shortLabel}
                          width={34}
                          height={34}
                          className="object-contain max-h-8 w-auto"
                        />
                      </div>

                      <div
                        className={`flex-1 min-w-0 ${addonOutOfStock ? "cursor-not-allowed" : "cursor-pointer"}`}
                        onClick={() => toggleAddon(slug)}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                            {item.shortLabel}
                          </span>
                          {addonOutOfStock ? (
                            <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 shrink-0">
                              Out of stock
                            </span>
                          ) : (
                            <span className="text-xs sm:text-sm font-black text-zinc-900 dark:text-white shrink-0">
                              +{formatMoneyUsd(item.unitPriceUsd * (qty || 1))}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                          {item.tagline} · +{item.weightGrams}g
                        </p>
                      </div>

                      {active && (
                        <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setAddonQtys((p) => ({ ...p, [slug]: Math.max(0, (p[slug] || 0) - 1) }))
                            }
                            className="p-1 text-zinc-600 dark:text-zinc-300 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setAddonQtys((p) => ({ ...p, [slug]: Math.min(20, (p[slug] || 0) + 1) }))
                            }
                            className="p-1 text-zinc-600 dark:text-zinc-300 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Shipping Country & Carrier Picker */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="direct-country-select"
                className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-500" />
                Shipping Destination & Carrier
              </label>
              <span className="text-[11px] font-mono text-zinc-400">
                Parcel: {cartSummary.totalWeightGrams}g ·{" "}
                {rateSource === "live" ? "Live Warehouse Quote" : "Estimated Quote"}
              </span>
            </div>

            <select
              id="direct-country-select"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <optgroup label="Top Research Destinations">
                {popularCountries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </optgroup>
              <optgroup label="All Supported Countries">
                {otherCountries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </optgroup>
            </select>

            {loadingRates ? (
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
                <Loader2 className="w-4 h-4 animate-spin text-cyan-500" />
                Calculating live carrier rates for {cartSummary.totalWeightGrams}g...
              </div>
            ) : (
              <div className="space-y-2">
                {rates.slice(0, 4).map((rate) => {
                  const isSelected = rate.id === selectedRate?.id;
                  return (
                    <button
                      key={rate.id}
                      type="button"
                      onClick={() => setSelectedRateId(rate.id)}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        isSelected
                          ? "border-zinc-900 dark:border-white bg-zinc-900/3 dark:bg-white/6 ring-1 ring-zinc-900 dark:ring-white"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? "border-zinc-900 dark:border-white"
                              : "border-zinc-300 dark:border-zinc-600"
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-white" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white truncate">
                              {rate.label}
                            </span>
                            {rate.speedTier === "express" && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                                <Zap className="w-2.5 h-2.5" />
                                Fast
                              </span>
                            )}
                          </div>
                          <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                            Tracked dispatch · {rate.minDays}-{rate.maxDays} business days
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-black text-zinc-900 dark:text-white shrink-0">
                        {formatMoneyUsd(rate.priceUsd)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Optional University / Lab PO Reference */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-3.5 bg-zinc-50/40 dark:bg-zinc-900/30">
            <button
              type="button"
              onClick={() => setShowLabFields((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-500" />
                Buying for a university, grant, or company? Add PO / Tax ID
              </span>
              <span className="text-cyan-600 dark:text-cyan-400">
                {showLabFields ? "Hide" : "Add"}
              </span>
            </button>

            {showLabFields && (
              <div className="mt-3 space-y-2">
                <input
                  type="text"
                  value={poReference}
                  onChange={(e) => setPoReference(e.target.value)}
                  placeholder="Optional Lab Name, Grant Code, or PO # (printed on PDF invoice)"
                  maxLength={80}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  You can also enter your institutional <strong>VAT / Tax ID</strong> on the next
                  step. Stripe automatically emails an official Edinburgh UK PDF commercial invoice
                  for expense reimbursement.
                </p>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* ── Sticky Checkout Summary & CTA Footer ── */}
        <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 space-y-3.5">
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
              <span>Hardware ({cartSummary.totalUnits} item{cartSummary.totalUnits > 1 ? "s" : ""})</span>
              <span className="font-semibold text-zinc-900 dark:text-white">
                {formatMoneyUsd(cartSummary.subtotalUsd)}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
              <span className="truncate pr-2">
                Shipping ({selectedRate ? selectedRate.label : "Calculating..."})
              </span>
              <span className="font-semibold text-zinc-900 dark:text-white shrink-0">
                {selectedRate ? formatMoneyUsd(selectedRate.priceUsd) : "..."}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
              <span>VAT / Sales Tax</span>
              <span className="text-[11px]">Calculated automatically via Stripe Tax</span>
            </div>
            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-baseline justify-between">
              <span className="text-sm font-bold text-zinc-900 dark:text-white">
                Estimated Total (ex. tax)
              </span>
              <span className="text-xl font-black text-zinc-900 dark:text-white">
                {formatMoneyUsd(preTaxTotal)}{" "}
                <span className="text-xs font-bold text-zinc-400">USD</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            disabled={isPrimaryOutOfStock || submitting || loadingRates || !selectedRate}
            className="w-full py-4 px-6 rounded-2xl bg-linear-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-black text-sm sm:text-base shadow-xl shadow-orange-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isPrimaryOutOfStock ? (
              <span>Currently Out of Stock</span>
            ) : submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Preparing Secure Checkout...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>
                  {demoMode ? "Continue to Demo Stripe Checkout" : "Proceed to Stripe Checkout"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Express payment & invoice trust row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Apple Pay · Google Pay · Card · PDF Tax Invoice
            </span>
            {resolvedElecrowUrl && (
              <a
                href={resolvedElecrowUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline underline-offset-2"
              >
                Or buy on Elecrow
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {demoMode && (
            <p className="text-[11px] text-center text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-1.5 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>
                Interactive Demo Mode active (no real card charge). Configure Stripe keys on{" "}
                <code className="font-mono">PiEEG-rest-backend</code> when ready to go live.
              </span>
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

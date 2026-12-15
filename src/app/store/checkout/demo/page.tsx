"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Lock,
  ShieldCheck,
  Sparkles,
  CreditCard,
  Loader2,
  CheckCircle2,
  Building2,
  Truck,
  AlertCircle,
  FileText,
} from "lucide-react";
import {
  SHIPPING_COUNTRIES,
  completeDirectDemoCheckout,
  estimateDemoTax,
  fetchDirectOrderStatus,
  fetchDirectShippingRates,
  formatMoneyUsd,
  getCachedDirectShippingRates,
  getCountryName,
  getPrimaryDirectProduct,
  seedDirectShippingRatesCache,
  type DemoCheckoutSessionPayload,
  type ShippingOptionQuote,
} from "@/lib/direct-checkout";

type LoadedDemoSession = DemoCheckoutSessionPayload;

function DemoStripeCheckoutInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [session, setSession] = useState<LoadedDemoSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Buyer form state (pre-populated with quick-test defaults or easy 1-click fill)
  const [email, setEmail] = useState<string>("researcher@ed.ac.uk");
  const [fullName, setFullName] = useState<string>("Dr. Alex MacLeod");
  const [phone, setPhone] = useState<string>("+44 131 650 1000");
  const [country, setCountry] = useState<string>("GB");
  const [line1, setLine1] = useState<string>("10 Crichton Street, Informatics Forum");
  const [line2, setLine2] = useState<string>("Neurotechnology Lab, Room 3.14");
  const [city, setCity] = useState<string>("Edinburgh");
  const [stateRegion, setStateRegion] = useState<string>("Scotland");
  const [postalCode, setPostalCode] = useState<string>("EH8 9AB");

  const [rates, setRates] = useState<ShippingOptionQuote[]>([]);
  const [selectedRateId, setSelectedRateId] = useState<string>("");
  const [loadingRates, setLoadingRates] = useState<boolean>(false);

  const [isBusiness, setIsBusiness] = useState<boolean>(true);
  const [organization, setOrganization] = useState<string>("University of Edinburgh");
  const [taxId, setTaxId] = useState<string>("");
  const [poReference, setPoReference] = useState<string>("");

  const [paymentMethod, setPaymentMethod] = useState<"card" | "apple_pay" | "google_pay">("card");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoadError("Missing checkout session token.");
      setLoading(false);
      return;
    }

    fetchDirectOrderStatus({ demoToken: token })
      .then((data) => {
        if (!data.session) {
          throw new Error("Invalid demo session");
        }
        const s: LoadedDemoSession = data.session;
        setSession(s);
        setCountry(s.country);
        setRates(s.rates);
        setSelectedRateId(s.selectedShippingId || s.rates[0]?.id || "");
        if (Array.isArray(s.rates) && s.rates.length > 0) {
          seedDirectShippingRatesCache({
            country: s.country,
            weightGrams: s.totalWeightGrams,
            currency: "USD",
            source: s.rateSource,
            rates: s.rates,
          });
        }
        if (s.poReference) setPoReference(s.poReference);
        if (s.customerEmail) setEmail(s.customerEmail);

        // Adjust default sample address if non-UK country was selected in drawer
        if (s.country === "US") {
          setEmail("bci-lab@mit.edu");
          setFullName("Dr. Jordan Rivera");
          setPhone("+1 617 253 1000");
          setLine1("77 Massachusetts Ave, Bldg 46");
          setLine2("McGovern Brain Institute");
          setCity("Cambridge");
          setStateRegion("MA");
          setPostalCode("02139");
          setOrganization("MIT BCI Research Group");
        } else if (s.country !== "GB") {
          setLine1("12 Research Campus Way");
          setLine2("Department of Neuroscience");
          setCity(getCountryName(s.country));
          setStateRegion("");
          setPostalCode("10001");
          setOrganization("Neural Engineering Lab");
        }
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : "Failed to load demo session");
      })
      .finally(() => setLoading(false));
  }, [token]);

  // Refresh Elecrow shipping quotes if buyer changes country inside checkout
  const handleCountryChange = async (nextCountry: string) => {
    setCountry(nextCountry);
    if (!session) return;
    const cached = getCachedDirectShippingRates(nextCountry, session.totalWeightGrams);
    if (cached && Array.isArray(cached.rates)) {
      setRates(cached.rates);
      setSelectedRateId(cached.rates[0]?.id || "");
      return;
    }
    setLoadingRates(true);
    try {
      const data = await fetchDirectShippingRates(nextCountry, session.totalWeightGrams);
      if (Array.isArray(data.rates)) {
        setRates(data.rates);
        setSelectedRateId(data.rates[0]?.id || "");
      }
    } finally {
      setLoadingRates(false);
    }
  };

  const chosenShipping = useMemo(
    () => rates.find((r) => r.id === selectedRateId) || rates[0] || null,
    [rates, selectedRateId]
  );

  const taxEstimate = useMemo(() => {
    if (!session || !chosenShipping) {
      return { ratePercent: 0, taxAmountUsd: 0, taxLabel: "Tax", note: "" };
    }
    return estimateDemoTax({
      countryCode: country,
      subtotalUsd: session.subtotalUsd,
      shippingUsd: chosenShipping.priceUsd,
      hasValidTaxId: isBusiness && taxId.trim().length >= 6,
    });
  }, [session, chosenShipping, country, isBusiness, taxId]);

  const grandTotalUsd = useMemo(() => {
    if (!session) return 0;
    return Number(
      (
        session.subtotalUsd +
        (chosenShipping?.priceUsd || 0) +
        taxEstimate.taxAmountUsd
      ).toFixed(2)
    );
  }, [session, chosenShipping, taxEstimate]);

  const completeDemoPayment = async (methodOverride?: "card" | "apple_pay" | "google_pay") => {
    if (!session || !chosenShipping) return;
    setSubmitting(true);
    setSubmitError(null);

    const activeMethod = methodOverride || paymentMethod;
    const methodLabel =
      activeMethod === "apple_pay"
        ? "Apple Pay (Demo)"
        : activeMethod === "google_pay"
          ? "Google Pay (Demo)"
          : "Visa •••• 4242 (Demo)";

    try {
      const data = await completeDirectDemoCheckout({
        token,
        session,
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        country,
        line1,
        line2: line2 || undefined,
        city,
        state: stateRegion || undefined,
        postalCode,
        shipping: chosenShipping,
        organization: isBusiness ? organization : undefined,
        taxId: isBusiness ? taxId : undefined,
        poReference: poReference || undefined,
        paymentMethodLabel: methodLabel,
        taxLabel: taxEstimate.taxLabel,
        taxUsd: taxEstimate.taxAmountUsd,
      });
      window.location.href = data.redirectUrl;
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Demo payment failed");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
      </div>
    );
  }

  if (loadError || !session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white">
          Checkout Session Expired
        </h1>
        <p className="text-sm text-zinc-500">{loadError}</p>
        <Link
          href="/store"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Store
        </Link>
      </div>
    );
  }

  const primaryProduct = getPrimaryDirectProduct(session.lines);
  const backHref = primaryProduct?.storePath || "/store";
  const backLabel = primaryProduct ? `Back to ${primaryProduct.displayName}` : "Back to Store";

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Top Demo Banner */}
      <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2.5 text-center text-xs font-semibold text-amber-900 dark:text-amber-200">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <strong>Interactive Stripe Checkout Simulator (Demo Mode):</strong> Pre-filled with sample
          researcher data so you can test shipping, Stripe Tax, Tax IDs, and the dropship receipt in
          1 click. Once Stripe keys are set on <code className="font-mono">PiEEG-rest-backend</code>,
          this redirects straight to Stripe Hosted Checkout.
        </span>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT COLUMN: Order Summary, Live Shipping & Stripe Tax Breakdown */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href={backHref}
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
              aria-label={backLabel}
            >
              <ArrowLeft className="w-4 h-4" />
              PiEEG Official Store (Edinburgh, UK)
            </Link>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold">
              TEST MODE
            </span>
          </div>

          <div>
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Pay PiEEG Ltd
            </div>
            <div className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white mt-1">
              {formatMoneyUsd(grandTotalUsd)}
            </div>
          </div>

          {/* Line items */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3.5">
            {session.lines.map((line) => (
              <div key={line.slug} className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-1.5 flex items-center justify-center shrink-0">
                  <Image
                    src={line.image}
                    alt={line.shortLabel}
                    width={40}
                    height={40}
                    className="object-contain max-h-9 w-auto"
                  />
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-[10px] font-black flex items-center justify-center">
                    {line.quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white truncate">
                    {line.name}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-400">
                    SKU: {line.sku} · {line.lineWeightGrams}g
                  </div>
                </div>
                <div className="text-sm font-black text-zinc-900 dark:text-white shrink-0">
                  {formatMoneyUsd(line.lineTotalUsd)}
                </div>
              </div>
            ))}

            {/*Totals*/}
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>Subtotal</span>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {formatMoneyUsd(session.subtotalUsd)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>
                  Shipping ({chosenShipping ? chosenShipping.label : "Standard"} ·{" "}
                  {session.totalWeightGrams}g)
                </span>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {chosenShipping ? formatMoneyUsd(chosenShipping.priceUsd) : "$0.00"}
                </span>
              </div>
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>{taxEstimate.taxLabel}</span>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {formatMoneyUsd(taxEstimate.taxAmountUsd)}
                </span>
              </div>
              {taxEstimate.note && (
                <p className="text-[11px] text-zinc-400 leading-snug">{taxEstimate.note}</p>
              )}
              <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800 flex justify-between text-sm font-black text-zinc-900 dark:text-white">
                <span>Total due</span>
                <span>{formatMoneyUsd(grandTotalUsd)} USD</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/50 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
            <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-white">
              <FileText className="w-4 h-4 text-cyan-500" />
              Automatic Commercial PDF Invoice Included
            </div>
            <p className="leading-relaxed">
              Issued by PiEEG (Edinburgh, UK) with full SKU breakdown, Tax/VAT ID, and PO reference
              for university or corporate reimbursement. Dispatched tracked from our Elecrow
              manufacturing warehouse.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Stripe-Style Express Checkout Form */}
        <div className="lg:col-span-7 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-xl space-y-6">
          {/* 1-Click Express Wallets */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 text-center mb-3">
              Express 1-Tap Checkout (Demo)
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => completeDemoPayment("apple_pay")}
                className="py-3 px-4 rounded-xl bg-black text-white font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                <span> Pay</span>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => completeDemoPayment("google_pay")}
                className="py-3 px-4 rounded-xl bg-zinc-800 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>G Pay</span>
              </button>
            </div>
          </div>

          <div className="relative flex items-center py-1">
            <div className="grow border-t border-zinc-200 dark:border-zinc-800" />
            <span className="shrink mx-3 text-xs text-zinc-400 font-medium">
              Or pay with card
            </span>
            <div className="grow border-t border-zinc-200 dark:border-zinc-800" />
          </div>

          {/* Contact & Shipping */}
          <div className="space-y-4">
            <h2 className="text-sm font-black text-zinc-900 dark:text-white flex items-center gap-2">
              <Truck className="w-4 h-4 text-cyan-500" />
              Shipping Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Email for Receipt & Tracking
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Recipient Phone (Courier Required)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Full Recipient Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Country / Region
                </label>
                <select
                  value={country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white"
                >
                  {SHIPPING_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Address Line 1
                </label>
                <input
                  type="text"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Building / Lab / Suite (Optional)
                </label>
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  State / County
                </label>
                <input
                  type="text"
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Postcode / ZIP
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Shipping Method */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Shipping Method (Live Elecrow Dropship Pass-Through)
            </div>
            {loadingRates ? (
              <div className="p-3 text-xs text-zinc-500 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Updating carriers...
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {rates.slice(0, 4).map((r) => {
                  const active = r.id === chosenShipping?.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRateId(r.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "border-cyan-600 bg-cyan-500/5 ring-1 ring-cyan-600"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                          {r.label}
                        </span>
                        <span className="text-xs font-black text-zinc-900 dark:text-white">
                          {formatMoneyUsd(r.priceUsd)}
                        </span>
                      </div>
                      <span className="text-[11px] text-zinc-500">
                        {r.minDays}-{r.maxDays} business days
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Business / University Tax ID + PO Reference */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/60 space-y-3">
            <label className="flex items-center gap-2.5 text-xs font-bold text-zinc-800 dark:text-zinc-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isBusiness}
                onChange={(e) => setIsBusiness(e.target.checked)}
                className="rounded border-zinc-300"
              />
              <Building2 className="w-4 h-4 text-cyan-500" />
              Purchasing as a university, research lab, or registered business
            </label>

            {isBusiness && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="University / Company Name"
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder="VAT / Tax ID (e.g. DE123456789)"
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono"
                />
                <input
                  type="text"
                  value={poReference}
                  onChange={(e) => setPoReference(e.target.value)}
                  placeholder="PO / Grant Ref (Optional)"
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
              </div>
            )}
          </div>

          {/* Simulated Stripe Test Card Box */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-cyan-500" />
                Payment Method (Stripe Test Card Pre-Filled)
              </span>
              <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                4242 •••• 4242
              </span>
            </label>
            <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-between text-sm font-mono text-zinc-800 dark:text-zinc-200">
              <span>4242  4242  4242  4242</span>
              <span className="text-xs text-zinc-500">12 / 30 · CVC 424</span>
            </div>
          </div>

          {submitError && (
            <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setPaymentMethod("card");
              completeDemoPayment("card");
            }}
            className="w-full py-4 px-6 rounded-2xl bg-linear-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700 disabled:opacity-60 text-white font-black text-base shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Pay {formatMoneyUsd(grandTotalUsd)} (Demo)
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-4 text-[11px] text-zinc-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              256-bit TLS Encrypted
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500" />
              Powered by Stripe
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DemoStripeCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
        </div>
      }
    >
      <DemoStripeCheckoutInner />
    </Suspense>
  );
}

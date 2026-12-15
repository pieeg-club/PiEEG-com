"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Package,
  Truck,
  BookOpen,
  Code2,
  Copy,
  Check,
  Loader2,
  ArrowRight,
  Sparkles,
  FileText,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import {
  fetchDirectOrderStatus,
  formatMoneyUsd,
  getPrimaryDirectProduct,
  type CompletedOrderReceipt,
} from "@/lib/direct-checkout";
import { trackStripePurchase } from "@/lib/analytics";

function CheckoutSuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const demoReceipt = searchParams.get("demo_receipt");

  const [receipt, setReceipt] = useState<CompletedOrderReceipt | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedDropship, setCopiedDropship] = useState<boolean>(false);

  useEffect(() => {
    if (!sessionId && !demoReceipt) {
      setError("No checkout receipt found in URL.");
      setLoading(false);
      return;
    }

    fetchDirectOrderStatus({ sessionId, demoReceipt })
      .then((data) => {
        if (!data.receipt) {
          throw new Error("Unable to load order confirmation");
        }
        setReceipt(data.receipt);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Unable to load order confirmation");
      })
      .finally(() => setLoading(false));
  }, [sessionId, demoReceipt]);

  useEffect(() => {
    if (receipt) {
      trackStripePurchase(receipt);
    }
  }, [receipt]);

  const elecrowFulfillmentText = useMemo(() => {
    if (!receipt) return "";
    const skuLines = receipt.lines
      .map((l) => `- ${l.quantity}x ${l.sku} (${l.name}) [${l.lineWeightGrams}g]`)
      .join("\n");
    const addr = receipt.shippingAddress;
    return [
      `=== ELECROW DROPSHIPPING ORDER SHEET (${receipt.orderRef}) ===`,
      `Order Portal: https://www.elecrow.com/dropshipping/index/index`,
      `Selected Carrier: ${receipt.shipping.rawCarrier}`,
      `Elecrow Dropship Fee Est.: $${receipt.shippingUsd.toFixed(2)} USD (Parcel: ${receipt.totalWeightGrams}g)`,
      ``,
      `ITEMS TO DISPATCH:`,
      skuLines,
      ``,
      `RECIPIENT SHIPPING DETAILS:`,
      `Name: ${receipt.customerName}`,
      ...(receipt.organization ? [`Organization: ${receipt.organization}`] : []),
      `Phone: ${receipt.customerPhone}`,
      `Email: ${receipt.customerEmail}`,
      `Address 1: ${addr.line1}`,
      ...(addr.line2 ? [`Address 2: ${addr.line2}`] : []),
      `City: ${addr.city}`,
      ...(addr.state ? [`State/Region: ${addr.state}`] : []),
      `Postal Code: ${addr.postalCode}`,
      `Country: ${addr.countryName} (${addr.country})`,
      ...(receipt.poReference ? [`PO / Lab Ref: ${receipt.poReference}`] : []),
      ...(receipt.taxId ? [`Customer Tax/VAT ID: ${receipt.taxId}`] : []),
    ].join("\n");
  }, [receipt]);

  const copyFulfillmentSheet = async () => {
    if (!elecrowFulfillmentText || typeof navigator === "undefined") return;
    await navigator.clipboard.writeText(elecrowFulfillmentText);
    setCopiedDropship(true);
    setTimeout(() => setCopiedDropship(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white">
          Order Confirmation Unavailable
        </h1>
        <p className="text-sm text-zinc-500">{error}</p>
        <Link
          href="/store"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm"
        >
          Return to Store
        </Link>
      </div>
    );
  }

  const primaryProduct = getPrimaryDirectProduct(receipt.lines);
  const primaryName = primaryProduct?.displayName || receipt.lines[0]?.shortLabel || "PiEEG";
  const hardwarePath = primaryProduct?.hardwarePath || "/hardware";
  const githubUrl = primaryProduct?.githubUrl || "https://github.com/pieeg-club";

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-10 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Status Hero Card */}
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-10 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
              <CheckCircle2 className="w-4 h-4" />
              {receipt.mode === "demo"
                ? "Demo Order Confirmed (No Real Charge)"
                : "Payment Confirmed · Order Queued for Dispatch"}
            </span>
            <span className="text-xs font-mono text-zinc-500">
              Ref: <strong>{receipt.orderRef}</strong>
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
              Thank you, {receipt.customerName.split(" ")[0]}! Your {primaryName} order is in.
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-2 leading-relaxed">
              Confirmation and your commercial invoice receipt are sent to{" "}
              <strong className="text-zinc-900 dark:text-white">{receipt.customerEmail}</strong>.
              Your hardware dispatches directly from our factory-tested warehouse via{" "}
              <strong>{receipt.shipping.label}</strong> with full tracking emailed as soon as the
              courier scans your parcel.
            </p>
          </div>

          {/* Order Items & Receipt Breakdown */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-5 space-y-4">
            <div className="space-y-3">
              {receipt.lines.map((line) => (
                <div
                  key={`${line.slug}-${line.sku}`}
                  className="flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {line.quantity}x {line.name}
                    </span>
                    <span className="block text-xs font-mono text-zinc-400">
                      SKU: {line.sku}
                    </span>
                  </div>
                  <span className="font-black text-zinc-900 dark:text-white">
                    {formatMoneyUsd(line.lineTotalUsd)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-500">
                <span>Subtotal</span>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {formatMoneyUsd(receipt.subtotalUsd)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Shipping ({receipt.shipping.label})</span>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {formatMoneyUsd(receipt.shippingUsd)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>{receipt.taxLabel}</span>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {formatMoneyUsd(receipt.taxUsd)}
                </span>
              </div>
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex justify-between text-base font-black text-zinc-900 dark:text-white">
                <span>Total Paid ({receipt.paymentMethodLabel})</span>
                <span>{formatMoneyUsd(receipt.totalUsd)} USD</span>
              </div>
            </div>
          </div>

          {/* Shipping & Invoice Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-1">
              <div className="font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 mb-1">
                <Truck className="w-3.5 h-3.5 text-cyan-500" />
                Delivery Address
              </div>
              <p className="font-bold text-zinc-900 dark:text-white">{receipt.customerName}</p>
              {receipt.organization && <p className="text-zinc-600 dark:text-zinc-300">{receipt.organization}</p>}
              <p className="text-zinc-600 dark:text-zinc-400">{receipt.shippingAddress.line1}</p>
              {receipt.shippingAddress.line2 && (
                <p className="text-zinc-600 dark:text-zinc-400">{receipt.shippingAddress.line2}</p>
              )}
              <p className="text-zinc-600 dark:text-zinc-400">
                {receipt.shippingAddress.city}
                {receipt.shippingAddress.state ? `, ${receipt.shippingAddress.state}` : ""}{" "}
                {receipt.shippingAddress.postalCode}
              </p>
              <p className="font-semibold text-zinc-700 dark:text-zinc-300">
                {receipt.shippingAddress.countryName}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-1.5">
              <div className="font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 mb-1">
                <FileText className="w-3.5 h-3.5 text-cyan-500" />
                Merchant & Invoice Details
              </div>
              <p className="font-bold text-zinc-900 dark:text-white">
                PiEEG (Edinburgh, United Kingdom)
              </p>
              <p className="text-zinc-500">
                Carrier ETA: {receipt.shipping.minDays}-{receipt.shipping.maxDays} business days
              </p>
              {receipt.poReference && (
                <p className="text-zinc-700 dark:text-zinc-300">
                  PO / Grant Ref: <strong className="font-mono">{receipt.poReference}</strong>
                </p>
              )}
              {receipt.taxId && (
                <p className="text-zinc-700 dark:text-zinc-300">
                  Tax / VAT ID: <strong className="font-mono">{receipt.taxId}</strong>
                </p>
              )}
            </div>
          </div>

          {/* While You Wait: Prepare Your Lab Setup */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href={hardwarePath}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold text-xs sm:text-sm hover:opacity-90 transition-opacity"
            >
              <BookOpen className="w-4 h-4" />
              Open {primaryName} Interactive Setup Guide
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 font-bold text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Code2 className="w-4 h-4 text-cyan-500" />
              {primaryName} SDK &amp; GitHub
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* MERCHANT PREVIEW (Shown only in Demo Mode so Youssef can inspect exact Elecrow fulfillment output!) */}
        {receipt.mode === "demo" && (
          <div className="rounded-3xl border-2 border-amber-500/35 bg-amber-500/5 p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h2 className="text-base sm:text-lg font-black text-zinc-900 dark:text-white">
                  Merchant Preview: Elecrow Dropship Fulfillment Sheet
                </h2>
              </div>
              <button
                type="button"
                onClick={copyFulfillmentSheet}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold cursor-pointer"
              >
                {copiedDropship ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Order Sheet
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              This block is only visible in <strong>Demo Mode</strong>. In production,{" "}
              <code className="font-mono">PiEEG-rest-backend</code> receives Stripe&apos;s{" "}
              <code className="font-mono">checkout.session.completed</code> webhook, saves the order
              in MongoDB (<code className="font-mono">/admin</code>), alerts Discord, and emails{" "}
              <code className="font-mono">youssef@pieeg.com</code> this exact ready-to-paste sheet
              for{" "}
              <a
                href="https://www.elecrow.com/dropshipping/index/index"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-bold"
              >
                Elecrow Dropshipping Orders
              </a>
              .
            </p>

            <pre className="p-4 rounded-2xl bg-zinc-950 text-zinc-100 text-xs font-mono overflow-x-auto leading-relaxed border border-zinc-800">
              {elecrowFulfillmentText}
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
        </div>
      }
    >
      <CheckoutSuccessInner />
    </Suspense>
  );
}

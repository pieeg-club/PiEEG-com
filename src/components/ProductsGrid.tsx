"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CreditCard, ExternalLink, Rocket, ShoppingCart, ChevronRight, GraduationCap } from "lucide-react";
import { ProductPrice } from "@/components/ProductOffer";
import { EnclosureLinks } from "@/components/EnclosureLink";
import DirectCheckoutDrawer from "@/components/DirectCheckoutDrawer";
import {
  fetchClientLiveAvailability,
  getProductLiveAvailability,
  isDirectCheckoutAvailable,
  type LiveAvailabilitySnapshot,
} from "@/lib/store-availability";
import type { EnclosureLink } from "@/lib/thingiverse";

interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  channels: string;
  platform: string;
  signals: string[];
  features: string[];
  status: string;
  badge?: string;
  gradient: string;
  bgGradient: string;
  image: string;
  purchaseUrl: string;
  purchaseLabel?: string;
  priceLabel?: string;
  enclosureLinks?: EnclosureLink[];
  github?: string;
  youtube?: string;
  categories: string[];
}

interface ProductsGridProps {
  products: Product[];
}

const FILTERS = [
  { id: "all", label: "All" },
  { id: "raspberry-pi", label: "Raspberry Pi" },
  { id: "wireless", label: "Wireless" },
  { id: "8ch", label: "8 Ch" },
  { id: "16ch+", label: "16+ Ch" },
  { id: "direct", label: "Direct" },
];

export default function ProductsGrid({ products }: ProductsGridProps) {
  const [filter, setFilter] = useState<string>("all");
  const [activeDirectSlug, setActiveDirectSlug] = useState<string | null>(null);
  const [liveSnapshot, setLiveSnapshot] = useState<LiveAvailabilitySnapshot | null>(null);

  useEffect(() => {
    let active = true;
    fetchClientLiveAvailability().then((snapshot) => {
      if (active && snapshot) setLiveSnapshot(snapshot);
    });
    return () => {
      active = false;
    };
  }, []);

  const isDirectInStock = (id: string) => isDirectCheckoutAvailable(id, liveSnapshot);
  const isOutOfStock = (id: string) =>
    getProductLiveAvailability(id, liveSnapshot) === "OutOfStock";

  const filteredProducts = products.filter((product) => {
    if (filter === "all") return true;
    if (filter === "direct") return isDirectInStock(product.id);
    return product.categories.includes(filter);
  });

  return (
    <>
      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-center gap-1 mb-10 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-fit mx-auto">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
              filter === f.id
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            {f.id === "direct" && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            )}
            {f.label}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProducts.map((product) => (
          <article
            key={product.id}
            className="group relative flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-zinc-900/40 transition-all duration-300"
          >
            {/* Image area — blurred backdrop */}
            <div className="relative overflow-hidden" style={{ aspectRatio: "16/9" }}>
              {/* Blurred backdrop — same image, zoomed + blurred */}
              {product.image && (
                <Image
                  src={product.image}
                  alt=""
                  fill
                  className="object-cover scale-150 blur-2xl opacity-60"
                  aria-hidden="true"
                />
              )}
              {/* Soft brightness overlay */}
              <div className="absolute inset-0 bg-white/25 dark:bg-black/25" />
              {product.image && (
                <Image
                  src={product.image}
                  alt={product.name}
                  width={640}
                  height={360}
                  className="absolute inset-0 w-full h-full object-contain p-8 drop-shadow-2xl group-hover:scale-[1.03] transition-transform duration-500 z-10"
                />
              )}
              {/* Badge */}
              {product.badge && (
                <div className="absolute top-4 left-4 z-10">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest text-white bg-gradient-to-r ${product.gradient} shadow-lg`}
                  >
                    {product.badge}
                  </span>
                </div>
              )}
              {/* Platform chip */}
              <div className="absolute top-4 right-4 z-10">
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-zinc-300 bg-zinc-900/80 border border-zinc-700/50 backdrop-blur-sm">
                  {product.platform}
                </span>
              </div>
            </div>

            {/* Content area */}
            <div className="flex flex-col flex-1 p-6">
              {/* Name + tagline */}
              <div className="mb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100">
                      {product.name}
                    </h3>
                    {isOutOfStock(product.id) ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        Out of Stock
                      </span>
                    ) : isDirectInStock(product.id) ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Direct
                      </span>
                    ) : null}
                  </div>
                  {product.priceLabel ? (
                    <p className="text-sm font-black tracking-tight text-zinc-500 dark:text-zinc-400">
                      {product.priceLabel}
                    </p>
                  ) : (
                    <ProductPrice productId={product.id} variant="compact" />
                  )}
                </div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{product.tagline}</p>
              </div>

              {/* Horizontal spec row */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-zinc-100 dark:border-zinc-900">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400 mb-0.5">
                    Channels
                  </div>
                  <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {product.channels}
                  </div>
                </div>
                <div className="w-px h-8 bg-zinc-200 dark:bg-zinc-800" />
                <div className="flex gap-1.5">
                  {product.signals.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Features (top 3) */}
              <ul className="space-y-1.5 mb-6 flex-1">
                {product.features.slice(0, 3).map((feature, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Action row */}
              <div className="flex items-center gap-3 mt-auto">
                <Link
                  href={`/hardware/${product.id}`}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r ${product.gradient} text-white text-sm font-bold shadow-md hover:shadow-lg hover:opacity-90 transition-all`}
                >
                  View Details
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {product.purchaseUrl.includes("kickstarter.com") ? (
                  <a
                    href={product.purchaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-teal-500/40 bg-zinc-950 hover:bg-zinc-900 text-sm font-bold text-teal-300 transition-all"
                    aria-label={`Back ${product.name} on Kickstarter`}
                  >
                    <Rocket className="w-4 h-4" />
                    <span>{product.purchaseLabel ?? "Kickstarter"}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-75" />
                  </a>
                ) : isDirectInStock(product.id) ? (
                  <button
                    type="button"
                    onClick={() => setActiveDirectSlug(product.id)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-sm font-bold transition-all cursor-pointer"
                    aria-label={`Buy ${product.name} Direct on pieeg.com`}
                  >
                    <CreditCard className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
                    Buy Direct
                  </button>
                ) : isOutOfStock(product.id) ? (
                  <Link
                    href={`/store/${product.id}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/15 text-sm font-bold text-amber-700 dark:text-amber-300 transition-all"
                    aria-label={`${product.name} is currently out of stock`}
                  >
                    Out of Stock
                  </Link>
                ) : (
                  <Link
                    href={`/store/${product.id}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-bold text-zinc-700 dark:text-zinc-300 transition-all"
                    aria-label={`${product.purchaseLabel ?? "Buy"} ${product.name} in Store`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {product.purchaseLabel ?? "Buy"}
                  </Link>
                )}
              {product.enclosureLinks && product.enclosureLinks.length > 0 && (
                <EnclosureLinks links={product.enclosureLinks} className="mt-3" />
              )}
              </div>

              {product.status === "Available" && (
                <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                    Ordering 5+ for a lab or university?
                  </span>
                  <a
                    href="#bulk-quote-builder"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(
                          new CustomEvent("pieeg:select-bulk-product", {
                            detail: { productId: product.id, quantity: 5 },
                          })
                        );
                      }
                    }}
                    className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 hover:underline shrink-0"
                  >
                    Get 10–20% Bulk Discount →
                  </a>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      <DirectCheckoutDrawer
        open={Boolean(activeDirectSlug)}
        onClose={() => setActiveDirectSlug(null)}
        primarySlug={activeDirectSlug ?? undefined}
      />
    </>
  );
}

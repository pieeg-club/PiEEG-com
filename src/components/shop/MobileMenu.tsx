"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CATEGORIES } from "@/lib/shop/categories";
import { money } from "@/lib/shop/pricing";
import { getShopProduct } from "@/lib/shop/products";
import { FLAGSHIP_SLUGS } from "@/lib/shop/routes";
import { cents } from "@/lib/shop/sets";
import { BTN, ChevronIcon } from "./ui";

const BIG = "min-h-[58px] w-full rounded-[10px] px-[18px] py-2.5 text-lg";

/**
 * Covers the page under the header. The cross, Escape and the phone's back button close it:
 * opening it adds a step to the history, and its links take the place of that step.
 */
export function MobileMenu({ onClose }: { onClose: () => void }) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!window.history.state?.shopMenu) window.history.pushState({ ...window.history.state, shopMenu: true }, "");
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    const back = () => close.current();
    const wide = window.matchMedia("(min-width: 1024px)");
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") window.history.back();
    };
    const widen = () => {
      if (wide.matches) window.history.back();
    };
    window.addEventListener("popstate", back);
    window.addEventListener("keydown", escape);
    wide.addEventListener("change", widen);
    return () => {
      document.documentElement.style.overflow = overflow;
      window.removeEventListener("popstate", back);
      window.removeEventListener("keydown", escape);
      wide.removeEventListener("change", widen);
    };
  }, []);

  return (
    <nav
      id="shop-menu"
      aria-label="Store"
      onClick={(event) => (event.target as HTMLElement).closest("a") && onClose()}
      className="absolute inset-x-0 top-full h-[calc(100dvh-100%)] overflow-y-auto overscroll-contain bg-white px-4 pt-2 pb-8 lg:hidden"
    >
      <ul>
        {[...CATEGORIES, { slug: "all", label: "All products" }].map(({ slug, label }) => (
          <li key={slug}>
            <Link replace href={`/store/${slug}`} className="flex min-h-[62px] items-center justify-between border-b border-shop-line text-[22px] font-semibold">
              {label}
              <ChevronIcon />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-2.5">
        {FLAGSHIP_SLUGS.map((slug) => (
          <Link key={slug} replace href={`/store/${slug}`} className={`${BTN.buy} ${BIG}`}>
            Buy {getShopProduct(slug).name}, {money(cents(slug))}
          </Link>
        ))}
        <Link replace href="/store/quote" className={`${BTN.white} ${BIG}`}>
          Get a quote
        </Link>
      </div>
      <Link replace href="/support" className="mt-3 flex min-h-12 items-center font-semibold">
        Support
      </Link>
      <Link replace href="/" className="flex min-h-12 items-center text-shop-soft">
        Back to pieeg.com
      </Link>
    </nav>
  );
}

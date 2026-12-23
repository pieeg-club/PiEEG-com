"use client";

import Link from "next/link";
import { addToCart, useCart } from "@/lib/shop/cart";
import { cartItems, cartOffer, priceItems, progress } from "@/lib/shop/cart-math";
import { money } from "@/lib/shop/pricing";
import { useShop } from "./ShopShell";
import { BTN, ProgressBar } from "./ui";

/**
 * Sits at the bottom of the screen, and after the footer at the end of the page, so it never covers anything.
 * It must be a direct child of <body> (a flex column) for that to work.
 */
export function StickyBar({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="region" aria-label="Your order" className={`shop sticky bottom-0 z-10 order-last border-t border-shop-line-strong bg-white text-shop-ink ${className}`}>
      {children}
    </div>
  );
}

/** Cart total, next discount, and the one thing still missing. Shows nothing while the cart is empty. */
export function CartBar({ empty }: { empty?: React.ReactNode }) {
  const { isOut, pay } = useShop();
  const cart = useCart();
  const items = cartItems(cart);
  if (items.length === 0) return empty ?? null;

  const { boards, totalCents, count } = priceItems(items);
  const next = progress(boards);
  const offer = cartOffer(cart, isOut);

  return (
    <StickyBar>
      {offer && (
        <div className="bg-shop-ink text-white">
          <div className="on-dark mx-auto flex max-w-[1376px] items-center justify-between gap-3.5 px-4 py-2 md:px-8 md:py-2.5">
            <strong className="text-[15px] leading-[21px] font-semibold md:text-[17px]">{offer.text}</strong>
            <button type="button" onClick={() => addToCart([{ slug: offer.slug, qty: offer.qty }])} className={`${BTN.plainWhite} min-h-11 shrink-0 px-[18px] text-[15px]`}>
              {offer.action}
            </button>
          </div>
        </div>
      )}
      <div className="mx-auto flex max-w-[1376px] items-center justify-between gap-4 px-4 pt-3 pb-[max(18px,env(safe-area-inset-bottom))] md:gap-10 md:px-8 md:py-3.5">
        <div className="min-w-0 max-w-[460px] flex-1">
          <span className="block text-sm leading-[21px] font-medium md:text-base">{next.text}</span>
          <ProgressBar percent={next.percent} className="mt-2 h-1.5" />
        </div>
        <div className="flex items-center gap-3 md:gap-6">
          <span className="text-right">
            <strong aria-live="polite" className="block text-lg leading-[26px] font-semibold md:text-[22px]">
              {money(totalCents)}
            </strong>
            <span className="hidden text-sm leading-5 text-shop-soft md:block">
              {count === 1 ? "1 item in your cart" : `${count} items in your cart`}
            </span>
          </span>
          <Link href="/store/cart" className={`${BTN.white} min-h-12 px-[22px] text-base max-md:hidden`}>
            View cart
          </Link>
          <button type="button" onClick={() => pay(items)} className={`${BTN.buy} min-h-12 shrink-0 px-5 text-base md:px-6`}>
            Pay now
          </button>
        </div>
      </div>
    </StickyBar>
  );
}

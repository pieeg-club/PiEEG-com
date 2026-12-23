"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { trackShop } from "@/lib/analytics";
import { addToCart, setCartQty, useCart, useHydrated } from "@/lib/shop/cart";
import { cartItems, missingItems, priceItems } from "@/lib/shop/cart-math";
import { money, nextTier, priceCart } from "@/lib/shop/pricing";
import { getShopProduct } from "@/lib/shop/products";
import { quoteHref } from "@/lib/shop/routes";
import { cents, SETS } from "@/lib/shop/sets";
import { StickyBar } from "./BottomBar";
import { ShopShell, useShop } from "./ShopShell";
import { BTN, Pic, ProgressBar, Stepper, WRAP } from "./ui";

export function CartPage({ outOfStock }: { outOfStock: string[] }) {
  return (
    <ShopShell outOfStock={outOfStock}>
      <Cart />
    </ShopShell>
  );
}

const WHY: Record<string, string> = {
  cap: "Recording the brain? Add the cap.",
  "ironbci-32-enclosure": SETS["ironbci-32"].caseText,
  "pieeg-pi5-enclosure": SETS["pieeg-16"].caseText,
};

function Cart() {
  const { isOut, pay } = useShop();
  const cart = useCart();
  const ready = useHydrated();
  const items = cartItems(cart);
  const { boards, percent, fullCents, savedCents, totalCents, lines } = priceItems(items);
  const missing = missingItems(cart).filter((m) => !isOut(m.slug));
  const blocked = items.some((i) => isOut(i.slug));

  const tracked = useRef(false);
  useEffect(() => {
    if (!ready || tracked.current) return;
    tracked.current = true;
    trackShop("view_cart", cartItems(cart));
  }, [ready, cart]);

  if (!ready) {
    // The cart is read in the browser. Keep the footer below the fold while that happens.
    return (
      <main className="shop min-h-[80vh] flex-1 bg-white text-shop-ink">
        <div className={`${WRAP} pt-6 lg:pt-11`}>
          <h1 className={TITLE}>Your cart</h1>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="shop min-h-[60vh] flex-1 bg-white text-base leading-6 text-shop-ink">
        <div className={`${WRAP} pt-6 pb-16 lg:pt-11`}>
          <h1 className={TITLE}>Your cart is empty</h1>
          <p className="mt-3 text-lg leading-7 text-shop-body">Pick a board, add the cap that fits it, and record your first signal.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/store" className={`${BTN.buy} min-h-14 px-7 text-lg`}>
              Go to the store
            </Link>
            <Link href="/store/quote" className={`${BTN.white} min-h-14 px-7 text-lg`}>
              Get a quote for my lab
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="shop flex-1 bg-white text-base leading-6 text-shop-ink">
        <div className={`${WRAP} pt-6 pb-8 lg:pt-11 lg:pb-20`}>
          <h1 className={TITLE}>Your cart</h1>
          <div className="mt-5 grid items-start gap-7 lg:mt-7 lg:grid-cols-[minmax(0,7fr)_minmax(340px,4fr)] lg:gap-12">
            <div className="min-w-0">
              {boards > 0 && <Discount boards={boards} />}
              <ul className={boards > 0 ? "mt-2" : "border-t border-shop-line"}>
                {lines.map((line) => {
                  const product = getShopProduct(line.slug);
                  const href = `/store/${line.slug}`;
                  return (
                    <li key={line.slug} className="border-b border-shop-line py-5">
                      <div className="flex gap-3.5 lg:items-center lg:gap-5">
                        <Link href={href} tabIndex={-1} aria-hidden="true" className="flex size-[76px] shrink-0 items-center justify-center lg:h-[110px] lg:w-[120px]">
                          <Pic file={product.image} sizes="120px" className="h-full w-full" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:gap-5">
                          <div className="min-w-0 flex-1">
                            <Link href={href} className="text-lg leading-6 font-semibold underline-offset-2 hover:underline lg:text-xl lg:leading-[26px]">
                              {product.name}
                            </Link>
                            <span className="block text-[15px] leading-[22px] text-shop-soft">
                              {line.unitCents < line.fullUnitCents ? (
                                <>
                                  <s>
                                    <span className="sr-only">Was </span>
                                    {money(line.fullUnitCents)}
                                  </s>{" "}
                                  {money(line.unitCents)} each
                                </>
                              ) : (
                                `${money(line.unitCents)} each`
                              )}
                            </span>
                            {isOut(line.slug) && <span className="block text-[15px] leading-[22px] font-medium text-shop-error">Out of stock for now. Remove it to pay.</span>}
                          </div>
                          <div className="flex items-center justify-between gap-5">
                            <div>
                              <Stepper value={line.qty} name={product.name} onChange={(qty) => setCartQty(line.slug, qty)} className="!h-12 w-[150px] lg:w-40" />
                              <button type="button" onClick={() => setCartQty(line.slug, 0)} className="min-h-11 text-[15px] underline underline-offset-2">
                                Remove<span className="sr-only"> {product.name}</span>
                              </button>
                            </div>
                            <strong className="min-w-[90px] self-start pt-3 text-right text-lg font-semibold lg:min-w-[104px] lg:text-xl">{money(line.totalCents)}</strong>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {missing.length > 0 && (
                <section aria-labelledby="missing-title" className="mt-7 rounded-[14px] bg-shop-surface px-[18px] py-[22px] lg:px-7 lg:py-6">
                  <h2 id="missing-title" className="text-[22px] leading-7 font-semibold tracking-[-0.02em] lg:text-2xl lg:leading-[30px]">
                    Complete your setup
                  </h2>
                  <p className="mt-1 text-shop-soft">Ships in the same parcel.</p>
                  <ul>
                    {missing.map((m) => {
                      const product = getShopProduct(m.slug);
                      return (
                        <li key={`${m.board}-${m.slug}`} className="flex items-center gap-3 border-t border-shop-line py-4 first:mt-4 last:pb-0 sm:gap-4">
                          <Pic file={product.image} sizes="76px" className="h-14 w-[52px] shrink-0 sm:w-[76px]" />
                          <span className="min-w-0 flex-1">
                            <strong className="block leading-[22px] font-semibold">{product.name}</strong>
                            <span className="block text-[15px] leading-5 text-shop-soft">{m.kind === "cap" ? WHY.cap : WHY[m.slug]}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => addToCart([{ slug: m.slug, qty: m.qty }])}
                            aria-label={`Add ${m.qty} ${product.name}, ${money(m.qty * cents(m.slug))}`}
                            className={`${BTN.white} min-h-[46px] shrink-0 px-3.5 text-[15px] sm:px-5 sm:text-base`}
                          >
                            Add {m.qty > 1 ? `${m.qty}, ` : ""}
                            {money(m.qty * cents(m.slug))}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>

            <section aria-label="Order summary" className="rounded-[14px] bg-shop-surface px-[18px] py-[22px] lg:sticky lg:top-5 lg:p-7">
              <dl className="grid gap-2.5 text-[17px] leading-6">
                <Row name="Subtotal" value={money(fullCents)} />
                {savedCents > 0 && <Row name={`Volume discount, ${percent}% off ${boards} boards`} value={`−${money(savedCents)}`} strong />}
                <Row name="Shipping and tax" value="Next step" soft />
                <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t border-shop-line-strong pt-4">
                  <dt className="text-lg font-semibold">Total</dt>
                  <dd aria-live="polite" className="text-[28px] leading-[34px] font-semibold">
                    {money(totalCents)}
                  </dd>
                </div>
              </dl>
              {blocked && <p className="mt-3 text-[15px] leading-[22px] font-medium text-shop-error">One product is out of stock. Remove it to pay for the rest.</p>}
              <button type="button" disabled={blocked} onClick={() => pay(items)} className={`${BTN.buy} mt-5 h-[54px] w-full text-lg max-lg:hidden`}>
                Pay now
              </button>
              <Link href={quoteHref(items)} className={`${BTN.white} mt-5 h-[50px] w-full text-base lg:mt-2.5`}>
                Get this as a quote (PDF)
              </Link>
              <p className="mt-4 text-[15px] leading-[22px] text-shop-soft">Apple Pay, Google Pay or card. Ships worldwide with tracking.</p>
            </section>
          </div>
        </div>
      </main>
      <StickyBar className="lg:hidden">
        <div className="flex items-center justify-between gap-3.5 px-4 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]">
          <div className="min-w-0">
            <strong className="block text-[22px] leading-[27px] font-semibold">{money(totalCents)}</strong>
            <span className="block text-[13px] leading-[18px] text-shop-soft">Shipping and tax: next step</span>
          </div>
          <button type="button" disabled={blocked} onClick={() => pay(items)} className={`${BTN.buy} min-h-[50px] shrink-0 rounded-[10px] px-7 text-[17px]`}>
            Pay now
          </button>
        </div>
      </StickyBar>
    </>
  );
}

const TITLE = "text-[32px] leading-9 font-semibold tracking-[-0.03em] lg:text-5xl lg:leading-[52px]";

function Row({ name, value, strong, soft }: { name: string; value: string; strong?: boolean; soft?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "font-semibold" : ""} ${soft ? "text-shop-soft" : ""}`}>
      <dt>{name}</dt>
      <dd className="shrink-0">{value}</dd>
    </div>
  );
}

/** How far the next discount is, and one button that gets there. */
function Discount({ boards }: { boards: number }) {
  const { isOut } = useShop();
  const cart = useCart();
  const next = nextTier(boards);
  const inCart = cartItems(cart).filter((i) => getShopProduct(i.slug).isBoard);
  // More of the board the buyer has most of
  const board = [...inCart].filter((i) => !isOut(i.slug)).sort((a, b) => b.qty - a.qty)[0];
  const left = next ? next.from - boards : 0;

  const lines = inCart.map((i) => ({ id: i.slug, unitCents: cents(i.slug), isBoard: true, qty: i.qty + (next && i.slug === board?.slug ? left : 0) }));
  const { savedCents } = priceCart(lines);

  return (
    <div className="rounded-[14px] bg-shop-surface p-[18px] lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5">
        <div aria-live="polite" className="min-w-0 flex-1 basis-[240px]">
          <strong className="block text-lg leading-6 font-semibold lg:text-xl lg:leading-[26px]">
            {next ? `Add ${left} more ${left === 1 ? "board" : "boards"} and all ${next.from} are ${next.percent}% off` : "All your boards are 15% off"}
          </strong>
          <span className="block text-[15px] leading-[22px] text-shop-soft">
            {next ? "You would save" : "You save"} {money(savedCents)}.
          </span>
          <ProgressBar percent={next ? (boards / next.from) * 100 : 100} className="mt-3 h-2" />
        </div>
        {next && board && (
          <button type="button" onClick={() => addToCart([{ slug: board.slug, qty: left }])} aria-label={`Add ${left} ${getShopProduct(board.slug).name}`} className={`${BTN.ink} h-12 w-full px-7 text-base sm:w-auto`}>
            Add {left}
          </button>
        )}
      </div>
    </div>
  );
}

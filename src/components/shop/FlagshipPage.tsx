"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { trackShop } from "@/lib/analytics";
import { addToCart, setCartQty, useCart } from "@/lib/shop/cart";
import { cartItems, cleanQty, priceItems } from "@/lib/shop/cart-math";
import { flagshipFaq } from "@/lib/shop/faq";
import { FLAGSHIPS } from "@/lib/shop/flagships";
import { money } from "@/lib/shop/pricing";
import { getShopProduct } from "@/lib/shop/products";
import { quoteHref, type FlagshipSlug } from "@/lib/shop/routes";
import { cents, setItems, SETS, setTotal, type SetChoice } from "@/lib/shop/sets";
import { StickyBar } from "./BottomBar";
import { EmailField } from "./EmailField";
import { FlagshipDetails } from "./FlagshipDetails";
import { HowMany } from "./SetPicker";
import { ShopShell, useShop } from "./ShopShell";
import { StudySection } from "./StudySection";
import { BTN, Cover, CubeIcon, ExternalIcon, H2, Pic, Tick, WRAP } from "./ui";

export function FlagshipPage({ slug, outOfStock }: { slug: FlagshipSlug; outOfStock: string[] }) {
  return (
    <ShopShell outOfStock={outOfStock}>
      <Flagship slug={slug} />
    </ShopShell>
  );
}

/** Reads ?with=case, from the "With IronBCI-32" buttons. On its own, so the page itself stays static. */
function FromLink({ onCase }: { onCase: () => void }) {
  const wanted = useSearchParams().get("with");
  const done = useRef(false);
  useEffect(() => {
    if (done.current || wanted !== "case") return;
    done.current = true;
    onCase();
  }, [wanted, onCase]);
  return null;
}

function Flagship({ slug }: { slug: FlagshipSlug }) {
  const { isOut, pay } = useShop();
  const cart = useCart();
  const copy = FLAGSHIPS[slug];
  const board = getShopProduct(slug);
  const set = SETS[slug];
  const out = isOut(slug);

  const [choice, setChoice] = useState<SetChoice>({ board: slug, withCap: !isOut(set.cap), withCase: false, qty: 1 });
  const [added, setAdded] = useState(false);
  // Which cards of "Complete your setup" come last: what was already chosen when the buyer pressed "Add to cart"
  const [hadCap, setHadCap] = useState(false);
  const [hadCase, setHadCase] = useState(false);
  const setup = useRef<HTMLElement>(null);
  const setupRow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    trackShop("view_item", [{ slug, qty: 1 }]);
  }, [slug]);

  // Once in the cart, every change here is a change in the cart, and "Pay now" pays the whole cart
  const inCart = added && (cart[slug] ?? 0) > 0;
  const complete = choice.withCap && choice.withCase;
  const total = inCart ? priceItems(cartItems(cart)).totalCents : setTotal(choice);

  function change(patch: Partial<SetChoice>) {
    const next = { ...choice, ...patch, qty: Math.max(1, cleanQty(patch.qty ?? choice.qty)) };
    if (inCart) {
      const before = new Map(setItems(choice).map((i) => [i.slug, i.qty]));
      const after = new Map(setItems(next).map((i) => [i.slug, i.qty]));
      for (const item of new Set([...before.keys(), ...after.keys()])) {
        const delta = (after.get(item) ?? 0) - (before.get(item) ?? 0);
        if (delta) setCartQty(item, (cart[item] ?? 0) + delta);
      }
    }
    setChoice(next);
  }

  function add() {
    addToCart(setItems(choice));
    // Put the cards in their new order first: the browser keeps a scrolled row on the card it was showing
    flushSync(() => {
      setHadCap(choice.withCap);
      setHadCase(choice.withCase);
      setAdded(true);
    });
    setupRow.current?.scrollTo({ left: 0, behavior: "instant" });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setup.current?.scrollIntoView({ behavior: still ? "instant" : "smooth", block: "start" });
    setup.current?.focus({ preventScroll: true });
  }

  const single = inCart || complete;
  const label = inCart ? "Pay now" : complete ? "Buy now" : choice.qty > 1 ? `Add ${choice.qty} to cart` : "Add to cart";
  const buyNow = () => pay(inCart ? cartItems(cart) : setItems(choice));
  const actions = { single, label, total: money(total), onPay: buyNow, onAdd: add };

  const parts = choice.withCap ? (choice.withCase ? "Board, cap and case" : "Board and cap") : choice.withCase ? "Board and case" : "Board only";
  const count = priceItems(cartItems(cart)).count;
  const what = inCart ? `${count} ${count === 1 ? "item" : "items"} in your cart` : `${choice.qty > 1 ? `${choice.qty} × ` : ""}${parts}`;
  const need = copy.alsoNeeded.charAt(0).toLowerCase() + copy.alsoNeeded.slice(1);

  return (
    <>
      <main className="shop flex-1 bg-white text-base leading-6 text-shop-ink">
        <Suspense fallback={null}>
          <FromLink onCase={() => setChoice((c) => ({ ...c, withCase: !isOut(set.case) }))} />
        </Suspense>

        <section aria-label={board.name} className="mx-auto max-w-[1376px] lg:px-8 lg:pt-7">
          <div className="lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(400px,5fr)] lg:gap-x-14">
            <Gallery slug={slug} />

            <div className="min-w-0 px-4 pt-5 lg:px-0 lg:pt-0">
              <h1 className="mb-2 text-4xl leading-10 font-semibold tracking-[-0.03em] lg:text-5xl lg:leading-[52px]">{board.name}</h1>
              <p className="mb-3.5 text-lg leading-[26px] text-pretty text-shop-body lg:text-xl lg:leading-7">{copy.headline}</p>
              <ul className="mb-[22px] list-disc pl-5 text-base leading-6">
                {copy.bullets.map((b) => (
                  <li key={b} className="py-[3px]">
                    {b}
                  </li>
                ))}
              </ul>

              <div className="grid gap-2.5">
                <Option
                  on={choice.withCap}
                  onPick={() => change({ withCap: true })}
                  disabled={isOut(set.cap)}
                  title="Ready to Record Set"
                  text={isOut(set.cap) ? "The cap is out of stock for now" : `Board and ${set.capShort}`}
                  price={money(cents(slug) + cents(set.cap))}
                >
                  <Pic file={board.image} sizes="52px" className="h-auto max-h-[62px] w-auto max-w-[34px] lg:max-w-[52px]" />
                  <Pic file={getShopProduct(set.cap).image} sizes="52px" className="h-auto max-h-[62px] w-auto max-w-[34px] lg:max-w-[52px]" />
                </Option>
                <Option
                  on={!choice.withCap}
                  onPick={() => change({ withCap: false })}
                  title="Board only"
                  text="Use your own cap or electrodes"
                  price={money(cents(slug))}
                >
                  <Pic file={board.image} sizes="74px" className="h-auto max-h-[62px] w-auto max-w-[56px] lg:max-w-[74px]" />
                </Option>
                <button
                  type="button"
                  aria-pressed={choice.withCase}
                  disabled={isOut(set.case)}
                  onClick={() => change({ withCase: !choice.withCase })}
                  className={`flex min-h-[60px] w-full items-center gap-3.5 rounded-xl border bg-white px-3.5 py-1.5 text-left disabled:opacity-60 lg:px-4 ${ring(choice.withCase)}`}
                >
                  <Tick on={choice.withCase} square />
                  <span className="flex w-[70px] shrink-0 justify-center lg:w-[108px]">
                    <Pic file={getShopProduct(set.case).image} sizes="62px" className="h-auto max-h-[46px] w-auto max-w-[70px]" />
                  </span>
                  <strong className="min-w-0 flex-1 font-semibold">Add the case</strong>
                  <strong className="text-lg font-semibold">{money(cents(set.case))}</strong>
                </button>
              </div>

              <div className="mt-4 lg:mt-3.5">
                <HowMany choice={choice} onChange={(qty) => change({ qty })} name={board.name} />
              </div>

              {out ? (
                <div className="mt-[18px] rounded-xl bg-shop-surface p-4">
                  <p className="mb-2.5 flex items-center gap-2 font-semibold">
                    <span aria-hidden="true" className="size-[9px] rounded-full bg-shop-error" />
                    Out of stock for now
                  </p>
                  <EmailField product={board.name} label="Email me when it is back" soft className="mb-2.5 border border-shop-ink" />
                  <Link href={quoteHref(setItems(choice))} className="flex min-h-11 items-center font-semibold underline underline-offset-2">
                    Or get a quote, with a delivery date
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mt-[18px] hidden lg:block">
                    <OrderButtons {...actions} size="big" />
                  </div>
                  <p className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1 text-[15px] leading-[22px] font-medium">
                    <span className="flex items-center gap-2">
                      <span aria-hidden="true" className="size-[9px] rounded-full bg-shop-ok" />
                      In stock, ready to ship
                    </span>
                    <span>Apple Pay, Google Pay or card</span>
                  </p>
                </>
              )}

              <p className="mt-[18px] rounded-[10px] bg-shop-surface px-4 py-3.5 text-[15px] leading-[22px]">
                <strong>You will also need:</strong> {!choice.withCap && "a cap or electrodes with 2.54 mm connectors, "}
                {need}
              </p>
              <p className="mt-3.5 text-[15px] leading-[22px] text-shop-soft">
                Ships worldwide with tracking. Shipping and tax shown before you pay.{" "}
                <Link href={quoteHref(setItems(choice))} className="text-shop-ink underline underline-offset-2">
                  Buying for a university?
                </Link>
              </p>
              <div className="mt-1.5 flex flex-wrap gap-x-5 text-[15px] lg:gap-x-6 font-semibold underline underline-offset-2">
                <a href={copy.documents[0].url} target="_blank" rel="noopener" className="flex min-h-11 items-center">
                  Datasheet (PDF)
                </a>
                <a href="#docs" className="flex min-h-11 items-center">
                  <span className="hidden lg:inline">All&nbsp;</span>
                  {copy.documents.length} documents
                </a>
                <a href="#research" className="flex min-h-11 items-center">
                  <span className="hidden lg:inline">Cited in&nbsp;</span>
                  11 papers
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="setup" ref={setup} tabIndex={-1} aria-labelledby="setup-title" className={`${WRAP} scroll-mt-4 pt-10 !outline-none lg:pt-[72px]`}>
          <h2 id="setup-title" className={H2}>
            Complete your setup
          </h2>
          <p aria-live="polite" className="mt-2 text-base leading-[25px] text-shop-soft lg:text-lg">
            {inCart ? (complete ? "All in your cart. Ready to pay." : "In your cart. Add what is missing, then pay.") : `Works with ${board.name}. Ships in the same parcel.`}
          </p>
          <div ref={setupRow} className="shop-row -mx-4 mt-[18px] scroll-px-4 gap-3 px-4 pb-1 lg:mx-0 lg:mt-7 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0">
            {[
              { slug: set.cap, text: set.capText, on: choice.withCap, last: hadCap, flip: () => change({ withCap: !choice.withCap }) },
              { slug: set.case, text: set.caseText, on: choice.withCase, last: hadCase, flip: () => change({ withCase: !choice.withCase }) },
            ]
              .sort((a, b) => Number(a.last) - Number(b.last))
              .map((item) => {
                const product = getShopProduct(item.slug);
                return (
                  <SetupCard key={item.slug} slug={item.slug} text={item.text}>
                    {isOut(item.slug) ? (
                      <EmailField product={product.name} label="Email me when it is back" soft />
                    ) : (
                      <button
                        type="button"
                        aria-pressed={item.on}
                        aria-label={`Add ${product.name}`}
                        disabled={out}
                        onClick={item.flip}
                        className={`${item.on ? BTN.added : BTN.white} h-12 w-full text-base`}
                      >
                        {item.on ? "Added" : "Add"}
                      </button>
                    )}
                  </SetupCard>
                );
              })}
            <SetupCard slug="emg-kit" text="Adds muscle and heart. Ships from Elecrow.">
              <a
                href={getShopProduct("emg-kit").elecrow!}
                target="_blank"
                rel="noopener"
                aria-label="Buy EMG and ECG kit on Elecrow, opens a new tab"
                className={`${BTN.white} h-12 w-full text-[15px]`}
              >
                Buy on Elecrow
                <ExternalIcon />
              </a>
            </SetupCard>
            <SetupCard slug="conductive-gel" text="100 ml, for wet caps.">
              <EmailField product="Conductive gel" label="Very soon" soft className="min-h-12" />
            </SetupCard>
          </div>
        </section>

        <StudySection intro={copy.studyIntro} study={copy.study} />
        <FlagshipDetails slug={slug} faq={flagshipFaq(slug)} />

        <section aria-labelledby="last-title" className="bg-shop-signal">
          <div className="mx-auto max-w-[1440px] items-center gap-16 px-4 py-8 lg:grid lg:grid-cols-[minmax(0,664fr)_minmax(0,584fr)] lg:px-16 lg:py-[72px]">
            <div>
              <h2 id="last-title" className="mb-3 text-[38px] leading-[41px] font-semibold tracking-[-0.03em] text-balance lg:text-[64px] lg:leading-[66px]">
                Record your first signal.
              </h2>
              <p className="mb-[18px] max-w-[520px] text-[17px] leading-[26px] lg:mb-6 lg:text-xl lg:leading-[30px]">
                The board, the cap and the free app, in one parcel.
                <span className="hidden lg:inline"> More than 10 boards, 5% off. More than 35, 10%. More than 60, 15%.</span>
              </p>
              <div className="flex flex-wrap gap-3">
                {!out && (
                  <button type="button" onClick={single ? buyNow : add} className={`${BTN.buy} min-h-14 rounded-[10px] px-7 text-lg max-lg:hidden`}>
                    {label}, {money(total)}
                  </button>
                )}
                <Link
                  href={quoteHref(setItems(choice))}
                  className="inline-flex min-h-14 w-full items-center justify-center rounded-[10px] border-[1.5px] border-shop-ink px-7 text-lg font-semibold hover:bg-white/40 lg:w-auto"
                >
                  Get a quote for my lab
                </Link>
              </div>
            </div>
            <div className="hidden justify-center lg:flex">
              <Pic file={board.image} sizes="420px" className="h-auto max-h-[420px] w-auto max-w-full" />
            </div>
          </div>
        </section>
      </main>

      {!out && (
        <StickyBar>
          <div className="flex items-center justify-between gap-3.5 px-4 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] lg:hidden">
            <div className="min-w-0">
              <strong aria-live="polite" className="block text-[22px] leading-[27px] font-semibold">
                {money(total)}
              </strong>
              <span className="block text-[13px] leading-[18px] text-shop-soft">{what}</span>
            </div>
            <OrderButtons {...actions} size="phone" />
          </div>
          <div className="mx-auto hidden max-w-[1440px] items-center gap-5 px-16 py-3 lg:flex">
            <Pic file={board.image} sizes="52px" className="size-[52px]" />
            <div className="min-w-0 flex-1">
              <strong className="block text-[17px] leading-[23px] font-semibold">{board.name}</strong>
              <span className="text-sm leading-5 text-shop-soft">{what}</span>
            </div>
            <div role="group" aria-label={`Quantity of ${board.name}`} className="flex h-12 w-36 items-center rounded-[10px] border border-shop-field">
              <button type="button" aria-label="One less" disabled={choice.qty <= 1} onClick={() => change({ qty: choice.qty - 1 })} className="h-full w-12 text-[22px] leading-none disabled:opacity-35">
                &minus;
              </button>
              <strong className="flex-1 text-center text-[17px] font-semibold tabular-nums">{choice.qty}</strong>
              <button type="button" aria-label="One more" onClick={() => change({ qty: choice.qty + 1 })} className="h-full w-12 text-[22px] leading-none">
                +
              </button>
            </div>
            <OrderButtons {...actions} size="bar" />
          </div>
        </StickyBar>
      )}
    </>
  );
}

const ring = (on: boolean) => (on ? "border-shop-ink shadow-[inset_0_0_0_1px_var(--color-shop-ink)]" : "border-shop-line-strong");

type Actions = { single: boolean; label: string; total: string; onPay: () => void; onAdd: () => void };

/** White "Buy now" beside violet "Add to cart", or one violet button once nothing is left to offer. */
function OrderButtons({ single, label, total, onPay, onAdd, size }: Actions & { size: "big" | "bar" | "phone" }) {
  const shape = {
    big: "min-h-[60px] rounded-[10px] px-7 text-xl",
    bar: "min-h-12 rounded-[10px] px-7 text-[17px]",
    phone: "min-h-[50px] rounded-[10px] px-4 text-base",
  }[size];
  const amount = size === "phone" ? "" : `, ${total}`;
  if (single) {
    return (
      <button type="button" onClick={onPay} className={`${BTN.buy} ${shape} ${size === "big" ? "w-full" : "shrink-0"} ${size === "phone" ? "!px-6" : ""}`}>
        {label}
        {amount}
      </button>
    );
  }
  return (
    <div className={`flex shrink-0 ${size === "phone" ? "gap-2" : "gap-2.5"}`}>
      <button type="button" onClick={onPay} className={`${BTN.white} ${shape} ${size === "phone" ? "!px-3.5" : ""}`}>
        Buy now
      </button>
      <button type="button" onClick={onAdd} className={`${BTN.buy} ${shape} ${size === "big" ? "flex-1" : ""}`}>
        {label}
        {amount}
      </button>
    </div>
  );
}

function Option({
  on,
  onPick,
  title,
  text,
  price,
  disabled,
  children,
}: {
  on: boolean;
  onPick: () => void;
  title: string;
  text: string;
  price: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onPick}
      className={`flex min-h-[92px] w-full items-center gap-3 rounded-xl border bg-white px-3.5 py-3 text-left disabled:opacity-60 lg:gap-3.5 lg:px-4 ${ring(on)}`}
    >
      <Tick on={on} />
      <span className="flex w-[70px] shrink-0 items-center justify-center gap-0.5 lg:w-[108px]">{children}</span>
      <span className="min-w-0 flex-1">
        <strong className="block text-[17px] leading-[23px] font-semibold">{title}</strong>
        <span className="block text-[15px] leading-5 text-shop-soft">{text}</span>
      </span>
      <strong className="text-lg font-semibold">{price}</strong>
    </button>
  );
}

function Gallery({ slug }: { slug: FlagshipSlug }) {
  const { gallery, view3d } = FLAGSHIPS[slug];
  const name = getShopProduct(slug).name;
  const [shown, setShown] = useState(0);
  return (
    <div className="min-w-0">
      <div className="relative flex h-[340px] items-center justify-center overflow-hidden bg-shop-signal lg:h-[580px] lg:rounded-2xl">
        {gallery.map(({ image, caption }, i) =>
          i !== shown ? null : i === 3 ? (
            <Cover key={image} file={image} alt={`${name}, ${caption.toLowerCase()}`} sizes="(min-width: 1024px) 55vw, 100vw" position={image === "screen-pieeg-server.jpg" ? "0 0" : undefined} />
          ) : (
            <Pic
              key={image}
              file={image}
              alt={`${name}, ${caption.toLowerCase()}`}
              sizes="(min-width: 1024px) 560px, 78vw"
              eager={i === 0}
              className="h-[290px] w-[78%] lg:h-[510px]"
            />
          )
        )}
        <a
          href={view3d}
          target="_blank"
          rel="noopener"
          className="absolute right-3 bottom-3 flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-[15px] font-semibold hover:bg-shop-surface lg:right-4 lg:bottom-4"
        >
          <CubeIcon />
          Turn it in 3D
          <span className="sr-only">, opens a new tab</span>
        </a>
      </div>
      <div role="group" aria-label="Pictures" className="flex gap-2 px-4 pt-3 lg:gap-2.5 lg:px-0 lg:pt-3.5">
        {gallery.map(({ image, caption }, i) => (
          <button key={image} type="button" aria-pressed={i === shown} onClick={() => setShown(i)} className="min-w-0 flex-1 rounded-[10px] text-[13px] leading-5 lg:text-sm">
            <span
              className={`relative mb-1.5 flex h-[68px] items-center justify-center overflow-hidden rounded-[10px] border-2 bg-shop-signal lg:h-24 ${
                i === shown ? "border-shop-ink" : "border-transparent"
              }`}
            >
              {i === 3 ? <Cover file={image} sizes="170px" /> : <Pic file={image} sizes="136px" className="h-[84%] w-[80%]" />}
            </span>
            {caption}
          </button>
        ))}
      </div>
    </div>
  );
}

function SetupCard({ slug, text, children }: { slug: string; text: string; children: React.ReactNode }) {
  const product = getShopProduct(slug);
  return (
    <article className="flex w-[232px] shrink-0 snap-start flex-col rounded-[14px] bg-shop-surface px-[18px] pt-3.5 pb-[18px] lg:w-auto lg:min-w-0 lg:px-[22px] lg:pt-[18px] lg:pb-[22px]">
      <span className="flex h-[150px] items-center justify-center lg:h-[200px]">
        <Pic file={product.image} sizes="230px" className="h-auto max-h-[130px] w-auto max-w-[74%] lg:max-h-[170px]" />
      </span>
      <span className="flex justify-between gap-2.5 text-[17px] leading-6 font-semibold lg:text-lg">
        <strong className="font-semibold">{product.name}</strong>
        {product.priceUsd !== null && <span>{money(cents(slug))}</span>}
      </span>
      <span className="mt-1 mb-4 block text-[15px] leading-[21px] text-shop-soft">{text}</span>
      <div className="mt-auto">{children}</div>
    </article>
  );
}

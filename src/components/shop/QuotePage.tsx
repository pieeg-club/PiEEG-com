"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { trackShop } from "@/lib/analytics";
import { cleanQty, priceItems } from "@/lib/shop/cart-math";
import { money, nextTier } from "@/lib/shop/pricing";
import { getShopProduct, PRODUCTS, type ShopGroup } from "@/lib/shop/products";
import {
  capOffer,
  FIELD_ERRORS,
  PAYMENTS,
  quoteItems,
  quotePayload,
  readItems,
  wrongFields,
  type Payment,
  type QuoteFields,
  type QuoteItems,
} from "@/lib/shop/quote";
import { cents } from "@/lib/shop/sets";
import { StickyBar } from "./BottomBar";
import { ShopShell } from "./ShopShell";
import { BTN, CheckIcon, CloseIcon, Pic, ProgressBar, Stepper, WRAP } from "./ui";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://pieeg-cloud.fly.dev";
const MAIL = "pieeg@pieeg.com";

const GROUPS: { id: ShopGroup; title: string }[] = [
  { id: "boards", title: "Boards" },
  { id: "caps", title: "Caps" },
  { id: "kits", title: "Kits" },
  { id: "cases", title: "Cases" },
];
const SIZES = [
  { n: 5, label: "a lab" },
  { n: 11, label: "a class", save: "5% off boards" },
  { n: 36, label: "a course", save: "10% off boards" },
  { n: 61, label: "a campus", save: "15% off boards" },
];
const EMPTY_FIELDS: QuoteFields = { email: "", name: "", org: "", country: "", phone: "", note: "" };

export function QuotePage() {
  return (
    <ShopShell outOfStock={[]}>
      <Quote />
    </ShopShell>
  );
}

/** Fills the form from the link the buyer came from. On its own, so the page itself stays static. */
function FromLink({ onItems }: { onItems: (items: QuoteItems) => void }) {
  const value = useSearchParams().get("items");
  const apply = useRef(onItems);
  useEffect(() => {
    if (value) apply.current(readItems(value));
  }, [value]);
  return null;
}

function goTo(id: string, focus?: string) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: still ? "instant" : "smooth", block: "start" });
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
}

function Quote() {
  const [items, setItems] = useState<QuoteItems>({});
  const [each, setEach] = useState(1);
  const [fields, setFields] = useState<QuoteFields>(EMPTY_FIELDS);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [more, setMore] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [noItems, setNoItems] = useState(false);
  const [capAsked, setCapAsked] = useState(false);
  const [state, setState] = useState<"form" | "sending" | "sent">("form");
  const [failed, setFailed] = useState("");

  const list = quoteItems(items);
  const { boards, percent, savedCents, totalCents, count, lines } = priceItems(list);
  const open = list.some((i) => getShopProduct(i.slug).priceUsd === null);
  const wrong = pressed ? wrongFields(fields) : [];
  const cap = capOffer(items);
  const next = nextTier(boards);
  const left = next ? next.from - boards : 0;
  const total = open && totalCents === 0 ? "In the quote" : money(totalCents);
  const countText = `${count} ${count === 1 ? "item" : "items"}`;

  function setQty(slug: string, qty: number) {
    setItems((now) => ({ ...now, [slug]: cleanQty(qty) }));
    setNoItems(false);
    setFailed("");
  }
  /** The tile sets what every "Add" adds, and changes what is already chosen. */
  function pickSize(n: number) {
    setEach(n);
    setItems((now) => Object.fromEntries(Object.entries(now).map(([slug, qty]) => [slug, qty > 0 ? n : 0])));
  }

  /** On a phone, the first press shows a cap that is missing, then the four fields. */
  function pressOnPhone() {
    if (list.length > 0 && cap && !capAsked) {
      setCapAsked(true);
      goTo("sum");
      return;
    }
    send();
  }

  async function send() {
    if (state === "sending") return;
    if (list.length === 0) {
      setNoItems(true);
      goTo("items");
      return;
    }
    setPressed(true);
    const [first] = wrongFields(fields);
    if (first) {
      goTo("who", `quote-${first}`);
      return;
    }
    setFailed("");
    setState("sending");
    try {
      const response = await fetch(`${API_BASE_URL}/v1/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quotePayload(items, fields, payment)),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(typeof data?.message === "string" ? data.message : "");
      }
      trackShop("generate_lead", list);
      setState("sent");
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (error) {
      const reason = error instanceof Error && !(error instanceof TypeError) ? error.message : "";
      setFailed(reason || "We could not send it. Check your connection and press again.");
      setState("form");
    }
  }

  if (state === "sent") {
    return (
      <main className="shop flex-1 bg-white text-base leading-6 text-shop-ink">
        <div className="mx-auto max-w-[672px] px-4 pt-7 pb-10 lg:pt-14 lg:pb-20">
          <section role="status" className="rounded-[14px] bg-shop-surface px-5 py-7 lg:p-12">
            <span className="flex size-14 items-center justify-center rounded-full bg-shop-ok text-white">
              <CheckIcon size={26} />
            </span>
            <h1 className="mt-5 mb-2 text-[30px] leading-[35px] font-semibold tracking-[-0.03em] lg:text-[40px] lg:leading-[46px]">We are on it.</h1>
            <p className="text-lg leading-[27px] text-shop-body">
              We will send your quote and invoice as a PDF to <strong className="break-words">{fields.email.trim()}</strong> within 24 hours.
            </p>
            <div className="my-[22px] flex justify-between gap-4 border-y border-shop-line py-3.5 text-lg">
              <span>{countText}</span>
              <strong className="font-semibold">{total}</strong>
            </div>
            <button type="button" onClick={() => setState("form")} className={`${BTN.white} min-h-12 px-6 text-base`}>
              Change something
            </button>
          </section>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="shop flex-1 bg-white text-base leading-6 text-shop-ink">
        <Suspense fallback={null}>
          <FromLink onItems={setItems} />
        </Suspense>
        <div className={`${WRAP} pt-6 pb-8 lg:pt-11 lg:pb-[72px]`}>
          <h1 className="mb-2 text-[34px] leading-[38px] font-semibold tracking-[-0.03em] lg:text-[52px] lg:leading-[56px]">Get a quote for your lab</h1>
          <p className="mb-5 text-[17px] leading-[25px] text-shop-body lg:mb-8 lg:text-xl lg:leading-7">
            For universities, labs and companies. It takes about a minute.
          </p>

          <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,7fr)_minmax(340px,4fr)] lg:gap-x-10 lg:gap-y-5">
            <section id="items" aria-labelledby="items-title" className="min-w-0 scroll-mt-3 rounded-[14px] bg-shop-surface px-4 py-[22px] lg:col-start-1 lg:p-8">
              <h2 id="items-title" className={STEP}>
                1. What do you need?
              </h2>
              <p className={STEP_TEXT}>Everything we make can go in one quote.</p>
              {noItems && (
                <p role="alert" className="mb-4 font-medium text-shop-error">
                  Add at least one product.
                </p>
              )}
              <h3 id="each-title" className="text-[17px] leading-[23px] font-semibold">
                How many of each?
              </h3>
              <div role="group" aria-labelledby="each-title" className="mt-2.5 grid grid-cols-2 gap-2 md:grid-cols-4">
                {SIZES.map(({ n, label, save }) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={each === n}
                    onClick={() => pickSize(n)}
                    className={`flex min-h-[68px] min-w-0 flex-col rounded-xl border bg-white px-3 py-2.5 text-left ${each === n ? CHOSEN : "border-shop-line-strong"}`}
                  >
                    <span className="text-[15px] leading-5">
                      <strong className="text-2xl leading-7 font-semibold">{n}</strong> {label}
                    </span>
                    {save && <strong className="mt-[3px] self-start rounded-[5px] bg-shop-signal px-1.5 text-sm leading-5 font-semibold whitespace-nowrap">{save}</strong>}
                  </button>
                ))}
              </div>

              {GROUPS.map((group) => (
                <div key={group.id} role="group" aria-labelledby={`group-${group.id}`}>
                  <h3 id={`group-${group.id}`} className="mt-[22px] mb-3 text-xl leading-[26px] font-semibold lg:mt-7">
                    {group.title}
                  </h3>
                  <ul className="grid gap-2 md:grid-cols-3 md:gap-2.5 xl:grid-cols-4">
                    {PRODUCTS.filter((p) => p.group === group.id).map((product) => {
                      const qty = items[product.slug] ?? 0;
                      const soon = product.sale === "very-soon" && product.priceUsd === null;
                      const price = product.priceUsd === null ? "Price in the quote" : money(cents(product.slug));
                      return (
                        <li
                          key={product.slug}
                          className={`flex min-w-0 items-center gap-2.5 rounded-xl border bg-white p-2.5 md:flex-col md:items-stretch md:gap-0 md:p-3.5 ${qty > 0 ? CHOSEN : "border-shop-line"}`}
                        >
                          <Pic file={product.image} sizes="(min-width: 768px) 170px, 54px" className="size-[54px] shrink-0 md:h-[92px] md:w-full" />
                          <span className="min-w-0 flex-1 md:flex-none">
                            <strong className="block leading-5 font-semibold md:mt-2.5 md:leading-[21px]">{product.name}</strong>
                            <span className="hidden text-sm leading-[19px] text-shop-soft md:block">{product.line}</span>
                            {/* On a phone the line is not shown, so "Very soon" takes the place of the price */}
                            {soon && <span className="block text-sm leading-5 text-shop-soft md:hidden">Very soon</span>}
                            <span className={`${soon ? "hidden md:block" : "block"} text-sm leading-5 text-shop-soft md:mt-1 md:mb-3 md:text-[15px] md:leading-[21px] md:font-semibold md:text-shop-ink`}>{price}</span>
                          </span>
                          <span className="w-[126px] shrink-0 md:mt-auto md:w-full">
                            {qty > 0 ? (
                              <Stepper value={qty} name={product.name} onChange={(n) => setQty(product.slug, n)} />
                            ) : (
                              <button type="button" aria-label={`Add ${each > 1 ? `${each} ` : ""}${product.name}`} onClick={() => setQty(product.slug, each)} className={`${BTN.white} h-[46px] w-full border text-base`}>
                                {each > 1 ? `Add ${each}` : "Add"}
                              </button>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </section>

            {/* On a phone the summary sits between the products and the form, as in the design */}
            <div className="min-w-0 lg:sticky lg:top-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <section id="sum" aria-label="Your quote" className="scroll-mt-3 rounded-[14px] bg-shop-surface px-4 py-[22px] lg:p-7">
                <h2 className="mb-2.5 text-[22px] leading-7 font-semibold tracking-[-0.02em]">Your quote</h2>
                {list.length === 0 && <p className="mb-2 text-shop-soft">Nothing here yet. Add any product.</p>}
                <ul className="lg:max-h-[34vh] lg:overflow-y-auto">
                  {lines.map((line) => {
                    const product = getShopProduct(line.slug);
                    return (
                      <li key={line.slug} className="flex items-center gap-2 leading-[22px]">
                        <span className="min-w-0 flex-1 py-1.5">
                          {line.qty} × {product.name}
                        </span>
                        <span className="shrink-0">{product.priceUsd === null ? "In the quote" : money(line.fullUnitCents * line.qty)}</span>
                        <button type="button" aria-label={`Remove ${product.name}`} onClick={() => setQty(line.slug, 0)} className="-mr-3 flex size-11 shrink-0 items-center justify-center">
                          <CloseIcon />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {savedCents > 0 && (
                  <div className="flex justify-between gap-4 py-1.5 leading-[23px] font-semibold">
                    <span>
                      {percent}% off your {boards} boards
                    </span>
                    <span className="shrink-0">−{money(savedCents)}</span>
                  </div>
                )}
                <div className="flex justify-between gap-4 py-1.5 leading-[23px] text-shop-soft">
                  <span>Shipping and tax</span>
                  <span className="shrink-0">In the quote</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-shop-line pt-3.5">
                  <strong className="text-lg font-semibold">Estimated total</strong>
                  <strong aria-live="polite" className="text-[28px] leading-[34px] font-semibold">
                    {money(totalCents)}
                  </strong>
                </div>
                {open && <p className="mt-1 text-[15px] leading-[22px]">Plus the items priced in the quote.</p>}
                {cap && (
                  <div className="on-dark mt-3.5 flex items-center justify-between gap-3.5 rounded-[10px] bg-shop-ink px-4 py-3 text-white">
                    <strong className="text-[15px] leading-[21px] font-semibold">
                      Recording the brain? Add {cap.qty} × {getShopProduct(cap.slug).name}
                    </strong>
                    <button type="button" onClick={() => setQty(cap.slug, (items[cap.slug] ?? 0) + cap.qty)} className={`${BTN.plainWhite} min-h-11 shrink-0 px-5 text-[15px]`}>
                      Add
                    </button>
                  </div>
                )}
                {boards > 0 && next && (
                  <div className="mt-4">
                    <span className="block text-[15px] leading-[21px] font-semibold">
                      {left} more {left === 1 ? "board" : "boards"} and all of them are {next.percent}% off
                    </span>
                    <ProgressBar percent={(boards / next.from) * 100} className="mt-2 h-1.5" />
                  </div>
                )}
                {failed && (
                  <p role="alert" className="mt-4 hidden font-medium text-shop-error lg:block">
                    {failed}
                  </p>
                )}
                <button type="button" aria-disabled={state === "sending"} onClick={send} className={`${BTN.buy} mt-[18px] min-h-[58px] w-full rounded-[10px] text-[19px] aria-disabled:opacity-60 max-lg:hidden`}>
                  {state === "sending" ? "Sending…" : "Get my quote"}
                </button>
                <p className="mt-3.5 text-[15px] leading-[22px] text-shop-soft">Reply within 24 hours. No payment today.</p>
              </section>
              <p className="mt-[18px] hidden lg:block">
                Rather talk to us?{" "}
                <a href={`mailto:${MAIL}`} className="font-semibold underline underline-offset-2">
                  {MAIL}
                </a>
              </p>
            </div>

            <section id="who" aria-labelledby="who-title" className="min-w-0 scroll-mt-3 rounded-[14px] bg-shop-surface px-4 py-[22px] lg:col-start-1 lg:p-8">
              <h2 id="who-title" className={STEP}>
                2. Where do we send it?
              </h2>
              <p className={STEP_TEXT}>Four fields. We reply by email.</p>
              <form
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  send();
                }}
              >
                <div className="grid gap-x-5 gap-y-4 md:grid-cols-2">
                  <Field id="email" label="Work email" type="email" autoComplete="email" {...{ fields, setFields, wrong }} />
                  <Field id="name" label="Your name" autoComplete="name" {...{ fields, setFields, wrong }} />
                  <Field id="org" label="University or organisation" autoComplete="organization" {...{ fields, setFields, wrong }} />
                  <Field id="country" label="Country" autoComplete="country-name" {...{ fields, setFields, wrong }} />
                </div>
                <fieldset className="mt-5">
                  <legend className="mb-2 text-[15px] leading-[21px] font-semibold">How will you pay? (optional)</legend>
                  <div className="flex flex-wrap gap-2">
                    {PAYMENTS.map(({ id, label }) => {
                      const on = payment === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setPayment(on ? null : id)}
                          className={`min-h-[46px] rounded-full border px-4 text-[15px] font-semibold ${on ? "border-shop-ink bg-shop-ink text-white" : "border-shop-field bg-white hover:border-shop-ink"}`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                {more ? (
                  <div className="mt-5 grid gap-4">
                    <Field id="phone" label="Phone (optional)" type="tel" autoComplete="tel" autoFocus {...{ fields, setFields, wrong }} />
                    <Field id="note" label="Deadline, delivery address, tax ID (optional)" autoComplete="off" {...{ fields, setFields, wrong }} />
                  </div>
                ) : (
                  <button type="button" onClick={() => setMore(true)} className="mt-3 min-h-11 font-semibold underline underline-offset-2">
                    Add a phone number or a note
                  </button>
                )}
                {/* Lets the Enter key send the form */}
                <button type="submit" tabIndex={-1} aria-hidden="true" className="sr-only">
                  Get my quote
                </button>
              </form>
            </section>
          </div>
          <p className="mt-[18px] lg:hidden">
            Rather talk to us?{" "}
            <a href={`mailto:${MAIL}`} className="font-semibold underline underline-offset-2">
              {MAIL}
            </a>
          </p>
        </div>
      </main>

      <StickyBar className="lg:hidden">
        {failed && (
          <p role="alert" className="px-4 pt-2.5 text-[15px] leading-[21px] font-medium text-shop-error">
            {failed}
          </p>
        )}
        <div className="flex items-center justify-between gap-3.5 px-4 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]">
          <div className="min-w-0">
            <strong className="block text-[22px] leading-[27px] font-semibold">{total}</strong>
            <span className="block text-[13px] leading-[18px] text-shop-soft">{countText}, estimate</span>
          </div>
          <button type="button" aria-disabled={state === "sending"} onClick={pressOnPhone} className={`${BTN.buy} min-h-[50px] shrink-0 rounded-[10px] px-[22px] text-[17px] aria-disabled:opacity-60`}>
            {state === "sending" ? "Sending…" : "Get my quote"}
          </button>
        </div>
      </StickyBar>
    </>
  );
}

const STEP = "text-2xl leading-[30px] font-semibold tracking-[-0.02em] lg:text-[30px] lg:leading-9";
const STEP_TEXT = "mt-1.5 mb-4 text-shop-soft lg:mb-5";
const CHOSEN = "border-shop-ink shadow-[inset_0_0_0_1px_var(--color-shop-ink)]";

function Field({
  id,
  label,
  type = "text",
  autoComplete,
  autoFocus,
  fields,
  setFields,
  wrong,
}: {
  id: keyof QuoteFields;
  label: string;
  type?: string;
  autoComplete: string;
  autoFocus?: boolean;
  fields: QuoteFields;
  setFields: React.Dispatch<React.SetStateAction<QuoteFields>>;
  wrong: (keyof QuoteFields)[];
}) {
  const bad = wrong.includes(id);
  return (
    <div className="min-w-0">
      <label htmlFor={`quote-${id}`} className="block text-[15px] leading-[21px] font-semibold">
        {label}
      </label>
      <input
        id={`quote-${id}`}
        name={id}
        type={type}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        required={id in FIELD_ERRORS}
        aria-invalid={bad}
        aria-describedby={bad ? `quote-${id}-error` : undefined}
        value={fields[id]}
        onChange={(event) => setFields((now) => ({ ...now, [id]: event.target.value }))}
        className={`mt-1.5 block h-[50px] w-full rounded-lg border-[1.5px] bg-white px-3.5 text-[17px] ${bad ? "border-[#c4281c]" : "border-shop-field"}`}
      />
      {bad && (
        <span role="alert" id={`quote-${id}-error`} className="mt-1 block text-sm leading-5 text-shop-error">
          {FIELD_ERRORS[id]}
        </span>
      )}
    </div>
  );
}

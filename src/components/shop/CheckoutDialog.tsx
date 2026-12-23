"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackStripeBeginCheckout } from "@/lib/analytics";
import {
  detectDefaultCountryClient,
  fetchDirectShippingRates,
  getCachedShippingPreferences,
  getCountryName,
  normalizeDirectCart,
  saveCachedShippingPreferences,
  SHIPPING_COUNTRIES,
  startDirectCheckout,
  type ShippingOptionQuote,
} from "@/lib/direct-checkout";
import { money } from "@/lib/shop/pricing";
import { getShopProduct } from "@/lib/shop/products";
import type { CartItem } from "@/lib/shop/sets";
import { useShop } from "./ShopShell";
import { Dialog } from "./Dialog";
import { BTN } from "./ui";

const usd = (amount: number) => money(Math.round(amount * 100));
const cheapestFirst = (rates: ShippingOptionQuote[]) => [...rates].sort((a, b) => a.priceUsd - b.priceUsd);
const COUNTRIES = [...SHIPPING_COUNTRIES].sort((a, b) => a.name.localeCompare(b.name));

type Shipping = { country: string; rates: ShippingOptionQuote[] };

/**
 * The step before Stripe. The parcel price depends on the country, so it is asked once.
 * After that, "Buy now" and "Pay now" go straight to Stripe for the rest of the visit.
 */
export default function CheckoutDialog({ items, onClose }: { items: CartItem[]; onClose: () => void }) {
  const { isOut } = useShop();
  const blocked = items.filter((item) => isOut(item.slug));
  const order = normalizeDirectCart(items.map(({ slug, qty }) => ({ slug, quantity: qty })));

  // This window only ever opens in the browser, so the saved answer can be read right away
  const [saved] = useState(getCachedShippingPreferences);
  const [country, setCountry] = useState(() => saved.country ?? detectDefaultCountryClient());
  const [shipping, setShipping] = useState<Shipping | null>(null);
  const [rateId, setRateId] = useState(saved.selectedRateId ?? "");
  const [opening, setOpening] = useState(Boolean(saved.country && saved.selectedRateId) && blocked.length === 0);
  const [error, setError] = useState("");
  const attempt = useRef(0);

  const rates = shipping?.country === country ? cheapestFirst(shipping.rates) : null;
  const rate = rates?.find((r) => r.id === rateId) ?? rates?.[0];

  const start = useCallback(
    async (to: string, by: ShippingOptionQuote) => {
      const mine = ++attempt.current;
      setError("");
      setOpening(true);
      saveCachedShippingPreferences({ country: to, selectedRateId: by.id });
      try {
        const { url } = await startDirectCheckout({
          items: order.lines.map(({ slug, quantity }) => ({ slug, quantity })),
          country: to,
          shippingOptionId: by.id,
        });
        if (attempt.current !== mine) return;
        trackStripeBeginCheckout({
          lines: order.lines,
          valueUsd: order.subtotalUsd,
          shippingUsd: by.priceUsd,
          shippingTier: by.label,
          country: to,
        });
        window.location.assign(url);
      } catch (err) {
        if (attempt.current !== mine) return;
        setOpening(false);
        setError(err instanceof Error ? err.message : "Payment is not reachable right now. Please try again.");
      }
    },
    [order.lines, order.subtotalUsd]
  );

  // Ask the shipping prices when the country changes. If the buyer already answered earlier, go on to Stripe.
  const goOn = useRef(opening);
  const startRef = useRef(start);
  useEffect(() => {
    startRef.current = start;
  });
  useEffect(() => {
    let stale = false;
    fetchDirectShippingRates(country, order.totalWeightGrams).then((quote) => {
      if (stale) return;
      setShipping({ country, rates: quote.rates });
      if (!goOn.current) return;
      goOn.current = false;
      const chosen = quote.rates.find((r) => r.id === saved.selectedRateId) ?? cheapestFirst(quote.rates)[0];
      if (chosen) startRef.current(country, chosen);
    });
    return () => {
      stale = true;
    };
  }, [country, order.totalWeightGrams, saved.selectedRateId]);

  // A payment page that answers after the buyer closed this window must not open
  useEffect(() => {
    const attempts = attempt;
    return () => {
      attempts.current += 1;
    };
  }, []);

  if (blocked.length > 0) {
    const names = blocked.map((item) => getShopProduct(item.slug).name).join(" and ");
    return (
      <Dialog title="Out of stock for now" onClose={onClose}>
        <p className="text-[17px] leading-[26px]">
          {names} {blocked.length > 1 ? "are" : "is"} out of stock. Remove {blocked.length > 1 ? "them" : "it"} from the cart to pay for the
          rest, or ask for a quote and we will tell you when we can ship.
        </p>
        <button type="button" onClick={onClose} className={`${BTN.white} mt-5 h-12 px-6 text-base`}>
          Back
        </button>
      </Dialog>
    );
  }

  if (opening) {
    return (
      <Dialog title="Opening the payment page" onClose={onClose}>
        <p role="status" className="text-[17px] leading-[26px]">
          Shipping to {getCountryName(country)}
          {rate ? ` with ${rate.label}, ${usd(rate.priceUsd)}` : ""}.
        </p>
        <button
          type="button"
          onClick={() => {
            attempt.current += 1;
            goOn.current = false;
            setOpening(false);
          }}
          className="mt-2 min-h-11 text-base font-semibold underline underline-offset-2"
        >
          Change
        </button>
      </Dialog>
    );
  }

  return (
    <Dialog title="Where do we ship?" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (rate) start(country, rate);
        }}
      >
        <label htmlFor="ship-country" className="block text-base leading-6 font-medium">
          Country
        </label>
        <select
          id="ship-country"
          autoFocus
          autoComplete="country"
          value={country}
          onChange={(event) => {
            setCountry(event.target.value);
            setError("");
          }}
          className="mt-1.5 h-[50px] w-full rounded-lg border border-shop-field bg-white px-3 text-[17px]"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>

        <fieldset className="mt-5" aria-busy={!rates}>
          <legend className="text-base leading-6 font-medium">Shipping</legend>
          {!rates && (
            <p role="status" className="mt-1.5 min-h-[118px] text-base text-shop-soft">
              Getting today&rsquo;s prices…
            </p>
          )}
          {rates?.map((r) => {
            const on = r.id === rate?.id;
            return (
              <label
                key={r.id}
                className={`mt-2 flex min-h-[60px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-shop-ink ${
                  on ? "border-shop-ink shadow-[inset_0_0_0_1px_var(--color-shop-ink)]" : "border-shop-line-strong"
                }`}
              >
                <input type="radio" name="rate" value={r.id} checked={on} onChange={() => setRateId(r.id)} className="size-5 shrink-0 accent-shop-ink !outline-none" />
                <span className="min-w-0 flex-1">
                  <strong className="block text-base leading-[22px] font-semibold">{r.label}</strong>
                  <span className="block text-sm leading-5 text-shop-soft">
                    {r.minDays} to {r.maxDays} working days
                  </span>
                </span>
                <span className="text-[17px]">{usd(r.priceUsd)}</span>
              </label>
            );
          })}
        </fieldset>

        <dl className="mt-5 border-t border-shop-line pt-3 text-base leading-6">
          {order.lines.map((line) => (
            <div key={line.slug} className="flex justify-between gap-4 py-1">
              <dt>
                {line.quantity} × {getShopProduct(line.slug).name}
              </dt>
              <dd>{usd(line.lineTotalUsd)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 py-1">
            <dt>Shipping</dt>
            <dd>{rate ? usd(rate.priceUsd) : "…"}</dd>
          </div>
          <div className="flex justify-between gap-4 py-1 text-shop-soft">
            <dt>Tax, if any</dt>
            <dd>On the next page</dd>
          </div>
        </dl>

        {error && (
          <p role="alert" className="mt-3 text-base leading-6 text-shop-error">
            {error}
          </p>
        )}
        <button type="submit" disabled={!rate} className={`${BTN.buy} mt-4 h-[54px] w-full text-[17px]`}>
          Pay now{rate ? `, ${usd(order.subtotalUsd + rate.priceUsd)}` : ""}
        </button>
        <p className="mt-2.5 text-center text-sm leading-5 text-shop-soft">Apple Pay, Google Pay or card, on Stripe.</p>
      </form>
    </Dialog>
  );
}

"use client";

import { money, nudge, percentFor, unitAfterDiscount } from "@/lib/shop/pricing";
import { cents, setExtraCents, type SetChoice } from "@/lib/shop/sets";
import { MAX_QTY } from "@/lib/shop/cart-math";

const SIZES = [
  { n: 1, label: "solo" },
  { n: 2, label: "a pair" },
  { n: 5, label: "a lab" },
  { n: 11, label: "a class" },
];

/** "How many?": a stepper, four quick choices, and what a few more boards would change. */
export function HowMany({ choice, onChange, name }: { choice: SetChoice; onChange: (qty: number) => void; name: string }) {
  const board = cents(choice.board);
  const extra = setExtraCents(choice);
  const step = "h-full w-12 shrink-0 text-[22px] leading-none disabled:opacity-35";
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-4">
        <strong className="text-lg leading-[26px] font-semibold">How many?</strong>
        <div role="group" aria-label={`Quantity of ${name}`} className="flex h-[46px] w-36 items-center rounded-lg border border-shop-field bg-white">
          <button type="button" aria-label="One less" disabled={choice.qty <= 1} onClick={() => onChange(choice.qty - 1)} className={step}>
            &minus;
          </button>
          <strong aria-live="polite" className="flex-1 text-center text-[17px] font-semibold tabular-nums">
            {choice.qty}
          </strong>
          <button type="button" aria-label="One more" disabled={choice.qty >= MAX_QTY} onClick={() => onChange(choice.qty + 1)} className={step}>
            +
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {SIZES.map(({ n, label }) => {
          const on = n === choice.qty;
          const each = unitAfterDiscount({ unitCents: board, isBoard: true }, n);
          return (
            <button
              key={n}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(n)}
              className={`flex min-h-[76px] min-w-0 flex-col justify-start rounded-xl border bg-white px-3.5 py-2.5 text-left md:min-h-[84px] md:p-3 ${
                on ? "border-shop-ink shadow-[inset_0_0_0_1px_var(--color-shop-ink)]" : "border-shop-line-strong"
              }`}
            >
              <span className="flex items-baseline gap-2">
                <strong className="text-2xl leading-7 font-semibold">{n}</strong>
                <span className="text-[15px] leading-5">{label}</span>
              </span>
              <span className="text-sm leading-5 text-shop-soft">
                {money(each + extra)}
                {n > 1 && " each"}
              </span>
              {percentFor(n) > 0 && (
                <strong className="mt-1 self-start rounded-[5px] bg-shop-signal px-1.5 text-sm leading-5 font-semibold whitespace-nowrap">
                  Save {money(n * (board - each))}
                </strong>
              )}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-2.5 text-[15px] leading-[22px] font-medium">
        {nudge(choice.qty, board, extra)}
      </p>
    </div>
  );
}

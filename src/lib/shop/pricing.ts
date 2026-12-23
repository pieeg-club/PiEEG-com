/**
 * Volume discount of the store. All amounts are US cents.
 * Boards of any type count together; caps, cases and the EMG kit stay at full price.
 *
 * The browser only uses this to show prices. The backend must apply the same rules
 * when it creates the Stripe session. Tests: tests/shop/pricing.test.mjs
 */

export type Line = { id: string; unitCents: number; qty: number; isBoard: boolean };

export const TIERS = [
  { from: 61, percent: 15 }, // more than 60
  { from: 36, percent: 10 }, // more than 35
  { from: 11, percent: 5 }, // more than 10
];

export const percentFor = (boards: number): number =>
  TIERS.find((t) => boards >= t.from)?.percent ?? 0;

export const nextTier = (boards: number): { from: number; percent: number } | null =>
  [...TIERS].reverse().find((t) => boards < t.from) ?? null;

/** Discounted price of one unit, in whole cents. This is Stripe's unit_amount. */
export const unitAfterDiscount = (line: Pick<Line, "unitCents" | "isBoard">, boards: number): number =>
  line.isBoard ? Math.round((line.unitCents * (100 - percentFor(boards))) / 100) : line.unitCents;

export function priceCart(lines: Line[]) {
  const boards = lines.reduce((n, l) => n + (l.isBoard ? l.qty : 0), 0);
  const fullCents = lines.reduce((n, l) => n + l.qty * l.unitCents, 0);
  const totalCents = lines.reduce((n, l) => n + l.qty * unitAfterDiscount(l, boards), 0);
  return { boards, percent: percentFor(boards), fullCents, savedCents: fullCents - totalCents, totalCents };
}

/** "$1,060" or "$15.50": cents only when there are some. */
export function money(cents: number): string {
  return (
    "$" +
    (cents / 100).toLocaleString("en-US", {
      minimumFractionDigits: cents % 100 ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

/** Price of `n` identical sets: a board plus undiscounted extras (cap, case). */
export const setTotalCents = (n: number, boardCents: number, extraCents: number): number =>
  n * (unitAfterDiscount({ unitCents: boardCents, isBoard: true }, n) + extraCents);

/** One line under the quantity: what was saved, and what a few more boards would change. */
export function nudge(n: number, boardCents: number, extraCents: number): string {
  const saved = n * (boardCents - unitAfterDiscount({ unitCents: boardCents, isBoard: true }, n));
  const won = saved ? `You save ${money(saved)}. ` : "";
  const next = nextTier(n);
  if (!next) return won.trim();
  const nextTotal = setTotalCents(next.from, boardCents, extraCents);
  if (nextTotal < setTotalCents(n, boardCents, extraCents)) {
    return `${won}${next.from} cost less than ${n}: ${money(nextTotal)}.`;
  }
  const each = money(unitAfterDiscount({ unitCents: boardCents, isBoard: true }, next.from));
  return n < 3
    ? `${won}With ${next.from} or more, every board drops to ${each}.`
    : `${won}${next.from - n} more and every board drops to ${each}.`;
}

/** Bottom bar: boards left before the next discount, and how full the bar is. */
export function progress(boards: number): { text: string; percent: number } {
  if (boards === 0) return { text: "Boards are 5% off from 11", percent: 0 };
  const next = nextTier(boards);
  if (!next) return { text: "All boards are 15% off", percent: 100 };
  const left = next.from - boards;
  return {
    text: `${left} more ${left === 1 ? "board" : "boards"} for ${next.percent}% off them all`,
    percent: (boards / next.from) * 100,
  };
}

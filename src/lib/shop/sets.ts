/** A board with the cap and the case that fit it. */
import { setTotalCents } from "./pricing.ts";
import { getShopProduct } from "./products.ts";
import type { FlagshipSlug } from "./routes.ts";

export type CartItem = { slug: string; qty: number };

export const SETS: Record<
  FlagshipSlug,
  { cap: string; case: string; capShort: string; capText: string; caseText: string; need: string }
> = {
  "ironbci-32": {
    cap: "32ch-wet-cap",
    case: "ironbci-32-enclosure",
    capShort: "32-channel wet cap",
    capText: "Picks up the brain. 32 electrodes and two ear clips.",
    caseText: "Protects the board on a busy bench.",
    need: "Conductive gel, a laptop on its battery, a 5 V power bank and two micro-USB cables.",
  },
  "pieeg-16": {
    cap: "16ch-cap",
    case: "pieeg-pi5-enclosure",
    capShort: "16-channel cap",
    capText: "Picks up the brain. 16 electrodes and two ear clips.",
    caseText: "Protects the board and the Pi.",
    need: "Conductive gel, a Raspberry Pi 4 or 5 with its SD card and a 5 V power bank (3 A).",
  },
};

export type SetChoice = { board: FlagshipSlug; withCap: boolean; withCase: boolean; qty: number };

export const cents = (slug: string): number => Math.round((getShopProduct(slug).priceUsd ?? 0) * 100);

export function setItems({ board, withCap, withCase, qty }: SetChoice): CartItem[] {
  const { cap, case: kase } = SETS[board];
  return [board, ...(withCap ? [cap] : []), ...(withCase ? [kase] : [])].map((slug) => ({ slug, qty }));
}

/** Undiscounted extras of one set, in cents. */
export function setExtraCents({ board, withCap, withCase }: SetChoice): number {
  return (withCap ? cents(SETS[board].cap) : 0) + (withCase ? cents(SETS[board].case) : 0);
}

export function setTotal(choice: SetChoice): number {
  return setTotalCents(choice.qty, cents(choice.board), setExtraCents(choice));
}

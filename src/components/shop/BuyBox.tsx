"use client";

import Link from "next/link";
import { useEffect } from "react";
import { trackShop } from "@/lib/analytics";
import { pieegXrKickstarterUrl } from "@/lib/kickstarter";
import { money } from "@/lib/shop/pricing";
import { getShopProduct, KICKSTARTER_ENDS, priceText, type ShopProduct } from "@/lib/shop/products";
import { withBoardHref } from "@/lib/shop/routes";
import { cents } from "@/lib/shop/sets";
import { StickyBar } from "./BottomBar";
import { NotifyForm } from "./NotifyForm";
import { useShop } from "./ShopShell";
import { BTN, ChevronIcon, ExternalIcon, Pic } from "./ui";

/** How the product can be bought today. The page and the bar at the bottom of a phone both follow it. */
function useWayToBuy(product: ShopProduct) {
  const { isOut } = useShop();
  const { slug, sale } = product;
  const board = sale === "stripe-addon" ? getShopProduct(product.soldWith!) : null;
  if (sale === "very-soon") return { way: "soon" } as const;
  if (sale === "kickstarter") return { way: "kickstarter" } as const;
  if (isOut(slug)) return { way: "out" } as const;
  // Without the board it fits there is nothing to pay here, but Elecrow still sells it
  if (board && !isOut(board.slug)) return { way: "with-board", board } as const;
  return { way: "elecrow" } as const;
}

const priceLabel = (product: ShopProduct) => priceText(product) ?? (product.sale === "kickstarter" ? "On Kickstarter" : "Very soon");

const BIG = "min-h-[58px] w-full rounded-[10px] px-[18px] py-2.5 text-lg leading-6";
const NOTE = "mt-2.5 text-[15px] leading-[22px] text-shop-soft";

function Outside({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={className}>
      {children}
      <ExternalIcon />
      <span className="sr-only">Opens a new tab</span>
    </a>
  );
}

export function BuyBox({ slug }: { slug: string }) {
  const product = getShopProduct(slug);
  const buy = useWayToBuy(product);
  const { name, elecrow, aliexpress, showInstead, kickstarterReward } = product;
  const instead = showInstead && getShopProduct(showInstead.slug);

  useEffect(() => {
    trackShop("view_item", [{ slug, qty: 1 }]);
  }, [slug]);

  return (
    <>
      <p className="mb-4 text-[26px] leading-9 font-semibold lg:text-[30px]">{priceLabel(product)}</p>

      {buy.way === "elecrow" && (
        <>
          <Outside href={elecrow!} className={`${BTN.ink} ${BIG}`}>
            Buy on Elecrow
          </Outside>
          <p className={NOTE}>
            Elecrow makes our boards and ships them worldwide with tracking.
            {aliexpress && (
              <>
                {" "}
                Also on{" "}
                <a href={aliexpress} target="_blank" rel="noopener" className="-my-3 inline-block py-3 underline underline-offset-2">
                  AliExpress
                </a>
                .
              </>
            )}
          </p>
        </>
      )}

      {buy.way === "with-board" && (
        <>
          <Link href={withBoardHref(product)} className={`${BTN.buy} ${BIG}`}>
            Buy it with {buy.board.name}, {money(cents(buy.board.slug) + cents(slug))}
          </Link>
          {elecrow && (
            <Outside href={elecrow} className={`${BTN.white} ${BIG} mt-2.5`}>
              Buy it alone on Elecrow, {money(cents(slug))}
            </Outside>
          )}
          <p className={NOTE}>With {buy.board.name}, everything ships in one parcel. Pay with card, Apple Pay or Google Pay.</p>
        </>
      )}

      {buy.way === "kickstarter" && (
        <>
          <Outside href={pieegXrKickstarterUrl("store_product")} className={`${BTN.ink} ${BIG}`}>
            Back it on Kickstarter
          </Outside>
          <p className={NOTE}>
            Live now. The campaign ends on {KICKSTARTER_ENDS}.{kickstarterReward && ` Choose the ${kickstarterReward} reward.`}
          </p>
        </>
      )}

      {buy.way !== "with-board" && (
        // #subscribe is what older links to these pages use
        <div id="subscribe" className={buy.way === "soon" || buy.way === "out" ? "" : "mt-[22px]"}>
          <div id="notify" className="scroll-mt-5">
            <NotifyForm
              product={name}
              label={buy.way === "soon" ? "Be the first to know" : buy.way === "out" ? "Out of stock. Email me when it is back." : "Prefer to buy it here? Very soon."}
            />
          </div>
        </div>
      )}

      {buy.way === "soon" && instead && (
        <Link href={`/store/${instead.slug}`} className="mt-4 flex items-center gap-4 rounded-xl border border-shop-line-strong px-4 py-3.5 hover:bg-shop-surface">
          <span className="flex h-16 w-[84px] shrink-0 items-center justify-center">
            <Pic file={instead.image} sizes="84px" className="h-auto max-h-16 w-auto max-w-[84px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm leading-5 text-shop-soft">{showInstead.label}</span>
            <strong className="block text-[17px] leading-6 font-semibold">
              {instead.name}
              {priceText(instead) && `, ${priceText(instead)}`}
            </strong>
          </span>
          <ChevronIcon />
        </Link>
      )}
    </>
  );
}

/** Phones only: the price and the main button stay in reach. */
export function BuyBar({ slug }: { slug: string }) {
  const product = getShopProduct(slug);
  const buy = useWayToBuy(product);
  const label = priceLabel(product);
  const button = "min-h-[50px] shrink-0 rounded-[10px] px-[18px] text-base";
  return (
    <StickyBar className="lg:hidden">
      <div className="flex items-center justify-between gap-3.5 px-4 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]">
        <div className="min-w-0">
          <strong className={`block leading-[25px] font-semibold ${label.length > 9 ? "text-[17px]" : "text-xl"}`}>{label}</strong>
          <span className="block text-[13px] leading-[18px] text-shop-soft">{product.name}</span>
        </div>
        {buy.way === "elecrow" && (
          <Outside href={product.elecrow!} className={`${BTN.ink} ${button}`}>
            Buy on Elecrow
          </Outside>
        )}
        {buy.way === "kickstarter" && (
          <Outside href={pieegXrKickstarterUrl("store_product_bar")} className={`${BTN.ink} ${button}`}>
            Back it
          </Outside>
        )}
        {buy.way === "with-board" && (
          <Link href={withBoardHref(product)} className={`${BTN.buy} ${button}`}>
            Buy with {buy.board.name}
          </Link>
        )}
        {(buy.way === "soon" || buy.way === "out") && (
          <button
            type="button"
            className={`${BTN.ink} ${button}`}
            onClick={() => {
              const field = document.querySelector<HTMLInputElement>("#notify input[type=email]");
              const target = field ?? document.getElementById("notify");
              const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              target?.scrollIntoView({ block: "center", behavior: still ? "instant" : "smooth" });
              field?.focus({ preventScroll: true });
            }}
          >
            Email me
          </button>
        )}
      </div>
    </StickyBar>
  );
}

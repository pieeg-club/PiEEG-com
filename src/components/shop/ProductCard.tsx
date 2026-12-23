"use client";

import Link from "next/link";
import { pieegXrKickstarterUrl } from "@/lib/kickstarter";
import { setCartQty, useCart } from "@/lib/shop/cart";
import { getShopProduct, KICKSTARTER_ENDS, priceText, type ShopProduct } from "@/lib/shop/products";
import { withBoardHref } from "@/lib/shop/routes";
import { EmailField } from "./EmailField";
import { useShop } from "./ShopShell";
import { BTN, ExternalIcon, Pic, Stepper } from "./ui";

const SMALL_LINK = "flex min-h-11 items-center justify-center text-center text-sm leading-[18px] underline underline-offset-2";

function Actions({ product, title, compact }: { product: ShopProduct; title: string; compact?: boolean }) {
  const { isOut, pay } = useShop();
  const cart = useCart();
  const { slug, name, sale } = product;
  const qty = cart[slug] ?? 0;
  const button = "h-[46px] w-full";

  if (sale === "very-soon") {
    return <EmailField product={name} label="Very soon" soft className="mb-11" />;
  }
  if (sale === "kickstarter") {
    return (
      <>
        <a
          href={pieegXrKickstarterUrl("store_card")}
          target="_blank"
          rel="noopener"
          aria-label={`Back ${name} on Kickstarter, opens a new tab`}
          className={`${BTN.white} ${button} text-[15px]`}
        >
          <span>
            <span className={compact ? "max-md:hidden" : ""}>Back on </span>Kickstarter
          </span>
          <ExternalIcon />
        </a>
        <span className="flex min-h-11 items-center justify-center text-sm text-shop-soft">Ends {KICKSTARTER_ENDS}</span>
      </>
    );
  }
  if (isOut(slug) && qty === 0) {
    return (
      <>
        <EmailField product={name} label="Email me when it is back" soft />
        <span className="flex min-h-11 items-center justify-center text-sm text-shop-soft">Out of stock</span>
      </>
    );
  }
  if (sale === "elecrow") {
    return (
      <>
        <a
          href={product.elecrow!}
          target="_blank"
          rel="noopener"
          aria-label={`Buy ${name} on Elecrow, opens a new tab`}
          className={`${BTN.white} ${button} text-[15px]`}
        >
          Buy on Elecrow
          <ExternalIcon />
        </a>
        {product.aliexpress ? (
          <a href={product.aliexpress} target="_blank" rel="noopener" className={SMALL_LINK}>
            Also on AliExpress
          </a>
        ) : (
          <EmailField product={name} label="Very soon here" />
        )}
      </>
    );
  }

  const stepper = <Stepper value={qty} name={title} onChange={(next) => setCartQty(slug, next)} max={isOut(slug) ? qty : 500} />;

  if (sale === "stripe-addon") {
    const board = getShopProduct(product.soldWith!);
    const alone = product.elecrow && (
      <a href={product.elecrow} target="_blank" rel="noopener" className={SMALL_LINK}>
        {product.group === "caps" ? "Cap only, on Elecrow" : "Case only, on Elecrow"}
        <span className="sr-only">, opens a new tab</span>
      </a>
    );
    if (qty > 0) return <>{stepper}{alone}</>;
    // The board is out of stock, so the only way to get this one today is alone
    if (!cart[board.slug] && isOut(board.slug) && product.elecrow) {
      return (
        <>
          <a href={product.elecrow} target="_blank" rel="noopener" aria-label={`Buy ${name} on Elecrow, opens a new tab`} className={`${BTN.white} ${button} text-[15px]`}>
            Buy on Elecrow
            <ExternalIcon />
          </a>
          <span className="flex min-h-11 items-center justify-center text-center text-sm text-shop-soft">{board.name} is out of stock</span>
        </>
      );
    }
    if (!cart[board.slug]) {
      return (
        <>
          <Link href={withBoardHref(product)} className={`${BTN.white} ${button} text-[15px]`}>
            With {board.name}
          </Link>
          {alone}
        </>
      );
    }
    return (
      <>
        <button type="button" aria-label={`Add ${name} to cart`} onClick={() => setCartQty(slug, 1)} className={`${BTN.white} ${button} text-base`}>
          Add
        </button>
        {alone}
      </>
    );
  }

  if (qty > 0) {
    return (
      <>
        {stepper}
        <span className="flex min-h-11 items-center justify-center text-sm text-shop-soft">In your cart</span>
      </>
    );
  }
  return (
    <>
      <button type="button" aria-label={`Add ${name} to cart`} onClick={() => setCartQty(slug, 1)} className={`${BTN.buy} ${button} text-base`}>
        Add
      </button>
      <button
        type="button"
        aria-label={`Buy ${name} now`}
        onClick={() => pay([{ slug, qty: 1 }])}
        className={`flex min-h-11 w-full items-center justify-center text-[15px] font-semibold underline-offset-2 hover:underline ${compact ? "underline" : ""}`}
      >
        Buy now
      </button>
    </>
  );
}

/** One product, with the way to buy it. `compact` is the size of the two columns on a phone. */
export function ProductCard({ slug, compact }: { slug: string; compact?: boolean }) {
  const product = getShopProduct(slug);
  const title = product.card.title ?? product.name;
  const price = priceText(product);
  const size = compact
    ? { card: "px-3 pt-3 pb-1 md:px-[18px] md:pt-3.5", box: "h-[120px] md:h-[200px]", pic: "max-h-[108px] md:max-h-[170px]", row: "flex-wrap md:flex-nowrap text-base leading-[22px] md:text-lg md:leading-6" }
    : { card: "w-[196px] shrink-0 snap-start px-[18px] pt-3.5 pb-1 md:w-auto", box: "h-[150px] md:h-[200px]", pic: "max-h-[130px] md:max-h-[170px]", row: "text-lg leading-6" };
  return (
    <article className={`flex min-w-0 flex-col rounded-xl bg-shop-surface ${size.card}`}>
      <Link href={`/store/${slug}`} className="flex flex-col">
        <span className={`flex items-center justify-center ${size.box}`}>
          <Pic file={product.image} alt={product.name} sizes="230px" className={`h-auto w-auto max-w-[74%] ${size.pic}`} />
        </span>
        <span className="text-sm leading-5 text-shop-soft">{product.card.line}</span>
        <span className={`flex justify-between gap-x-2 ${size.row}`}>
          <strong className="text-[17px] font-semibold md:text-lg">{title}</strong>
          {price && <span className="whitespace-nowrap">{price}</span>}
        </span>
      </Link>
      <div className="mt-auto pt-3.5">
        <Actions product={product} title={title} compact={compact} />
      </div>
    </article>
  );
}

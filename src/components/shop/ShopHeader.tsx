"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useCart } from "@/lib/shop/cart";
import { CATEGORIES } from "@/lib/shop/categories";
import { MobileMenu } from "./MobileMenu";
import { CartIcon, CloseIcon, MenuIcon, Pic, SearchIcon } from "./ui";

const ICON = "relative flex size-11 items-center justify-center text-shop-ink";
const LINK = "py-2.5 underline-offset-4 hover:underline aria-[current]:underline";

/** `category` marks the page you are on. */
export function ShopHeader({ category }: { category?: string }) {
  const cart = useCart();
  const count = Object.values(cart).reduce((n, qty) => n + qty, 0);
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);

  return (
    <header className={`shop z-20 bg-white text-shop-ink ${menu ? "sticky top-0" : "relative"}`}>
      <div className="mx-auto flex max-w-[1376px] items-center justify-between gap-x-8 py-1.5 pr-2 pl-4 lg:px-8 lg:py-2.5">
        <Link href="/store" aria-label="PiEEG Store, home" className="flex items-end gap-2 py-[3px] lg:gap-2.5">
          <Pic file="logo-pieeg.png" sizes="118px" eager className="h-[38px] w-auto lg:h-[46px]" />
          <span className="mb-px text-[21px] leading-none font-semibold tracking-[-0.02em] lg:mb-0.5 lg:text-[25px]">Store</span>
        </Link>

        <nav aria-label="Store" className="hidden gap-x-[34px] text-base lg:flex">
          {CATEGORIES.map(({ slug, label }) => (
            <Link key={slug} href={`/store/${slug}`} aria-current={slug === category ? "page" : undefined} className={LINK}>
              {label}
            </Link>
          ))}
          <Link href="/support" className={LINK}>
            Support
          </Link>
        </nav>

        <div className="flex">
          <Link href="/store/all" aria-label="Search all products" className={ICON}>
            <SearchIcon />
          </Link>
          <Link href="/store/cart" aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart, empty"} className={ICON}>
            <CartIcon />
            {count > 0 && (
              <span aria-hidden="true" className="absolute top-0.5 right-0 h-5 min-w-5 rounded-full bg-shop-buy px-[5px] text-center text-xs leading-5 font-semibold text-white">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label={menu ? "Close menu" : "Menu"}
            aria-expanded={menu}
            aria-controls="shop-menu"
            onClick={() => (menu ? window.history.back() : setMenu(true))}
            className={`${ICON} lg:hidden`}
          >
            {menu ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
      {menu && <MobileMenu onClose={closeMenu} />}
    </header>
  );
}

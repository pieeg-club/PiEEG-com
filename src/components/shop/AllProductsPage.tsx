"use client";

import { useState } from "react";
import { ALL_GROUPS } from "@/lib/shop/categories";
import { getShopProduct } from "@/lib/shop/products";
import { matches } from "@/lib/shop/search";
import { CartBar } from "./BottomBar";
import { KeepLooking, ProductGrid } from "./CategoryPage";
import { ShopShell } from "./ShopShell";
import { BTN, WRAP } from "./ui";

/** Every product, with a search that filters as you type. */
export function AllProductsPage({ outOfStock }: { outOfStock: string[] }) {
  const [text, setText] = useState("");
  const groups = ALL_GROUPS.map(({ title, products }) => ({
    title,
    products: products.filter((slug) => matches(getShopProduct(slug), text)),
  })).filter((group) => group.products.length > 0);
  const count = groups.reduce((n, group) => n + group.products.length, 0);

  return (
    <ShopShell outOfStock={outOfStock} category="all">
      <main className="shop flex-1 bg-white text-base leading-6 text-shop-ink">
        <div className={`${WRAP} pt-6 md:pt-11`}>
          <h1 className="text-[34px] leading-[38px] font-semibold tracking-[-0.03em] md:text-[52px] md:leading-[56px]">All products</h1>
          <search>
            <input
              type="search"
              value={text}
              onChange={(event) => setText(event.target.value)}
              aria-label="Search all products"
              placeholder="Try muscle, Arduino or cap"
              className="mt-4 h-14 w-full max-w-[640px] rounded-[10px] border-[1.5px] border-shop-field bg-white px-[18px] text-lg placeholder:text-shop-soft md:mt-5"
            />
          </search>
          <p role="status" className="sr-only">
            {text.trim() && `${count} ${count === 1 ? "product" : "products"}`}
          </p>
          {groups.map(({ title, products }) => (
            <section key={title} aria-label={title} className="pt-[34px] md:pt-[52px]">
              <h2 className="mb-4 text-2xl leading-[30px] font-semibold tracking-[-0.02em] md:mb-5 md:text-3xl md:leading-9">{title}</h2>
              <ProductGrid slugs={products} />
            </section>
          ))}
          {count === 0 && (
            <div className="pt-10 md:pt-12">
              <p className="mb-3.5 text-xl leading-7 font-semibold">Nothing matches that.</p>
              <button type="button" onClick={() => setText("")} className={`${BTN.white} min-h-12 px-[22px] text-base`}>
                Show everything
              </button>
            </div>
          )}
        </div>
        <KeepLooking />
      </main>
      <CartBar />
    </ShopShell>
  );
}

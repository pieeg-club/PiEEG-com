// Run: npm run test:shop
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { money, nextTier, nudge, percentFor, priceCart, progress } from "../../src/lib/shop/pricing.ts";
import { cartOffer, cleanCart, missingItems, priceItems } from "../../src/lib/shop/cart-math.ts";
import { ALL_GROUPS, CATEGORIES } from "../../src/lib/shop/categories.ts";
import { BUYABLE_SLUGS, getShopProduct, PRODUCTS } from "../../src/lib/shop/products.ts";
import { matches } from "../../src/lib/shop/search.ts";
import { setItems, setTotal } from "../../src/lib/shop/sets.ts";

const iron = (qty) => ({ id: "ironbci-32", unitCents: 49900, qty, isBoard: true });
const pi = (qty) => ({ id: "pieeg-16", unitCents: 59000, qty, isBoard: true });
const cap = (qty) => ({ id: "32ch-wet-cap", unitCents: 58000, qty, isBoard: false });

test("tier edges", () => {
  assert.deepEqual([1, 10, 11, 35, 36, 60, 61, 500].map(percentFor), [0, 0, 5, 5, 10, 10, 15, 15]);
  assert.equal(nextTier(10)?.from, 11);
  assert.equal(nextTier(11)?.from, 36);
  assert.equal(nextTier(61), null);
});
test("one set costs $1,079", () => assert.equal(priceCart([iron(1), cap(1)]).totalCents, 107900));
test("11 sets: boards 5% off, caps full price", () => {
  const p = priceCart([iron(11), cap(11)]);
  assert.equal(p.savedCents, 27445);
  assert.equal(p.totalCents, 1159455);
});
test("different boards count together", () => assert.equal(priceCart([iron(6), pi(5)]).percent, 5));
test("caps never unlock a discount", () => assert.equal(priceCart([iron(1), cap(40)]).percent, 0));
test("36 boards cost less than 35", () => {
  assert.equal(priceCart([iron(35)]).totalCents, 1659175);
  assert.equal(priceCart([iron(36)]).totalCents, 1616760);
  assert.equal(nudge(35, 49900, 0), "You save $873.25. 36 cost less than 35: $16,167.60.");
});
test("the page and the cart agree on a set", () => {
  for (const board of ["ironbci-32", "pieeg-16"])
    for (const withCap of [true, false])
      for (const withCase of [true, false])
        for (const qty of [1, 2, 10, 11, 35, 36, 60, 61]) {
          const choice = { board, withCap, withCase, qty };
          assert.equal(setTotal(choice), priceItems(setItems(choice)).totalCents);
        }
});
test("36 mixed boards are 10% off", () => {
  const p = priceItems([{ slug: "ironbci-32", qty: 20 }, { slug: "pieeg-16", qty: 16 }]);
  assert.equal(p.percent, 10);
  assert.equal(p.totalCents, 20 * 44910 + 16 * 53100);
});
test("offers: caps first, then cases, then nothing", () => {
  assert.equal(cartOffer({ "ironbci-32": 1 }).action, "Add $580");
  assert.equal(cartOffer({ "ironbci-32": 11, "32ch-wet-cap": 3 }).action, "Add 8, $4,640");
  assert.equal(cartOffer({ "ironbci-32": 1, "32ch-wet-cap": 1 }).action, "Add the case, $40");
  assert.equal(cartOffer({ "pieeg-16": 2, "16ch-cap": 2 }).action, "Add 2 cases, $70");
  assert.equal(cartOffer({ "ironbci-32": 1, "32ch-wet-cap": 1, "ironbci-32-enclosure": 1 }), null);
  assert.equal(missingItems({ "ironbci-32": 1, "pieeg-16": 1 }).length, 4);
});
test("a damaged saved cart is cleaned", () => {
  assert.deepEqual(cleanCart(null), {});
  assert.deepEqual(cleanCart({ "ironbci-32": "3", pieeg: 2, x: 1, "16ch-cap": -4, "32ch-wet-cap": 1e9 }), {
    "ironbci-32": 3,
    "32ch-wet-cap": 500,
  });
});
test("progress text", () => {
  assert.equal(progress(0).text, "Boards are 5% off from 11");
  assert.equal(progress(10).text, "1 more board for 5% off them all");
  assert.equal(progress(12).text, "24 more boards for 10% off them all");
  assert.equal(progress(61).text, "All boards are 15% off");
});
test("money", () => assert.deepEqual([106000, 45650].map(money), ["$1,060", "$456.50"]));
test("26 products, and every list points to one", () => {
  assert.equal(PRODUCTS.length, 27);
  assert.equal(new Set(PRODUCTS.map((p) => p.slug)).size, 27);
  for (const slug of [...BUYABLE_SLUGS, ...CATEGORIES.flatMap((c) => c.products)]) getShopProduct(slug);
});
test("prices shown here equal the prices sent to checkout", () => {
  const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const elecrow = JSON.parse(read("src/data/elecrow-catalog.json")).products;
  const direct = [...read("src/lib/store-catalog.ts").matchAll(/^\s+directPrice: (\d+)/gm)].map((m) => Number(m[1]));
  assert.deepEqual(direct.sort(), [499, 590]);
  // IronBCI-32 has its own price here, whatever its Elecrow listing says
  for (const slug of BUYABLE_SLUGS.filter((s) => s !== "ironbci-32")) assert.equal(getShopProduct(slug).priceUsd, elecrow[slug].price, slug);
  assert.equal(getShopProduct("ironbci-32").priceUsd, 499);
});
test("every product is on the all-products page once, and has a page", () => {
  assert.deepEqual(ALL_GROUPS.flatMap((g) => g.products).sort(), PRODUCTS.map((p) => p.slug).sort());
  const pages = JSON.parse(readFileSync(new URL("../../src/lib/shop/product-pages.json", import.meta.url), "utf8"));
  assert.deepEqual([...Object.keys(pages), "ironbci-32", "pieeg-16"].sort(), PRODUCTS.map((p) => p.slug).sort());
  for (const page of Object.values(pages)) page.setup.forEach(getShopProduct);
  for (const { showInstead } of PRODUCTS) if (showInstead) getShopProduct(showInstead.slug);
});
test("every product that is sold somewhere has the link for it", () => {
  for (const p of PRODUCTS) {
    if (p.sale === "elecrow" || p.sale === "stripe-addon") assert.match(p.elecrow ?? "", /^https:\/\/www\.elecrow\.com\//, p.slug);
    if (p.sale === "stripe-addon") assert.equal(getShopProduct(p.soldWith).sale, "stripe", p.slug);
  }
});
test("search", () => {
  const find = (text) => PRODUCTS.filter((p) => matches(p, text)).map((p) => p.slug).sort();
  assert.deepEqual(find("Arduino"), ["ardeeg", "easyexg", "neuroscience-kit", "octobio-kit"]);
  assert.ok(find("muscle").includes("emg-kit"));
  assert.equal(find("cap").filter((s) => s.endsWith("cap")).length, 4);
  assert.deepEqual(find("ironbci32").slice(0, 1), ["ironbci-32"]);
  assert.equal(find("  ").length, 27);
  assert.deepEqual(find("toaster"), []);
});

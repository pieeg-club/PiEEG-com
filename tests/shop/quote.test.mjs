import assert from "node:assert/strict";
import { test } from "node:test";
import { capOffer, quoteItems, quotePayload, readItems, wrongFields } from "../../src/lib/shop/quote.ts";
import { PRODUCTS } from "../../src/lib/shop/products.ts";

const fields = { email: "a@uni.edu", name: "A", org: "Uni", country: "Morocco", phone: "", note: "" };

test("reads the items of a link and ignores what is wrong", () => {
  assert.deepEqual(readItems("ironbci-32:11,32ch-wet-cap:11"), { "ironbci-32": 11, "32ch-wet-cap": 11 });
  assert.deepEqual(readItems("nothing:3,__proto__:2,ironbci-32:-1,pieeg-16:abc,pieeg:2.7,16ch-cap"), { pieeg: 2, "16ch-cap": 1 });
  assert.deepEqual(readItems("ironbci-32:99999"), { "ironbci-32": 500 });
  assert.deepEqual(readItems(null), {});
});

test("all products reach the backend, with their quantity", () => {
  const all = Object.fromEntries(PRODUCTS.map((p, i) => [p.slug, i + 1]));
  const { items } = quotePayload(all, fields, null);
  assert.equal(items.length, 27);
  for (const p of PRODUCTS) assert.equal(items.find((i) => i.productId === p.slug).quantity, all[p.slug]);
  assert.equal(quoteItems({}).length, 0);
});

test("items without a price, and the discount shown, are written in the notes", () => {
  const open = PRODUCTS.find((p) => p.priceUsd === null);
  const payload = quotePayload({ [open.slug]: 1, "ironbci-32": 11 }, { ...fields, note: "By May" }, "invoice_po");
  assert.match(payload.notes, /^By May\n/);
  assert.match(payload.notes, new RegExp(open.name));
  assert.match(payload.notes, /5% off/);
  assert.equal(payload.paymentPreference, "invoice_po");
  assert.equal(quotePayload({ "ironbci-32": 1 }, fields, null).paymentPreference, "flexible");
});

test("offers the caps that are missing", () => {
  assert.deepEqual(capOffer({ "ironbci-32": 5, "32ch-wet-cap": 2 }), { slug: "32ch-wet-cap", qty: 3 });
  assert.deepEqual(capOffer({ pieeg: 2, ironbci: 1, "8ch-wet-cap": 1 }), { slug: "8ch-dry-cap", qty: 2 });
  assert.equal(capOffer({ pieeg: 1, "8ch-wet-cap": 1 }), null);
});

test("four fields are needed", () => {
  assert.deepEqual(wrongFields({ ...fields, email: "", name: " ", org: "", country: "" }), ["email", "name", "org", "country"]);
  assert.deepEqual(wrongFields({ ...fields, email: "a@uni" }), ["email"]);
  assert.deepEqual(wrongFields(fields), []);
});

"use client";

import { useSyncExternalStore } from "react";
import { trackShop } from "@/lib/analytics";
import { cleanCart, cleanQty, MAX_QTY, type Cart } from "./cart-math";
import type { CartItem } from "./sets";

/** The cart lives in the browser: it survives reloads, and open tabs share it. */
const KEY = "pieeg_cart_v1";
const EMPTY: Cart = Object.freeze({});

let cart: Cart = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load(): Cart {
  try {
    return cleanCart(JSON.parse(window.localStorage.getItem(KEY) ?? "null"));
  } catch {
    return cart; // storage blocked: keep the cart in memory
  }
}

function getSnapshot(): Cart {
  if (!loaded) {
    cart = load();
    loaded = true;
  }
  return cart;
}

function save(next: Record<string, number>) {
  cart = cleanCart(next);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    // storage blocked: this tab still works
  }
  listeners.forEach((notify) => notify());
}

function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== null) return;
  cart = load();
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function addToCart(items: CartItem[]) {
  const next = { ...getSnapshot() };
  for (const { slug, qty } of items) next[slug] = Math.min(MAX_QTY, (next[slug] ?? 0) + qty);
  save(next);
  trackShop("add_to_cart", items);
}

/** Plus and minus on a line. Going up counts as an add. */
export function setCartQty(slug: string, qty: number) {
  const before = getSnapshot()[slug] ?? 0;
  const after = cleanQty(qty);
  save({ ...getSnapshot(), [slug]: after });
  if (after > before) trackShop("add_to_cart", [{ slug, qty: after - before }]);
  if (after < before) trackShop("remove_from_cart", [{ slug, qty: before - after }]);
}

/**
 * After a payment, takes what was paid out of the cart. "Buy now" can pay less than the cart holds, so the rest stays.
 * Each order counts once, even when its receipt is opened again.
 */
export function removePaid(orderRef: string, items: CartItem[]) {
  const DONE = "pieeg_cart_paid";
  try {
    const done: unknown = JSON.parse(window.localStorage.getItem(DONE) ?? "[]");
    const refs = Array.isArray(done) ? done : [];
    if (refs.includes(orderRef)) return;
    window.localStorage.setItem(DONE, JSON.stringify([...refs.slice(-19), orderRef]));
  } catch {
    // storage blocked: the cart is only in memory anyway
  }
  const next = { ...getSnapshot() };
  for (const { slug, qty } of items) next[slug] = cleanQty((next[slug] ?? 0) - qty);
  save(next);
}

export function useCart(): Cart {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

const noop = () => () => {};
/** False on the server and during hydration, true after. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

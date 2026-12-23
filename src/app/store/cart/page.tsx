import type { Metadata } from "next";
import { CartPage } from "@/components/shop/CartPage";
import { getOutOfStock } from "@/lib/shop/stock";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Your cart — PiEEG Store",
  robots: { index: false, follow: true },
  alternates: { canonical: "https://pieeg.com/store/cart" },
};

export default async function Page() {
  return <CartPage outOfStock={await getOutOfStock()} />;
}

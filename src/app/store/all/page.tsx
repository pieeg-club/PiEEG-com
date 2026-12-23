import type { Metadata } from "next";
import { AllProductsPage } from "@/components/shop/AllProductsPage";
import { getOutOfStock } from "@/lib/shop/stock";

export const revalidate = 1800;

const title = "All Products: EEG, EMG and ECG Boards, Caps and Kits | PiEEG Store";
const description =
  "Every PiEEG product on one page: 8 to 128-channel boards for laptop, Raspberry Pi, Arduino, STM32 and Jetson, EEG caps, class kits, VR and printed cases.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://pieeg.com/store/all" },
  openGraph: { title, description, url: "https://pieeg.com/store/all", siteName: "PiEEG Store", images: ["/shop/scene-bench.jpg"], type: "website" },
};

export default async function AllProducts() {
  return <AllProductsPage outOfStock={await getOutOfStock()} />;
}

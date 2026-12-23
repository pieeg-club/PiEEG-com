import { Metadata } from "next";
import { HomePage } from "@/components/shop/HomePage";
import { getOutOfStock } from "@/lib/shop/stock";
import { buildStoreHubJsonLd } from "@/lib/store-catalog";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "PiEEG Store — Buy Open-Source EEG, EMG & BCI Hardware",
  description:
    "The official PiEEG Store. Shop 8, 16, and 32-channel 24-bit brain-computer interface boards for Raspberry Pi, ESP32, Arduino, STM32, Jetson Nano, VR headsets, and dry/wet EEG caps.",
  alternates: {
    canonical: "https://pieeg.com/store",
  },
  openGraph: {
    title: "PiEEG Store — The Best Way to Buy Open-Source BCI Hardware",
    description:
      "Shop official PiEEG 8 to 32-channel EEG/EMG/ECG boards, wireless headsets, and dry/wet EEG caps. Volume discounts from 11 boards, quotes for universities and labs.",
    url: "https://pieeg.com/store",
    siteName: "PiEEG Store",
    images: [
      {
        url: "/shop/scene-student.jpg",
        width: 1300,
        height: 1009,
        alt: "PiEEG Official Store",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PiEEG Store — Open-Source Brain-Computer Interface Hardware",
    description:
      "Research-grade 8 to 32-channel 24-bit EEG/EMG/ECG hardware for Raspberry Pi, ESP32, Arduino, STM32, and VR.",
    images: ["/shop/scene-student.jpg"],
  },
};

export default async function StorePage() {
  const outOfStock = await getOutOfStock();
  const jsonLd = buildStoreHubJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HomePage outOfStock={outOfStock} />
    </>
  );
}

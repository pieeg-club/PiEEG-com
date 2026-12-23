import type { ShopImage } from "./products.ts";
import pages from "./product-pages.json";

/** Texts of the product pages that are not a flagship (those are in flagships.ts). */
export type ProductPageData = {
  headline: string;
  bullets: string[];
  need: string[];
  setupTitle: string;
  setup: string[];
  whyTitle: string;
  why: { title: string; text: string }[];
  steps: string[];
  /** Quantity, item, detail. */
  box: [number, string, string][];
  specs: string[][];
  documents: { url: string; title: string; meta: string }[];
  zip: { url: string; label: string } | null;
  code: string | null;
  prints: string | null;
  faq: string[][];
  safety: { q: string; points: string[] };
  guide: string | null;
};

export const PRODUCT_PAGES = pages as unknown as Record<string, ProductPageData>;

export const productFaq = (slug: string): string[][] => {
  const { faq, safety } = PRODUCT_PAGES[slug];
  return [...faq, [safety.q, safety.points.join(" ")]];
};

export type Photo = { src: string; alt: string };

/** Printed cases have their own 3D viewer, and these photos. */
export const CASE_PHOTOS: Record<string, Photo[]> = {
  "ironbci-32-enclosure": [
    { src: "/products/ironbci-32-enclosure/assembly.gif", alt: "Animation: board in, lid on, turn over, four screws" },
    { src: "/products/ironbci-32-enclosure/photo-usb-side.jpg", alt: "The printed case, closed, with its brass screws and the micro-USB opening" },
    { src: "/products/ironbci-32-enclosure/photo-headers.jpg", alt: "The electrode headers reach out through the side windows" },
  ],
  "pieeg-pi5-enclosure": [
    { src: "/products/pieeg-pi5-enclosure/assembly-pieeg8.gif", alt: "Animation: assembly with PiEEG-8. Pi 5 in, shield on, lid on, four screws" },
    { src: "/products/pieeg-pi5-enclosure/assembly-pieeg16.gif", alt: "Animation: assembly with PiEEG-16. Pi 5 in, shield on, lid on, four screws" },
    { src: "/products/pieeg-pi5-enclosure/photo-closed-top.jpg", alt: "The printed case, closed, with the PiEEG-16 headers through the lid" },
    { src: "/products/pieeg-pi5-enclosure/photo-ports.jpg", alt: "The Ethernet and USB ports of the Raspberry Pi 5 stay open" },
    { src: "/products/pieeg-pi5-enclosure/photo-lid.jpg", alt: "The lid, the side vents and the power opening" },
    { src: "/products/pieeg-pi5-enclosure/photo-parts.jpg", alt: "The two printed parts: the vented box and the lid" },
  ],
  "octopus-16-enclosure": [
    { src: "/products/octopus-16-enclosure/assembly.gif", alt: "Animation: XIAO on, board in, lid on, box into base" },
    { src: "/products/octopus-16-enclosure/photo-assembled.jpg", alt: "The printed case, assembled, with the PiEEG logo on its lid" },
    { src: "/products/octopus-16-enclosure/photo-pogo-pins.jpg", alt: "The underside: 16 gold pins through the floor of the box" },
    { src: "/products/octopus-16-enclosure/photo-parts.jpg", alt: "The three printed parts: threaded box, base ring and lid" },
  ],
};

/** Background and shape of the first, big picture. The rest are cut-outs on yellow. */
export const HERO_PICTURES: Partial<Record<ShopImage, "ink" | "cover">> = {
  "board-pieeg-8.png": "ink",
  "pieeg-xr-16.jpg": "cover",
};

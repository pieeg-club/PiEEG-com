import type { ShopImage } from "./products.ts";

export type Category = {
  slug: string;
  /** In the header, the menu and "Keep looking". */
  label: string;
  title: string;
  text: string;
  intro: string;
  photo: ShopImage;
  position?: string;
  products: string[];
};

/** The pages /store/<slug>, in the order of the header. */
export const CATEGORIES: Category[] = [
  {
    slug: "lab",
    label: "Lab",
    title: "For the lab",
    text: "Brain, muscles, heart and eyes, on every bench.",
    intro: "IronBCI-32 reads 32 channels. Its cap and case fit straight on.",
    photo: "scene-lab.jpg",
    position: "50% 27%",
    products: ["ironbci-32", "32ch-wet-cap", "ironbci-32-enclosure", "emg-kit", "pieeg-24", "ironbci-128", "conductive-gel"],
  },
  {
    slug: "raspberry-pi",
    label: "Raspberry Pi",
    title: "For your Raspberry Pi",
    text: "Snap it on. Start recording.",
    intro: "PiEEG-16 for the whole head, PiEEG-8 to begin, PiEEG-24 for detail.",
    photo: "scene-desk.jpg",
    position: "35% 50%",
    products: ["pieeg-16", "pieeg", "pieeg-24", "jneeg", "16ch-cap", "8ch-dry-cap", "pieeg-pi5-enclosure"],
  },
  {
    slug: "wireless",
    label: "Wireless",
    title: "Wireless",
    text: "Nothing between you and your computer.",
    intro: "Octopus 16 has its electrodes built in. IronBCI is made to be worn.",
    photo: "scene-coin.jpg",
    position: "32% 50%",
    products: ["octopus-16", "ironbci", "ironbci-16", "pieeg-xr", "xr-16", "aura-emg", "octopus-headband", "16ch-cap", "octopus-16-enclosure"],
  },
  {
    slug: "learning",
    label: "Learning",
    title: "For learning and teaching",
    text: "A whole class on real signals, one kit per desk.",
    intro: "New to this? OctoBio Kit comes with 26 lessons.",
    photo: "scene-class.jpg",
    products: ["octobio-kit", "easyexg", "neuroscience-kit", "ardeeg", "microbci", "jneeg", "emg-kit"],
  },
  {
    slug: "caps",
    label: "Caps",
    title: "Caps and electrodes",
    text: "The part that touches the skin.",
    intro: "Each cap is made for certain boards. Check yours below.",
    photo: "scene-lab.jpg",
    position: "50% 27%",
    products: ["32ch-wet-cap", "16ch-cap", "8ch-dry-cap", "8ch-wet-cap", "emg-kit", "conductive-gel"],
  },
];

/** Groups of /store/all. */
export const ALL_GROUPS: { title: string; products: string[] }[] = [
  {
    title: "Boards",
    products: [
      "ironbci-32", "pieeg-16", "pieeg", "pieeg-24", "octopus-16", "ironbci",
      "ironbci-16", "microbci", "jneeg", "ardeeg", "easyexg", "ironbci-128",
    ],
  },
  { title: "Caps and electrodes", products: ["32ch-wet-cap", "16ch-cap", "8ch-dry-cap", "8ch-wet-cap", "emg-kit", "conductive-gel"] },
  { title: "Kits and VR", products: ["octobio-kit", "neuroscience-kit", "pieeg-xr", "xr-16", "aura-emg", "octopus-headband"] },
  { title: "Cases", products: ["ironbci-32-enclosure", "pieeg-pi5-enclosure", "octopus-16-enclosure"] },
];

export const getCategory = (slug: string): Category | undefined => CATEGORIES.find((c) => c.slug === slug);

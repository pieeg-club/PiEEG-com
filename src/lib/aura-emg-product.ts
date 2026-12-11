/**
 * Aura EMG store entry (/store/aura-emg). Inserted into STORE_PRODUCTS in store-catalog.ts
 * right after IronBCI-128 (see scripts/add-aura-emg.mjs).
 */
import type { StoreProduct } from "./store-catalog";

export const auraEmgProduct: StoreProduct = {
  slug: "aura-emg",
  name: "Aura EMG",
  shortName: "Aura EMG",
  eyebrow: "Upcoming · Wearable EMG for VR / XR",
  badge: "Coming Soon",
  tagline: "A wireless EMG and motion bracelet for VR, XR and PC. Subscribe to hear first.",
  headline: "Aura EMG — Coming Soon",
  summary:
    "Aura EMG is a wireless bracelet that reads muscle activity (EMG) from the forearm and tracks arm motion with a 6-axis IMU, then streams both over Bluetooth LE into VR headsets, phones and PCs. Inside the box is the open-source IronBCI board stack: an ADS1299 24-bit front end and an STM32WB55 Bluetooth MCU. Subscribe and we'll let you know the moment Aura EMG is ready to order.",
  category: "upcoming",
  channelFilter: "8ch",
  channels: "8 EMG channels",
  platform: "IronBCI inside · BLE 5",
  signals: ["EMG", "IMU", "EEG", "ECG"],
  gradient: "from-sky-500 to-indigo-600",
  accentText: "text-sky-500",
  heroImage: "/products/aura-emg/aura-emg.png",
  gallery: [
    {
      src: "/products/aura-emg/aura-emg.png",
      alt: "Aura EMG bracelet: white box with power button, braided cable and black wristband with electrodes",
      caption: "Aura EMG — box, braided cable and wristband (pre-production)",
    },
    {
      src: "/products/aura-emg/aura-emg-3d-thumb.png",
      alt: "Interactive 3D model of the IronBCI board stack inside the Aura EMG box",
      caption: "Interactive 3D model: the IronBCI stack inside the Aura box, built from the Gerber files",
      model3d: "/products/aura-emg/3d/aura-emg-3d-model.html",
    },
    {
      src: "/products/aura-emg/aura-emg-inside.png",
      alt: "IronBCI three-board stack that sits inside the Aura EMG box",
      caption: "Inside the box: the IronBCI stack — Bluetooth, ADC and power boards",
    },
    {
      src: "/products/aura-emg/aura-emg-stack-exploded.webp",
      alt: "Exploded view of the IronBCI Bluetooth, ADC and power boards",
      caption: "Three boards: STM32WB55 Bluetooth, ADS1299 ADC, LiPo power",
    },
  ],
  videoId: "KI8ROgohrF4",
  price: null,
  priceLabel: "Coming soon",
  currency: "USD",
  sku: null,
  availability: "ComingSoon",
  hardwarePath: "/store/aura-emg#subscribe",
  storePath: "/store/aura-emg",
  githubUrl: "https://github.com/pieeg-club/Aura",
  enclosureLinks: [],
  keySpecs: [
    { label: "Channels", value: "8 EMG", sublabel: "+ reference + bias" },
    { label: "Front end", value: "ADS1299", sublabel: "24-bit · 250 SPS" },
    { label: "Motion", value: "6-axis IMU", sublabel: "Accel + gyro" },
    { label: "Wireless", value: "BLE 5", sublabel: "STM32WB55" },
  ],
  highlights: [
    {
      title: "Muscle Input for VR",
      description:
        "Trigger gestures, grip and extra skills in VR with real muscle activity instead of buttons, or track effort in sports.",
    },
    {
      title: "EMG + Motion in One Packet",
      description:
        "8 EMG channels and the 6-axis IMU arrive together in one 109-byte Bluetooth packet, so muscle and movement stay in sync.",
    },
    {
      title: "IronBCI Inside",
      description:
        "The open-source IronBCI board stack — ADS1299 front end, STM32WB55 radio and LiPo power — sits inside the Aura box.",
    },
    {
      title: "Open Protocol & SDK",
      description:
        "Firmware, BLE protocol and Python SDK are open on GitHub. Works with BodyPress on Meta Quest and Android, and PiEEG Cloud.",
    },
  ],
  inTheBox: [
    { qty: "1×", item: "Aura EMG box with the IronBCI board stack", detail: "Final contents announced at launch" },
    { qty: "1×", item: "Wristband with 10 flat dry Ag/AgCl contacts", detail: "8 channels + reference + bias" },
  ],
  requirements: [
    "Specifications may change — Aura EMG is in development",
    "1-cell LiPo battery, 200 mAh recommended, 2.0 mm JST connector",
    "Meta Quest, Android phone or a computer with Bluetooth LE",
  ],
  recommendedWith: ["ironbci", "pieeg-xr", "emg-kit"],
  fullSpecs: [
    { label: "Channels", value: "8 differential EMG / EEG / ECG + reference + bias" },
    { label: "Front end", value: "Texas Instruments ADS1299, 24-bit, 250 SPS per channel" },
    { label: "Resolution", value: "VREF 4.5 V, gain 1: 1 LSB ≈ 0.536 µV" },
    { label: "Motion", value: "LSM6DS3TR-C 6-axis IMU (±2 g, 245 dps, 416 Hz); LIS3MDL magnetometer on some revisions" },
    { label: "MCU / wireless", value: "STM32WB55, Bluetooth LE 5 (advertises as “Aura VR”)" },
    { label: "Data packet", value: "109 bytes: IMU + 4 samples × 8 EMG channels" },
    { label: "Electrodes", value: "10 flat dry Ag/AgCl contacts on the wristband; wet gel electrodes also supported" },
    { label: "Battery", value: "1-cell LiPo, 200 mAh recommended, 2.0 mm JST; Micro-USB charging" },
    { label: "Software", value: "BodyPress (Meta Quest, Android), PiEEG Cloud, Python SDK, VRChat via OSC" },
    { label: "Price & availability", value: "Announced to subscribers first" },
  ],
  faqs: [
    {
      q: "When will Aura EMG be available?",
      a: "Aura EMG is in development. Subscribe on this page and we'll email you the moment it is ready to order.",
    },
    {
      q: "How much will Aura EMG cost?",
      a: "Pricing has not been announced yet. Subscribers get the price and order date first.",
    },
    {
      q: "What is inside Aura EMG?",
      a: "The open-source IronBCI board stack: an ADS1299 ADC board, an STM32WB55 Bluetooth board and a LiPo power board, plus an LSM6DS3TR-C motion sensor. Explore it in the 3D model above.",
    },
    {
      q: "Which apps work with Aura EMG?",
      a: "BodyPress on Meta Quest and Android, the PiEEG Cloud live demo in Chrome or Edge, and your own code through the open BLE protocol and Python SDK. VRChat works through OSC.",
    },
    {
      q: "Is Aura EMG a medical device?",
      a: "No. Aura EMG is research and hobbyist hardware for VR, sports and education. Do not use it for diagnosis or treatment.",
    },
  ],
};

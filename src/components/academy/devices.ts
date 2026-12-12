/* PiEEG boards a learner can pick in the Academy, with what the lessons need to know:
   sampling rate, channel count, ADC chip, and whether the course's µV formula
   (24-bit ADS1299, 4.5 V reference) applies to their raw counts.
   `sample` = a recording made with this board. Add more as they become available:
   put the CSV in /public/academy/samples/ and its details here. */

export type Sample = { url: string; fs: number; names: string[]; units: "adc24" | "uv"; label: string };
export type Device = { slug: string; name: string; channels: number; fs: number; chip: string; ads1299: boolean; image: string; sample?: Sample };

export const IRONBCI_SAMPLE: Sample = {
  url: "/academy/signal-processing/ironbci-8ch-sample.csv", fs: 250, units: "adc24",
  names: ["Fz", "Cz", "Pz", "T3", "C3", "Fp1", "C4", "T4"], label: "IronBCI · 8 channels · 250 Hz · 28 s",
};

export const DEVICES: Device[] = [
  { slug: "pieeg", name: "PiEEG-8", channels: 8, fs: 250, chip: "ADS1299", ads1299: true, image: "/products/pieeg.png" },
  { slug: "pieeg-16", name: "PiEEG-16", channels: 16, fs: 250, chip: "2× ADS1299", ads1299: true, image: "/products/pieeg16.jpg" },
  { slug: "pieeg-24", name: "PiEEG-24", channels: 24, fs: 250, chip: "3× ADS1299", ads1299: true, image: "/products/pieeg-24/pieeg24-front-cutout.webp" },
  { slug: "jneeg", name: "JNEEG", channels: 8, fs: 250, chip: "ADS1299", ads1299: true, image: "/products/jneeg.png" },
  { slug: "ironbci", name: "IronBCI", channels: 8, fs: 250, chip: "ADS1299", ads1299: true, image: "/products/ironbci-top.png", sample: IRONBCI_SAMPLE },
  { slug: "ironbci-16", name: "IronBCI-16", channels: 16, fs: 250, chip: "2× ADS1299", ads1299: true, image: "/products/ironbci-16/ironbci16-front-cutout.webp" },
  { slug: "ironbci-32", name: "IronBCI-32", channels: 32, fs: 512, chip: "4× AD7771", ads1299: false, image: "/products/ironbci-32.png" },
  { slug: "pieeg-xr", name: "PiEEG XR", channels: 8, fs: 250, chip: "ADS1299 (IronBCI core)", ads1299: true, image: "/products/pieeg-xr.png" },
  { slug: "xr-16", name: "PiEEG XR-16", channels: 16, fs: 250, chip: "24-bit", ads1299: false, image: "/products/xr-16.png" },
  { slug: "octopus-16", name: "Octopus 16", channels: 16, fs: 250, chip: "2× ADS131M08", ads1299: false, image: "/products/octopus16.png" },
  { slug: "octobio-kit", name: "OctoBio Kit", channels: 16, fs: 250, chip: "2× ADS131M08", ads1299: false, image: "/hardware/octobio-kit/octobio-1-262a4266.png" },
  { slug: "ardeeg", name: "ardEEG", channels: 8, fs: 250, chip: "24-bit", ads1299: false, image: "/products/ardeeg.png" },
  { slug: "microbci", name: "MicroBCI", channels: 8, fs: 250, chip: "ADS1299", ads1299: true, image: "/products/microbci.png" },
  { slug: "easyexg", name: "EasyEXG", channels: 1, fs: 250, chip: "analog front end", ads1299: false, image: "/products/easyexg/easyexg-board-cutout.png" },
];
export const deviceBySlug = (slug: string | null | undefined) => DEVICES.find((d) => d.slug === slug) ?? null;

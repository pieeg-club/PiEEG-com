/** Pages of docs.pieeg.com, by product. */
const DEVICES: Record<string, string> = {
  "ironbci-32": "ironbci-32",
  "ironbci-32-enclosure": "ironbci-32",
  "pieeg-16": "pieeg-16",
  pieeg: "pieeg-8",
  "pieeg-pi5-enclosure": "PiEEG-8",
  "octopus-16": "Octopus_16",
  "octopus-16-enclosure": "Octopus_16",
  ironbci: "ironbci",
  "pieeg-xr": "PiEEG_XR",
  ardeeg: "ardeeg",
  easyexg: "easy_exg",
  "neuroscience-kit": "easy_exg",
  jneeg: "jneeg",
  microbci: "microbci",
};

export const docsSite = (slug: string): string | null =>
  slug === "octobio-kit"
    ? "https://docs.pieeg.com/software/octobridge/"
    : DEVICES[slug]
      ? `https://docs.pieeg.com/hardware/devices/${DEVICES[slug]}/`
      : null;

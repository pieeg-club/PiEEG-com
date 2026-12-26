/**
 * "How to set it up" videos on the store pages, keyed by product slug.
 * The player (components/store/SetupVideo.tsx) sits at the top of "How to set it up" in the product's
 * interactive guide when inGuide is true; otherwise the store page shows it in its own section before the guide.
 * A button under the product photos links to it.
 */
export type SetupVideoInfo = {
  youtubeId: string;
  title: string;
  /** Shown on the button and the cover, e.g. "2:38". */
  length: string;
  /** Local cover image; without one the video's YouTube thumbnail is used. */
  cover?: string;
  note: string;
  /** True when the product's interactive guide renders the player itself. */
  inGuide?: boolean;
};

export const SETUP_VIDEOS: Record<string, SetupVideoInfo> = {
  "pieeg-24": {
    youtubeId: "qKi9ayRDrIE",
    title: "Set up PiEEG-24, from the box to your first recording",
    length: "2:38",
    cover: "/products/pieeg-24/pieeg24-setup-video.webp",
    note: "Animated guide with subtitles. The signals in it are simulated.",
    inGuide: true,
  },
  pieeg: {
    youtubeId: "Wv4HT_38CnI",
    title: "PiEEG-8 quickstart: record 8-channel EEG with a Raspberry Pi",
    length: "2:37",
    note: "Step-by-step quickstart guide.",
    inGuide: true,
  },
  "pieeg-16": {
    youtubeId: "PNWBC9FtFfc",
    title: "PiEEG-16 quickstart: record 16-channel EEG with a Raspberry Pi",
    length: "2:37",
    note: "Step-by-step quickstart guide.",
    inGuide: true,
  },
  "octopus-16": {
    youtubeId: "RGmjo9lZTYc",
    title: "Octopus 16 quickstart: wireless 16-channel EEG with dry electrodes",
    length: "2:52",
    note: "Step-by-step quickstart guide.",
    inGuide: true,
  },
  "ironbci-32": {
    youtubeId: "t-2jeyZc24s",
    title: "IronBCI-32 quickstart: record 32-channel EEG over USB",
    length: "2:46",
    note: "Step-by-step quickstart guide.",
  },
  ironbci: {
    youtubeId: "fpyfo9RXhdk",
    title: "IronBCI-8 quickstart: record 8-channel EEG wirelessly over Bluetooth",
    length: "2:53",
    note: "Step-by-step quickstart guide.",
  },
  easyexg: {
    youtubeId: "H4gMP4tY7OI",
    title: "EasyEXG setup: from the box to your first samples",
    length: "2:23",
    note: "Step-by-step setup guide.",
  },
};

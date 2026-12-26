/**
 * "How to set it up" videos on the store pages, keyed by product slug.
 * The player sits in the product's guide (components/store/SetupVideo.tsx);
 * a button under the product photos links to it.
 */
export type SetupVideoInfo = {
  youtubeId: string;
  title: string;
  /** Shown on the button and the cover, e.g. "2:38". */
  length: string;
  cover: string;
  note: string;
};

export const SETUP_VIDEOS: Record<string, SetupVideoInfo> = {
  "pieeg-24": {
    youtubeId: "qKi9ayRDrIE",
    title: "Set up PiEEG-24, from the box to your first recording",
    length: "2:38",
    cover: "/products/pieeg-24/pieeg24-setup-video.webp",
    note: "Animated guide with subtitles. The signals in it are simulated.",
  },
};

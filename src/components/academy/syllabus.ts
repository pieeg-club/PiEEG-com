/** Shared between the server-rendered course outline and the lesson player. */
export const SYLLABUS = [
  {
    id: "brief",
    title: "Inspect the recording",
    sub: "Compare the original waveform with a filtered view.",
    mins: 2,
  },
  {
    id: "wire",
    title: "Electrode placement",
    sub: "Match the channel labels to the international 10–20 system.",
    mins: 4,
  },
  {
    id: "table",
    title: "Samples and time",
    sub: "Read the data table and calculate recording duration.",
    mins: 3,
  },
  {
    id: "units",
    title: "Counts to microvolts",
    sub: "Convert digital counts and identify the baseline offset.",
    mins: 3,
  },
  {
    id: "plot",
    title: "Single-channel EEG",
    sub: "Measure a transient and consider its possible sources.",
    mins: 4,
  },
  {
    id: "filter",
    title: "Band-pass filtering",
    sub: "Compare filter settings in the time and frequency domains.",
    mins: 6,
  },
  {
    id: "stack",
    title: "Channel comparison",
    sub: "Compare amplitude across electrodes on a common scale.",
    mins: 3,
  },
  {
    id: "heat",
    title: "Amplitude heatmap",
    sub: "Locate an event and test how the colour scale affects it.",
    mins: 3,
  },
  {
    id: "land",
    title: "3D signal view",
    sub: "Inspect amplitude across time and channels from different angles.",
    mins: 2,
  },
  { id: "corr", title: "Correlation matrix", sub: "Compare channel pairs and interpret Pearson’s r.", mins: 4 },
  {
    id: "topo",
    title: "Scalp topography",
    sub: "Map voltage and band power, then check electrode order.",
    mins: 5,
  },
  {
    id: "finish",
    title: "Review and assessment",
    sub: "Export the measurements and test your interpretation.",
    mins: 5,
  },
];
export const chapter = "/academy/signal-processing/chapter-0";

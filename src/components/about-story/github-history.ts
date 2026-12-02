/**
 * GitHub history for the PiEEG growth graph on /about.
 *
 * Counted from the git history of 27 public repositories in
 * github.com/pieeg-club (all branches, each commit counted once), on 2026-12-01.
 * To refresh: clone the repos and count commits per month with `git log --all`.
 */

/** First month on the chart. */
export const START = "2022-01";

/** Commits made before 2022-01 (the ironbci repo started in July 2021). */
export const COMMITS_BEFORE_START = 221;

/** Commits per month, January 2022 to December 2026 (60 values). */
export const COMMITS_PER_MONTH: number[] = [0, 13, 0, 4, 1, 0, 0, 1, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 18, 44, 109, 0, 2, 64, 21, 33, 110, 0, 14, 19, 25, 34, 4, 2, 54, 8, 80, 2, 52, 18, 62, 60, 268, 295, 265, 252, 254, 114, 134, 234, 265, 3];

/** First commit of each public repo. */
export const REPO_FIRST_COMMIT: { repo: string; date: string }[] = [
  { repo: "ironbci", date: "2021-07-25" },
  { repo: "GUI", date: "2024-03-05" },
  { repo: "PiEEG-8", date: "2024-03-05" },
  { repo: "PiEEG", date: "2024-03-05" },
  { repo: "ardEEG", date: "2024-04-04" },
  { repo: "PiEEG-16", date: "2024-08-10" },
  { repo: "MicroBCI", date: "2025-09-10" },
  { repo: "ironbci_3D_EEG_Printable_Headset", date: "2025-11-05" },
  { repo: "ironbci-32", date: "2025-11-21" },
  { repo: "bodyPress", date: "2026-02-26" },
  { repo: "PiEEG-server", date: "2026-03-24" },
  { repo: "PiEEG-core", date: "2026-04-19" },
  { repo: "PiEEG-com", date: "2026-05-04" },
  { repo: "PiEEG-docs", date: "2026-05-06" },
  { repo: "PiEEG-unity", date: "2026-06-01" },
  { repo: "PiEEG-agent", date: "2026-06-08" },
  { repo: "Brain_Stethoscope", date: "2026-06-11" },
  { repo: "Octopus_16", date: "2026-06-11" },
  { repo: "PiEEG-chrome", date: "2026-06-16" },
  { repo: "PiEEG-bot", date: "2026-07-08" },
  { repo: "PiEEG-local-bridge", date: "2026-07-28" },
  { repo: "PiEEG_XR_Hardware", date: "2026-07-28" },
  { repo: "OctoBio-kit", date: "2026-10-21" },
  { repo: "EasyEXG", date: "2026-11-01" },
  { repo: "PiEEG-24", date: "2026-11-05" },
  { repo: "octoKin", date: "2026-11-11" },
  { repo: "hello_world_octopus_16", date: "2026-11-12" },
];

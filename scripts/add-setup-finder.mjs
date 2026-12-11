// Puts the Setup Finder next to "The Flagships" on /store, in place of the "Find My Hardware" button.
// Run once from the repo root:  node scripts/add-setup-finder.mjs   (safe to run again)
import { readFileSync, writeFileSync } from "node:fs";

const path = "src/components/StoreCatalogClient.tsx";
const raw = readFileSync(path, "utf8");
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
let s = raw.replace(/\r\n/g, "\n");

if (s.includes("<SetupFinder />")) {
  console.log(`ok       ${path} (already has the Setup Finder)`);
  process.exit(0);
}
const swap = (from, to, what) => {
  if (!s.includes(from)) throw new Error(`${path}: could not find ${what}. Send this message to Claude.`);
  s = s.replace(from, to);
};
swap(
  'import HardwareSelectorButton from "@/components/HardwareSelectorButton";',
  'import SetupFinder from "@/components/setup-finder/SetupFinder";',
  "the HardwareSelectorButton import"
);
swap(
  /* the Find My Hardware button in the Flagships heading row */
  '            <div className="shrink-0">\n              <HardwareSelectorButton />\n            </div>',
  '            {/* Setup Finder: slim bar here, expands into a full-width panel on the next line */}\n            <SetupFinder />',
  "the Find My Hardware button"
);
swap(
  '          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">\n            <div>\n              <h2\n                id="featured-shelf-heading"',
  '          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-4 mb-8">\n            <div className="sm:flex-1 sm:min-w-[280px]">\n              <h2\n                id="featured-shelf-heading"',
  "the Flagships heading row"
);
writeFileSync(path, s.replace(/\n/g, eol));
console.log(`updated  ${path}`);
console.log("Setup Finder added. Now run: npm run build && npm run start");

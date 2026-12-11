// Store page: Setup Finder as a full-width banner ABOVE the cards, with a short "Flagships" heading.
// Run once from the repo root:  node scripts/setup-finder-banner.mjs   (safe to run again)
import { readFileSync, writeFileSync } from "node:fs";

const path = "src/components/StoreCatalogClient.tsx";
const raw = readFileSync(path, "utf8");
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
const s = raw.replace(/\r\n/g, "\n");

if (s.includes("Our most popular boards")) {
  console.log(`ok       ${path} (banner layout already in place)`);
  process.exit(0);
}
const start = s.indexOf('          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-4 mb-8">');
const endMarker = "            <SetupFinder />\n          </div>\n";
const end = s.indexOf(endMarker, start);
if (start < 0 || end < 0) throw new Error(`${path}: could not find the Flagships heading with the Setup Finder. Send this message to Claude.`);

const block = `          {/* Setup Finder banner, then the short Flagships heading */}
          <div className="mb-8">
            <SetupFinder />
            <div className="flex items-baseline gap-3 mt-9">
              <h2
                id="featured-shelf-heading"
                className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white"
              >
                Flagships
              </h2>
              <span className="text-sm sm:text-base font-semibold text-zinc-400 dark:text-zinc-500">Our most popular boards</span>
            </div>
          </div>
`;
const out = s.slice(0, start) + block + s.slice(end + endMarker.length);
writeFileSync(path, out.replace(/\n/g, eol));
console.log(`updated  ${path}`);
console.log("Banner layout added. Now run: npm run build && npm run start");

// Adds Aura EMG to the store without overwriting other work in progress.
// Run once from the repo root:  node scripts/add-aura-emg.mjs
// It inserts two small hooks (safe to run again; it skips what is already there):
//   src/lib/store-catalog.ts       -> import + `auraEmgProduct,` right after the IronBCI-128 entry
//   src/components/store-extras.tsx -> the "aura-emg" Docs / Guide / Buy line
import { readFileSync, writeFileSync } from "node:fs";

function edit(path, fn) {
  const before = readFileSync(path, "utf8");
  const eol = before.includes("\r\n") ? "\r\n" : "\n";
  const after = fn(before.replace(/\r\n/g, "\n")).replace(/\n/g, eol);
  if (after !== before) writeFileSync(path, after);
  console.log(after !== before ? `updated  ${path}` : `ok       ${path} (already has Aura EMG)`);
}

edit("src/lib/store-catalog.ts", (s) => {
  if (s.includes("auraEmgProduct")) return s;
  // 1. import
  s = s.replace(/^((?:import [^\n]+\n)+)/, `$1import { auraEmgProduct } from "./aura-emg-product";\n`);
  // 2. entry right after IronBCI-128: find its object, then the start of the next product object
  const at = s.indexOf('slug: "ironbci-128"');
  if (at < 0) throw new Error('store-catalog.ts: IronBCI-128 entry not found');
  const next = s.indexOf("\n  {\n    slug:", at);
  if (next < 0) throw new Error("store-catalog.ts: no product after IronBCI-128");
  return s.slice(0, next) + "\n  auraEmgProduct," + s.slice(next);
});

edit("src/components/store-extras.tsx", (s) => {
  if (s.includes('"aura-emg"')) return s;
  const line =
    '  // Upcoming product: subscribe form, documentation panel, and the schematic + how-to guide.\n' +
    '  "aura-emg": {\n' +
    '    Docs: dynamic(() => import("@/components/aura-emg-store/AuraEMGDocs")),\n' +
    '    Guide: dynamic(() => import("@/components/aura-emg-store/AuraEMGStoreGuide")),\n' +
    '    Buy: dynamic(() => import("@/components/aura-emg-store/AuraEMGSubscribe")),\n' +
    "  },\n";
  const anchor = "export const STORE_EXTRAS: Record<string, StoreExtras> = {\n";
  if (!s.includes(anchor)) throw new Error("store-extras.tsx: STORE_EXTRAS not found");
  return s.replace(anchor, anchor + line);
});

console.log("Aura EMG added. Now run: npm run build && npm run start");

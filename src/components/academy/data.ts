/**
 * Datasets for the PiEEG Academy: the built-in IronBCI sample and user uploads (CSV / TXT / XLSX).
 * Everything is parsed in the browser; nothing is uploaded to a server.
 */

export type Dataset = {
  id: string;
  name: string;
  source: "sample" | "upload";
  fs: number;
  /** channel labels, ideally 10-20 names */
  names: string[];
  /** raw values as stored in the file, one array per channel */
  raw: Float64Array[];
  /** microvolts, one array per channel */
  uv: Float64Array[];
  units: "adc24" | "uv";
  note?: string;
};

/** 2-D scalp positions (nose up, x to the right ear), unit radius = nasion / inion. */
export const POS1020: Record<string, [number, number]> = {
  Fp1: [-0.25, 0.77], Fpz: [0, 0.8], Fp2: [0.25, 0.77],
  AF3: [-0.24, 0.6], AFz: [0, 0.6], AF4: [0.24, 0.6],
  F7: [-0.65, 0.47], F5: [-0.5, 0.43], F3: [-0.33, 0.41], F1: [-0.16, 0.4], Fz: [0, 0.4], F2: [0.16, 0.4], F4: [0.33, 0.41], F6: [0.5, 0.43], F8: [0.65, 0.47],
  FT7: [-0.76, 0.25], FC5: [-0.57, 0.22], FC3: [-0.38, 0.2], FC1: [-0.19, 0.2], FCz: [0, 0.2], FC2: [0.19, 0.2], FC4: [0.38, 0.2], FC6: [0.57, 0.22], FT8: [0.76, 0.25],
  T3: [-0.8, 0], C5: [-0.6, 0], C3: [-0.4, 0], C1: [-0.2, 0], Cz: [0, 0], C2: [0.2, 0], C4: [0.4, 0], C6: [0.6, 0], T4: [0.8, 0],
  TP7: [-0.76, -0.25], CP5: [-0.57, -0.22], CP3: [-0.38, -0.2], CP1: [-0.19, -0.2], CPz: [0, -0.2], CP2: [0.19, -0.2], CP4: [0.38, -0.2], CP6: [0.57, -0.22], TP8: [0.76, -0.25],
  T5: [-0.65, -0.47], P5: [-0.5, -0.43], P3: [-0.33, -0.41], P1: [-0.16, -0.4], Pz: [0, -0.4], P2: [0.16, -0.4], P4: [0.33, -0.41], P6: [0.5, -0.43], T6: [0.65, -0.47],
  PO3: [-0.24, -0.6], POz: [0, -0.6], PO4: [0.24, -0.6],
  O1: [-0.25, -0.77], Oz: [0, -0.8], O2: [0.25, -0.77],
  A1: [-0.97, 0], A2: [0.97, 0],
};
const ALIAS: Record<string, string> = { T7: "T3", T8: "T4", P7: "T5", P8: "T6", M1: "A1", M2: "A2" };
export function posOf(name: string): [number, number] | null {
  const k = Object.keys(POS1020).find((p) => p.toLowerCase() === name.trim().toLowerCase());
  if (k) return POS1020[k];
  const a = Object.keys(ALIAS).find((p) => p.toLowerCase() === name.trim().toLowerCase());
  return a ? POS1020[ALIAS[a]] : null;
}
export function region(name: string): string {
  const n = name.toUpperCase();
  if (n.startsWith("FP") || n.startsWith("AF")) return "pre-frontal, just above the eyebrows";
  if (n.startsWith("F")) return "frontal";
  if (n.startsWith("C")) return "central, over the motor strip";
  if (n.startsWith("T")) return "temporal, above the ear";
  if (n.startsWith("P")) return "parietal";
  if (n.startsWith("O")) return "occipital, at the back of the head";
  return "";
}

/** The IronBCI sample from the course notebook: Ch1…Ch8 = Fz, Cz, Pz, T3, C3, Fp1, C4, T4 at 250 Hz. */
export const SAMPLE_NAMES = ["Fz", "Cz", "Pz", "T3", "C3", "Fp1", "C4", "T4"];
export const SAMPLE_URL = "/academy/signal-processing/ironbci-8ch-sample.csv";

/** 24-bit ADC counts → µV, exactly as in the notebook: 1e6 · 4.5 V · counts / (2^24 − 1). */
export const ADC_SCALE = (1e6 * 4.5) / 16777215;
export const toMicrovolts = (counts: number) => counts * ADC_SCALE;

export function buildDataset(opts: { id: string; name: string; source: Dataset["source"]; fs: number; names: string[]; columns: number[][]; units: Dataset["units"]; note?: string }): Dataset {
  const raw = opts.columns.map((c) => Float64Array.from(c));
  const uv = raw.map((c) => (opts.units === "adc24" ? Float64Array.from(c, toMicrovolts) : Float64Array.from(c)));
  return { id: opts.id, name: opts.name, source: opts.source, fs: opts.fs, names: opts.names, raw, uv, units: opts.units, note: opts.note };
}

export async function loadSample(): Promise<Dataset> {
  const txt = await (await fetch(SAMPLE_URL)).text();
  const t = parseTable(txt);
  return buildDataset({
    id: "sample", name: "IronBCI sample · 8 channels · 250 Hz", source: "sample", fs: 250,
    names: SAMPLE_NAMES, columns: t.columns, units: "adc24",
    note: "Recorded with IronBCI (8 channels, ADS1299). Contains blinks, chewing and power-line hum: perfect for learning.",
  });
}

/* ------------------------------------------------------------------ CSV / TXT */

export type Table = { header: string[] | null; columns: number[][] };

export function parseTable(text: string): Table {
  const lines = text.replace(/\r/g, "").split("\n").filter((l) => l.trim().length && !l.trim().startsWith("#") && !l.trim().startsWith("%"));
  if (!lines.length) throw new Error("The file is empty.");
  const delim = [",", ";", "\t", " "].map((d) => ({ d, n: (lines[Math.min(1, lines.length - 1)].match(d === " " ? / +/g : new RegExp(d === "\t" ? "\t" : d, "g")) || []).length }))
    .sort((a, b) => b.n - a.n)[0].d;
  const split = (l: string) => (delim === " " ? l.trim().split(/ +/) : l.split(delim)).map((s) => s.trim().replace(/^"|"$/g, ""));
  const first = split(lines[0]);
  const isHeader = first.some((c) => c !== "" && isNaN(Number(c.replace(",", "."))));
  const rows = (isHeader ? lines.slice(1) : lines).map(split);
  const ncol = Math.max(...rows.slice(0, 50).map((r) => r.length));
  const columns: number[][] = Array.from({ length: ncol }, () => []);
  for (const r of rows) {
    if (r.length < ncol) continue;
    for (let c = 0; c < ncol; c++) {
      const v = Number(r[c].replace(",", "."));
      columns[c].push(isFinite(v) ? v : NaN);
    }
  }
  return { header: isHeader ? first.slice(0, ncol) : null, columns };
}

/* ------------------------------------------------------------------ XLSX (zip + XML, no library) */

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream("deflate-raw");
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function unzip(buf: ArrayBuffer): Promise<Record<string, Uint8Array>> {
  const v = new DataView(buf), u8 = new Uint8Array(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 70000); i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("This doesn't look like an .xlsx file.");
  const count = v.getUint16(eocd + 10, true);
  let p = v.getUint32(eocd + 16, true);
  const out: Record<string, Uint8Array> = {};
  const dec = new TextDecoder();
  for (let k = 0; k < count; k++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true);
    const nlen = v.getUint16(p + 28, true), xlen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true);
    const off = v.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    p += 46 + nlen + xlen + clen;
    if (!/^xl\/(worksheets\/sheet\d+\.xml|sharedStrings\.xml|workbook\.xml)$/.test(name)) continue;
    const ln = v.getUint16(off + 26, true), lx = v.getUint16(off + 28, true);
    const data = u8.subarray(off + 30 + ln + lx, off + 30 + ln + lx + csize);
    out[name] = method === 0 ? data : await inflateRaw(data);
  }
  return out;
}

function colIndex(ref: string) {
  const m = ref.match(/^[A-Z]+/);
  if (!m) return 0;
  let n = 0;
  for (const ch of m[0]) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

export async function parseXlsx(buf: ArrayBuffer): Promise<Table> {
  const files = await unzip(buf);
  const dec = new TextDecoder();
  const sheetName = Object.keys(files).filter((n) => n.includes("worksheets/")).sort()[0];
  if (!sheetName) throw new Error("No worksheet found in this .xlsx file.");
  const parser = new DOMParser();
  const shared: string[] = [];
  if (files["xl/sharedStrings.xml"]) {
    const sx = parser.parseFromString(dec.decode(files["xl/sharedStrings.xml"]), "application/xml");
    sx.querySelectorAll("si").forEach((si) => shared.push(si.textContent || ""));
  }
  const doc = parser.parseFromString(dec.decode(files[sheetName]), "application/xml");
  const rows: (string | number)[][] = [];
  doc.querySelectorAll("sheetData > row").forEach((row) => {
    const r: (string | number)[] = [];
    row.querySelectorAll("c").forEach((c) => {
      const idx = colIndex(c.getAttribute("r") || "A");
      const t = c.getAttribute("t"), vEl = c.querySelector("v"), isEl = c.querySelector("is");
      let val: string | number = "";
      if (t === "s" && vEl) val = shared[Number(vEl.textContent)] ?? "";
      else if (t === "inlineStr" && isEl) val = isEl.textContent || "";
      else if (vEl) val = Number(vEl.textContent);
      r[idx] = val;
    });
    rows.push(r);
  });
  if (!rows.length) throw new Error("The first worksheet is empty.");
  const isHeader = rows[0].some((c) => typeof c === "string" && c.trim() !== "" && isNaN(Number(c)));
  const body = isHeader ? rows.slice(1) : rows;
  const ncol = Math.max(...body.slice(0, 50).map((r) => r.length));
  const columns: number[][] = Array.from({ length: ncol }, () => []);
  for (const r of body) for (let c = 0; c < ncol; c++) columns[c].push(typeof r[c] === "number" ? (r[c] as number) : Number(r[c] ?? NaN));
  return { header: isHeader ? rows[0].slice(0, ncol).map((x) => String(x ?? "")) : null, columns };
}

/** Drop empty / non-numeric columns, fill gaps, and guess whether channels are rows instead of columns. */
export function cleanTable(t: Table): { names: string[]; columns: number[][]; transposed: boolean; dropped: string[] } {
  let cols = t.columns, names = t.header ?? cols.map((_, i) => `ch${i + 1}`);
  let transposed = false;
  if (cols.length > 64 && cols[0].length <= 64) {
    // channels stored as rows
    const n = cols[0].length;
    cols = Array.from({ length: n }, (_, r) => cols.map((c) => c[r]));
    names = Array.from({ length: n }, (_, i) => `ch${i + 1}`);
    transposed = true;
  }
  const dropped: string[] = [];
  const keepNames: string[] = [], keep: number[][] = [];
  cols.forEach((c, i) => {
    const good = c.filter((v) => isFinite(v)).length;
    const nm = names[i] || `ch${i + 1}`;
    const timeLike = /^(time|timestamp|t|sample|index|idx|unnamed.*)$/i.test(nm.trim()) || (good > 10 && isMonotonic(c));
    if (good < c.length * 0.8 || timeLike) { dropped.push(nm); return; }
    let last = 0;
    keep.push(c.map((v) => (isFinite(v) ? (last = v) : last)));
    keepNames.push(nm.trim() || `ch${i + 1}`);
  });
  return { names: keepNames, columns: keep, transposed, dropped };
}
function isMonotonic(c: number[]) {
  let inc = 0;
  for (let i = 1; i < Math.min(c.length, 500); i++) if (c[i] > c[i - 1]) inc++;
  return inc >= Math.min(c.length, 500) - 2;
}

/** Guess whether values are 24-bit ADC counts or already microvolts. */
export function guessUnits(cols: number[][]): Dataset["units"] {
  const all = cols.flatMap((c) => c.slice(0, 500));
  const absMed = all.map(Math.abs).sort((a, b) => a - b)[Math.floor(all.length / 2)] || 0;
  return absMed > 2000 ? "adc24" : "uv";
}

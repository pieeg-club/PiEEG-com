"use client";

import { useState } from "react";
import { X, Upload as UploadIcon, FileSpreadsheet, AlertTriangle } from "lucide-react";
import { buildDataset, cleanTable, guessUnits, parseTable, parseXlsx, posOf, type Dataset } from "./data";

type Parsed = { fileName: string; names: string[]; columns: number[][]; dropped: string[]; transposed: boolean };

export default function UploadDialog({ onClose, onUse, current, preset }: { onClose: () => void; onUse: (d: Dataset) => void; current?: Dataset; preset?: { name: string; fs: number; units?: Dataset["units"] } }) {
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fs, setFs] = useState(preset?.fs ?? 250);
  const [units, setUnits] = useState<Dataset["units"]>("adc24");
  const [names, setNames] = useState<string[]>([]);
  const [over, setOver] = useState(false);

  async function read(file: File) {
    setErr(null); setBusy(true); setParsed(null);
    try {
      if (file.size > 60 * 1024 * 1024) throw new Error("That file is over 60 MB. Please trim it to a few minutes of data.");
      const isX = /\.xlsx$/i.test(file.name);
      if (/\.xls$/i.test(file.name)) throw new Error("Old .xls files aren't supported. Save it as .xlsx or .csv.");
      const table = isX ? await parseXlsx(await file.arrayBuffer()) : parseTable(await file.text());
      const c = cleanTable(table);
      if (!c.columns.length) throw new Error("I couldn't find numeric channel columns in this file.");
      if (c.columns[0].length < 64) throw new Error("There are fewer than 64 samples. Is each row one sample?");
      setParsed({ fileName: file.name, names: c.names, columns: c.columns, dropped: c.dropped, transposed: c.transposed });
      setNames(c.names); setUnits(preset?.units ?? guessUnits(c.columns));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not read this file.");
    } finally { setBusy(false); }
  }

  const positioned = names.filter((n) => posOf(n)).length;
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Use your own recording" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card">
        <button type="button" className="modal-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <h3>{preset ? `Use your ${preset.name} recording` : "Use your own recording"}</h3>
        <p className="muted">CSV, TXT or Excel (.xlsx), one column per channel and one row per sample. A header row with channel names helps. Everything stays in your browser.</p>
        <label className={`drop ${over ? "over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f) read(f); }}>
          <input type="file" accept=".csv,.txt,.tsv,.xlsx" onChange={(e) => { const f = e.target.files?.[0]; if (f) read(f); }} />
          <UploadIcon size={26} />
          <b>{busy ? "Reading…" : "Drop a file here or click to choose"}</b>
          <span>Example layout: <a href="/academy/signal-processing/ironbci-8ch-sample.csv" download onClick={(e) => e.stopPropagation()}>download the sample CSV</a></span>
        </label>
        {err && <p className="warn"><AlertTriangle size={15} /> {err}</p>}
        {parsed && (
          <div className="upl-form">
            <div className="upl-file"><FileSpreadsheet size={18} /> <b>{parsed.fileName}</b> · {parsed.columns.length} channels · {parsed.columns[0].length.toLocaleString()} samples{parsed.transposed ? " · rows and columns swapped" : ""}</div>
            {parsed.dropped.length > 0 && <p className="muted small">Skipped non-signal columns: {parsed.dropped.join(", ")}</p>}
            <div className="upl-grid">
              <label>Sampling rate (Hz)<input type="number" min={10} max={20000} value={fs} onChange={(e) => setFs(Number(e.target.value) || 250)} /></label>
              <label>Values are
                <select value={units} onChange={(e) => setUnits(e.target.value as Dataset["units"])}>
                  <option value="adc24">24-bit ADC counts (PiEEG, IronBCI, ADS1299 at 4.5 V)</option>
                  <option value="uv">microvolts (µV)</option>
                </select>
              </label>
            </div>
            <p className="small">Duration: <b>{(parsed.columns[0].length / fs).toFixed(1)} s</b>. Channel names ({positioned} of {names.length} recognised as 10-20 positions{positioned < names.length ? ": rename them for the game and brain maps" : ""}):</p>
            <div className="upl-names">
              {names.map((n, i) => (
                <label key={i} className={posOf(n) ? "ok" : ""}>
                  <span>col {i + 1}</span>
                  <input value={n} onChange={(e) => setNames((a) => a.map((x, k) => (k === i ? e.target.value : x)))} />
                </label>
              ))}
            </div>
            <div className="row-gap">
              <button type="button" className="btn-primary" onClick={() => onUse(buildDataset({ id: "upload-" + Date.now(), name: parsed.fileName, source: "upload", fs, names: names.map((n, i) => n.trim() || `ch${i + 1}`), columns: parsed.columns, units }))}>Use this recording</button>
              {current?.source === "upload" && <span className="muted small">Currently using: {current.name}</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

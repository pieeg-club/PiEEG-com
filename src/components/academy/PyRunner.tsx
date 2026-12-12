"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Copy, Check, Download, Loader2, Terminal, AlertTriangle } from "lucide-react";
import { richText } from "./learn";

/* Python in the browser with Pyodide (CPython compiled to WebAssembly).
   Loaded once per page visit, only when someone presses Run. */
export const PYODIDE_URL = process.env.NEXT_PUBLIC_PYODIDE_URL || "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
const PACKAGES = ["numpy", "pandas", "scipy", "matplotlib"];

const SETUP = `
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt, io, base64
plt.show = lambda *a, **k: None
plt.rcParams.update({"figure.dpi": 90, "axes.grid": False})
def _pieeg_figures():
    out = []
    for n in plt.get_fignums():
        fig = plt.figure(n)
        buf = io.BytesIO()
        fig.savefig(buf, format="png", dpi=90, bbox_inches="tight")
        out.append(base64.b64encode(buf.getvalue()).decode())
    plt.close("all")
    return out
`;

/* eslint-disable @typescript-eslint/no-explicit-any */
type Py = any;
let pyPromise: Promise<Py> | null = null;
const listeners = new Set<(s: string) => void>();
const status = (s: string) => listeners.forEach((f) => f(s));

function injectScript(src: string) {
  return new Promise<void>((res, rej) => {
    if ((window as any).loadPyodide) return res();
    const s = document.createElement("script");
    s.src = src; s.async = true; s.onload = () => res(); s.onerror = () => rej(new Error("Could not download Python (Pyodide). Check your internet connection."));
    document.head.appendChild(s);
  });
}

export function loadPython(): Promise<Py> {
  if (!pyPromise) {
    pyPromise = (async () => {
      status("Downloading Python (first run only, about 15 MB)…");
      await injectScript(PYODIDE_URL + "pyodide.js");
      const py = await (window as any).loadPyodide({ indexURL: PYODIDE_URL });
      status("Installing numpy, pandas, scipy and matplotlib…");
      await py.loadPackage(PACKAGES);
      await py.runPythonAsync(SETUP);
      status("");
      return py;
    })();
    pyPromise.catch(() => { pyPromise = null; });
  }
  return pyPromise;
}

export type RunResult = { stdout: string; images: string[]; error: string | null; ms: number };

/** Run code in a fresh namespace. `files` are written to the virtual disk first (e.g. dataset.csv). */
export async function runPython(code: string, files: Record<string, string> = {}): Promise<RunResult> {
  const py = await loadPython();
  let out = "";
  py.setStdout({ batched: (s: string) => { out += s + "\n"; } });
  py.setStderr({ batched: (s: string) => { out += s + "\n"; } });
  for (const [name, text] of Object.entries(files)) py.FS.writeFile(name, text);
  const t0 = performance.now();
  let error: string | null = null;
  try {
    await py.loadPackagesFromImports(code);
    const ns = py.globals.get("dict")();
    await py.runPythonAsync(code, { globals: ns });
    ns.destroy?.();
  } catch (e) {
    const msg = String((e as Error).message || e);
    // show only the learner's part of the traceback: from the first line in their code
    const lines = msg.split("\n");
    const first = lines.findIndex((l) => l.includes('File "<exec>"'));
    error = (first >= 0 ? lines.slice(first) : lines.slice(-6)).join("\n").replace(/File "<exec>"/g, "Your code").trim();
  }
  let images: string[] = [];
  try { const r = py.runPython("_pieeg_figures()"); images = r.toJs(); r.destroy?.(); } catch {}
  return { stdout: out.trimEnd(), images, error, ms: performance.now() - t0 };
}

/* ------------------------------------------------------------ UI */
export function PyRun({ code: initial, files, filename = "script.py", title = "Python", note, onRun, autoHeight = true, tasks }: {
  code: string; files?: () => Record<string, string>; filename?: string; title?: string; note?: React.ReactNode; onRun?: (r: RunResult) => void; autoHeight?: boolean; tasks?: string[];
}) {
  const [code, setCode] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [res, setRes] = useState<RunResult | null>(null);
  const [copied, setCopied] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);

  // a new template (other channel, dataset or action) replaces the code, unless the learner edited it
  const [edited, setEdited] = useState(false);
  const [prevInitial, setPrevInitial] = useState(initial);
  if (initial !== prevInitial) { setPrevInitial(initial); if (!edited) { setCode(initial); setRes(null); } }

  useEffect(() => { const f = (s: string) => setMsg(s); listeners.add(f); return () => { listeners.delete(f); }; }, []);
  useEffect(() => { if (autoHeight && ta.current) { ta.current.style.height = "auto"; ta.current.style.height = ta.current.scrollHeight + 2 + "px"; } }, [code, autoHeight]);

  const run = async () => {
    setBusy(true); setRes(null);
    try { const r = await runPython(code, files ? files() : {}); setRes(r); onRun?.(r); }
    catch (e) { setRes({ stdout: "", images: [], error: String((e as Error).message || e), ms: 0 }); }
    finally { setBusy(false); setMsg(""); }
  };

  return (
    <div className="pyrun">
      <div className="pyrun-head">
        <span className="pyrun-title"><Terminal size={15} /> {title}</span>
        <div className="pyrun-btns">
          <button type="button" className="pyrun-run" onClick={run} disabled={busy}>{busy ? <Loader2 size={15} className="spin" /> : <Play size={15} />} {busy ? "Running…" : "Run"}</button>
          <button type="button" onClick={() => { setCode(initial); setEdited(false); setRes(null); }} title="Reset the code" disabled={code === initial}><RotateCcw size={14} /></button>
          <button type="button" onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1200); }} title="Copy">{copied ? <Check size={14} /> : <Copy size={14} />}</button>
          <button type="button" title={`Download ${filename}`} onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([code], { type: "text/x-python" })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }}><Download size={14} /></button>
        </div>
      </div>
      <textarea ref={ta} className="pyrun-code" value={code} spellCheck={false} aria-label="Python code, editable"
        onChange={(e) => { setEdited(true); setCode(e.target.value); }}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); }
          if (e.key === "Tab") { e.preventDefault(); const el = e.currentTarget, s = el.selectionStart; const v = code.slice(0, s) + "    " + code.slice(el.selectionEnd); setEdited(true); setCode(v); requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 4; }); }
        }} />
      <div className="pyrun-hint">{note ?? <>Edit the code and press <b>Run</b> (or Ctrl + Enter). It runs right here in your browser.</>}</div>
      {tasks && tasks.length > 0 && (
        <div className="pyrun-try">
          <b>Try this</b>
          <ol>{tasks.map((t) => <li key={t}>{richText(t, false)}</li>)}</ol>
        </div>
      )}
      {(busy || res) && (
        <div className="pyrun-out" aria-live="polite">
          {busy && <p className="pyrun-status"><Loader2 size={14} className="spin" /> {msg || "Running…"}</p>}
          {res && (
            <>
              {res.stdout && <pre className="pyrun-stdout">{res.stdout}</pre>}
              {res.error && <pre className="pyrun-err"><AlertTriangle size={14} /> {res.error}</pre>}
              {res.images.map((b, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={`data:image/png;base64,${b}`} alt={`Figure ${i + 1} made by the code`} />
              ))}
              {!res.error && !res.stdout && !res.images.length && <p className="pyrun-status">Done. The code ran without printing or plotting anything.</p>}
              <p className="pyrun-time">{res.error ? "Stopped with an error" : "Finished"} in {(res.ms / 1000).toFixed(1)} s</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

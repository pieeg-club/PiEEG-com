"use client";

/* Keeps the learner's uploaded recording in this browser (IndexedDB), so it is
   still there after a reload or on the next visit. Nothing is sent anywhere. */
import { buildDataset, type Dataset } from "./data";

const DB = "pieeg-academy", STORE = "uploads", KEY = "last";
type Saved = { name: string; fs: number; names: string[]; units: Dataset["units"]; columns: ArrayBuffer[] };

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}

export async function saveUpload(d: Dataset) {
  try {
    const db = await open();
    const v: Saved = { name: d.name, fs: d.fs, names: d.names, units: d.units, columns: d.raw.map((c) => Float32Array.from(c).buffer) };
    await new Promise<void>((res, rej) => { const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).put(v, KEY); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
    db.close();
  } catch {}
}

export async function loadUpload(): Promise<Dataset | null> {
  try {
    const db = await open();
    const v = await new Promise<Saved | undefined>((res, rej) => { const r = db.transaction(STORE).objectStore(STORE).get(KEY); r.onsuccess = () => res(r.result as Saved | undefined); r.onerror = () => rej(r.error); });
    db.close();
    if (!v) return null;
    return buildDataset({ id: "upload-saved", name: v.name, source: "upload", fs: v.fs, names: v.names, units: v.units, columns: v.columns.map((b) => Array.from(new Float32Array(b))) });
  } catch { return null; }
}

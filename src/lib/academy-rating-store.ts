/* Storage for the PiEEG Academy rating (server only).
 *
 * - Upstash Redis / Vercel KV when its REST env vars are set (production on Vercel):
 *   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN, or KV_REST_API_URL + KV_REST_API_TOKEN.
 * - Otherwise a JSON file (local development, or any server with a persistent disk):
 *   ACADEMY_DATA_FILE, default ./.data/academy-rating.json. Not used on Vercel, whose disk is temporary.
 */
import { promises as fs } from "fs";
import path from "path";

export type Player = {
  nick: string;          // as typed
  key: string;           // lowercase nick, the id
  owner: string;         // sha256 of the player's secret code
  points: number;
  hw: string | null;     // hardware slug, if any
  created: number;
  updated: number;
  progress?: string;     // course progress JSON, for restoring on another device
};

export interface RatingStore {
  kind: "redis" | "file";
  get(key: string): Promise<Player | null>;
  keyOfOwner(owner: string): Promise<string | null>;
  save(p: Player, oldKey?: string | null): Promise<void>;
  top(n: number): Promise<Player[]>;
  /** competition rank: 1 + number of players with more points */
  rank(points: number): Promise<{ rank: number; total: number }>;
}

/* ------------------------------------------------------------ Upstash Redis (REST) */
function redisStore(url: string, token: string): RatingStore {
  const base = url.replace(/\/$/, "");
  async function pipe(cmds: (string | number)[][]) {
    const r = await fetch(`${base}/pipeline`, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(cmds), cache: "no-store",
    });
    if (!r.ok) throw new Error(`Redis HTTP ${r.status}`);
    const out = (await r.json()) as { result?: unknown; error?: string }[];
    const err = out.find((o) => o.error);
    if (err) throw new Error(err.error);
    return out.map((o) => o.result);
  }
  const P = (k: string) => `acad:p:${k}`, O = (o: string) => `acad:o:${o}`, Z = "acad:rank";
  return {
    kind: "redis",
    async get(k) { const [v] = await pipe([["GET", P(k)]]); return v ? (JSON.parse(String(v)) as Player) : null; },
    async keyOfOwner(o) { const [v] = await pipe([["GET", O(o)]]); return v ? String(v) : null; },
    async save(p, oldKey) {
      const cmds: (string | number)[][] = [["SET", P(p.key), JSON.stringify(p)], ["SET", O(p.owner), p.key], ["ZADD", Z, p.points, p.key]];
      if (oldKey && oldKey !== p.key) cmds.push(["DEL", P(oldKey)], ["ZREM", Z, oldKey]);
      await pipe(cmds);
    },
    async top(n) {
      const [ids] = await pipe([["ZREVRANGE", Z, 0, n - 1]]);
      const keys = (ids as string[]) ?? [];
      if (!keys.length) return [];
      const [vals] = await pipe([["MGET", ...keys.map(P)]]);
      return ((vals as (string | null)[]) ?? []).filter(Boolean).map((v) => JSON.parse(String(v)) as Player);
    },
    async rank(points) {
      const [above, total] = await pipe([["ZCOUNT", Z, `(${points}`, "+inf"], ["ZCARD", Z]]);
      return { rank: Number(above) + 1, total: Number(total) };
    },
  };
}

/* ------------------------------------------------------------ JSON file */
type FileData = { players: Record<string, Player>; owners: Record<string, string> };
function fileStore(file: string): RatingStore {
  let cache: FileData | null = null;
  let chain: Promise<unknown> = Promise.resolve();
  async function load(): Promise<FileData> {
    if (cache) return cache;
    try { cache = JSON.parse(await fs.readFile(file, "utf8")) as FileData; }
    catch { cache = { players: {}, owners: {} }; }
    cache.players ??= {}; cache.owners ??= {};
    return cache;
  }
  async function write(d: FileData) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(d));
    await fs.rename(tmp, file);
  }
  const sorted = (d: FileData) => Object.values(d.players).sort((a, b) => b.points - a.points || a.updated - b.updated);
  return {
    kind: "file",
    async get(k) { return (await load()).players[k] ?? null; },
    async keyOfOwner(o) { return (await load()).owners[o] ?? null; },
    save(p, oldKey) {
      // one write at a time, so concurrent requests can't lose each other's changes
      const run = chain.then(async () => {
        const d = await load();
        if (oldKey && oldKey !== p.key) delete d.players[oldKey];
        d.players[p.key] = p; d.owners[p.owner] = p.key;
        await write(d);
      });
      chain = run.catch(() => {});
      return run;
    },
    async top(n) { return sorted(await load()).slice(0, n); },
    async rank(points) { const all = Object.values((await load()).players); return { rank: 1 + all.filter((p) => p.points > points).length, total: all.length }; },
  };
}

let store: RatingStore | null | undefined;
/** null = no storage available (e.g. on Vercel without a Redis database connected). */
export function ratingStore(): RatingStore | null {
  if (store !== undefined) return store;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) store = redisStore(url, token);
  else if (process.env.VERCEL && !process.env.ACADEMY_DATA_FILE) store = null;
  else store = fileStore(process.env.ACADEMY_DATA_FILE || path.join(process.cwd(), ".data", "academy-rating.json"));
  return store;
}

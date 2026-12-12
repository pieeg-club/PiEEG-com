import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { ratingStore, type Player } from "@/lib/academy-rating-store";

/* PiEEG Academy rating.
   GET  ?nick=…            leaderboard: top 10, the player's rank, total players
   GET  ?check=…           is this nickname free?
   POST {action:"sync", code, nick, points, hw, progress}   create / rename / update a player
   POST {action:"restore", code}                             get a player back on another device
   The secret `code` lives only in the learner's browser; we store its hash. */

export const dynamic = "force-dynamic";
const MAX_POINTS = Number(process.env.ACADEMY_MAX_POINTS || 5000);
const NICK = /^[\p{L}\p{N}][\p{L}\p{N} _.\-]{1,18}[\p{L}\p{N}]$/u;
const lastWrite = new Map<string, number>();

const offline = () => NextResponse.json({ offline: true, error: "The rating isn't connected on this server yet." }, { status: 503 });
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const hash = (code: string) => createHash("sha256").update("pieeg-academy:" + code).digest("hex");
const nickKey = (nick: string) => nick.trim().toLowerCase().replace(/\s+/g, " ");
const pub = (p: Player) => ({ nick: p.nick, points: p.points, hw: p.hw });

export async function GET(req: NextRequest) {
  const store = ratingStore();
  if (!store) return offline();
  try {
    const q = req.nextUrl.searchParams;
    const check = q.get("check");
    if (check !== null) {
      const nick = check.trim();
      if (!NICK.test(nick)) return NextResponse.json({ available: false, reason: "3–20 letters or numbers (spaces, _ . - allowed inside)." });
      const p = await store.get(nickKey(nick));
      return NextResponse.json({ available: !p });
    }
    const top = (await store.top(10)).map(pub);
    const nick = q.get("nick");
    let me: { nick: string; points: number; rank: number } | null = null;
    const totalOnly = await store.rank(Number.MAX_SAFE_INTEGER);
    if (nick) {
      const p = await store.get(nickKey(nick));
      if (p) { const r = await store.rank(p.points); me = { nick: p.nick, points: p.points, rank: r.rank }; }
    }
    return NextResponse.json({ top, me, total: totalOnly.total, store: store.kind }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("academy rating GET", e);
    return bad("The rating is temporarily unavailable.", 502);
  }
}

export async function POST(req: NextRequest) {
  const store = ratingStore();
  if (!store) return offline();
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return bad("Invalid request."); }
  const code = typeof body.code === "string" ? body.code : "";
  if (!/^[a-f0-9]{32}$/.test(code)) return bad("Invalid player code.");
  const owner = hash(code);
  try {
    if (body.action === "restore") {
      const k = await store.keyOfOwner(owner);
      const p = k ? await store.get(k) : null;
      if (!p || p.owner !== owner) return bad("No player found for this code.", 404);
      return NextResponse.json({ nick: p.nick, points: p.points, hw: p.hw, progress: p.progress ?? null });
    }
    if (body.action !== "sync") return bad("Unknown action.");

    const now = Date.now();
    if (now - (lastWrite.get(owner) ?? 0) < 1500) return bad("Too many updates, please wait a moment.", 429);

    const nick = typeof body.nick === "string" ? body.nick.trim().replace(/\s+/g, " ") : "";
    if (!NICK.test(nick)) return bad("Nickname: 3–20 letters or numbers (spaces, _ . - allowed inside).");
    const points = Math.round(Number(body.points) || 0);
    if (points < 0 || points > MAX_POINTS) return bad("Invalid points.");
    const hw = typeof body.hw === "string" && /^[a-z0-9-]{1,40}$/.test(body.hw) ? body.hw : null;
    const progress = typeof body.progress === "string" && body.progress.length <= 20000 ? body.progress : undefined;

    const key = nickKey(nick);
    const taken = await store.get(key);
    if (taken && taken.owner !== owner) return bad("This nickname is already taken.", 409);
    const oldKey = await store.keyOfOwner(owner);
    const prev = taken ?? (oldKey ? await store.get(oldKey) : null);
    const p: Player = { nick, key, owner, points, hw, created: prev?.created ?? now, updated: now, progress: progress ?? prev?.progress };
    await store.save(p, oldKey);
    if (lastWrite.size > 50000) lastWrite.clear();
    lastWrite.set(owner, now); // only saved updates count towards the limit
    const r = await store.rank(points);
    return NextResponse.json({ ok: true, nick, points, rank: r.rank, total: r.total });
  } catch (e) {
    console.error("academy rating POST", e);
    return bad("The rating is temporarily unavailable.", 502);
  }
}

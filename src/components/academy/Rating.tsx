"use client";

import { useEffect, useState } from "react";
import { Check, Copy, KeyRound, Pencil, Trophy, X } from "lucide-react";
import { deviceBySlug } from "./devices";
import { fetchBoard, formatCode, PTS, useProfile, useRating, type Board } from "./profile";
import { Onboarding, RankBadge } from "./Onboarding";

/** Leaderboard, the learner's card and how points are counted. */
export function RatingBoard({ compact = false }: { compact?: boolean }) {
  const profile = useProfile();
  const rating = useRating();
  const [board, setBoard] = useState<Board | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [edit, setEdit] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const nick = profile ? profile.nick : undefined;

  // refresh the table whenever the learner's points or rank change
  useEffect(() => {
    let live = true;
    fetchBoard(nick).then((b) => { if (live) { setBoard(b); setLoaded(true); } });
    return () => { live = false; };
  }, [nick, rating.rank, rating.points, rating.status]);

  const dev = profile ? deviceBySlug(profile.hw) : null;
  const meInTop = board?.top.some((t) => nick && t.nick.toLowerCase() === nick.toLowerCase());
  return (
    <div className={`rb ${compact ? "rb-compact" : ""}`}>
      {profile && (
        <div className="rb-me">
          <div className="rb-avatar" aria-hidden="true">{profile.nick.slice(0, 1).toUpperCase()}</div>
          <div className="rb-who">
            <b>{profile.nick}</b>
            <span>{dev ? `${dev.name} · ${profile.data === "own" ? "own recordings" : "sample data"}` : "No hardware yet"}</span>
          </div>
          <RankBadge r={rating} />
          <button type="button" className="btn-ghost rb-edit" onClick={() => setEdit(true)}><Pencil size={14} /> Change board or nickname</button>
          {rating.status === "conflict" && <p className="rb-warn">Your nickname is now taken by someone else. Press Edit to choose a new one.</p>}
          {rating.status === "offline" && <p className="rb-note">The shared rating isn&apos;t connected on this server yet. Your points are saved on this device.</p>}
          <div className="rb-code">
            <button type="button" className="ob-link" onClick={() => setShowCode(!showCode)}><KeyRound size={13} /> {showCode ? "Hide" : "Show"} my restore code</button>
            {showCode && <span><code>{formatCode(profile.code)}</code><button type="button" onClick={() => { navigator.clipboard?.writeText(formatCode(profile.code)); setCopied(true); setTimeout(() => setCopied(false), 1500); }} aria-label="Copy code">{copied ? <Check size={13} /> : <Copy size={13} />}</button></span>}
          </div>
        </div>
      )}

      <div className="rb-table" role="table" aria-label="Top learners">
        <div className="rb-row rb-head" role="row"><span>#</span><span>Learner</span><span>Hardware</span><span>Points</span></div>
        {!loaded && <p className="rb-empty">Loading the rating…</p>}
        {loaded && !board && <p className="rb-empty">The shared rating isn&apos;t available right now.</p>}
        {board && board.top.length === 0 && <p className="rb-empty">No one is on the rating yet. Be the first!</p>}
        {board?.top.map((t, i) => {
          const me = nick && t.nick.toLowerCase() === nick.toLowerCase();
          const rank = i === 0 || t.points !== board.top[i - 1].points ? i + 1 : board.top.findIndex((x) => x.points === t.points) + 1;
          return (
            <div key={t.nick} className={`rb-row ${me ? "me" : ""}`} role="row">
              <span className={`rb-pos p${rank}`}>{rank <= 3 ? ["🥇", "🥈", "🥉"][rank - 1] : rank}</span>
              <span className="rb-nick">{t.nick}{me && <em> (you)</em>}</span>
              <span className="rb-hw">{deviceBySlug(t.hw)?.name ?? "–"}</span>
              <span className="rb-pts">{t.points.toLocaleString()}</span>
            </div>
          );
        })}
        {board?.me && !meInTop && (
          <>
            <div className="rb-gap" aria-hidden="true">⋯</div>
            <div className="rb-row me" role="row"><span className="rb-pos">{board.me.rank}</span><span className="rb-nick">{board.me.nick}<em> (you)</em></span><span className="rb-hw">{dev?.name ?? "–"}</span><span className="rb-pts">{board.me.points.toLocaleString()}</span></div>
          </>
        )}
        {board && <p className="rb-total">{board.total} learner{board.total === 1 ? "" : "s"} on the rating</p>}
      </div>

      <div className="rb-how">
        <h4><Trophy size={16} /> How points work</h4>
        <ul>
          <li><b>+{PTS.pass}</b> for every test you pass: quizzes, challenges, the electrode game and the final checks.</li>
          <li><b>+{PTS.first}</b> extra on the first try, <b>+{PTS.second}</b> on the second. More tries still pass, without the bonus.</li>
          <li><b>+{PTS.fast}</b> when you finish a lesson&apos;s tests within 1.5× its estimated time, <b>+{PTS.steady}</b> within 3×. Only active time counts.</li>
        </ul>
      </div>

      {edit && <Onboarding editing onDone={() => setEdit(false)} onClose={() => setEdit(false)} />}
    </div>
  );
}

/** "#7 / 152 · 1,240 pts" in a page header; opens the rating. */
export function RatingChip() {
  const rating = useRating();
  const profile = useProfile();
  const [open, setOpen] = useState(false);
  if (!profile) return null;
  return (
    <>
      <button type="button" className="rating-chip" onClick={() => setOpen(true)} title="Open the Academy rating"><RankBadge r={rating} /></button>
      {open && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Academy rating" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="modal-card rb-modal">
            <button type="button" className="modal-x" onClick={() => setOpen(false)} aria-label="Close"><X size={18} /></button>
            <h3><Trophy size={18} style={{ display: "inline", verticalAlign: -3 }} /> Academy rating</h3>
            <RatingBoard compact />
          </div>
        </div>
      )}
    </>
  );
}

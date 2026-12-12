"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Copy, Cpu, Database, KeyRound, Loader2, Trophy, Upload, X } from "lucide-react";
import { Octa } from "./Guide";
import { DEVICES, deviceBySlug, IRONBCI_SAMPLE } from "./devices";
import { checkNick, formatCode, loadProfile, newCode, restoreFromCode, saveProfile, useProfile, useRating, type Profile } from "./profile";
import "./academy.css";

type Step = "nick" | "hw" | "device" | "data" | "done";
const NICK = /^[\p{L}\p{N}][\p{L}\p{N} _.\-]{1,18}[\p{L}\p{N}]$/u;

/** Shows the onboarding instead of the Academy until the learner has a profile. */
export function AcademyGate({ children }: { children: React.ReactNode }) {
  const profile = useProfile();
  const [show, setShow] = useState(false);
  // a new learner stays in the onboarding until they press "Enter the Academy"
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the profile is only known after hydration
  useEffect(() => { if (profile === false) setShow(true); }, [profile]);
  if (show) return <Onboarding onDone={() => { setShow(false); window.scrollTo({ top: 0 }); }} />;
  return <>{children}</>;
}

export function Onboarding({ onDone, onClose, editing = false }: { onDone: () => void; onClose?: () => void; editing?: boolean }) {
  // editing an existing profile opens on the summary, where each answer can be changed
  const [step, setStep] = useState<Step>(editing ? "done" : "nick");
  const existing = useMemo(() => (typeof window !== "undefined" ? loadProfile() : null), []);
  const [nick, setNick] = useState(existing?.nick ?? "");
  const [remote, setRemote] = useState<{ nick: string; status: "ok" | "taken" | "offline" } | null>(null);
  const [hw, setHw] = useState<string | null>(existing?.hw ?? null);
  const [restore, setRestore] = useState<{ open: boolean; code: string; busy: boolean; err: string | null }>({ open: false, code: "", busy: false, err: null });
  const rating = useRating();
  const dev = deviceBySlug(hw);

  // live nickname check: format here, availability on the server (the learner's own nickname is always fine)
  const n = nick.trim();
  const local = !n ? "idle" : !NICK.test(n) ? "invalid" : existing && existing.nick.toLowerCase() === n.toLowerCase() ? "ok" : null;
  useEffect(() => {
    if (local) return;
    const t = window.setTimeout(async () => {
      const r = await checkNick(n);
      setRemote({ nick: n, status: "offline" in r ? "offline" : r.available ? "ok" : "taken" });
    }, 350);
    return () => window.clearTimeout(t);
  }, [n, local]);
  const check = local ?? (remote && remote.nick === n ? remote.status : "checking");

  const save = (patch: Partial<Profile>) => {
    const cur = loadProfile();
    const p: Profile = { nick: nick.trim().replace(/\s+/g, " "), code: cur?.code ?? newCode(), hasHw: cur?.hasHw ?? false, hw: cur?.hw ?? null, data: cur?.data ?? "sample", created: cur?.created ?? Date.now(), ...patch };
    saveProfile(p);
    return p;
  };
  const steps: Step[] = hw !== null || step === "device" || step === "data" ? ["nick", "hw", "device", "data", "done"] : ["nick", "hw", "done"];
  const at = steps.indexOf(step);
  const canNick = check === "ok" || check === "offline";

  const octa: Record<Step, string> = {
    nick: editing ? "Want a new nickname? It's how you appear in the rating." : "Hi, I'm Octa! Before we start: what should I call you? Your nickname appears in the Academy rating.",
    hw: "Nice to meet you! Do you have a PiEEG board? Then you can learn on your own brain signals.",
    device: "Which board do you have? I'll set up the lessons for it.",
    data: `What should we learn on: recordings from your ${dev?.name ?? "board"}, or a ready-made sample?`,
    done: "You're all set. Every test you pass earns points and moves you up the rating.",
  };

  return (
    <div className={`ob ${editing ? "ob-modal" : ""}`} role={editing ? "dialog" : undefined} aria-modal={editing || undefined} aria-label="Academy profile">
      <div className="ob-card">
        {onClose && <button type="button" className="ob-x" onClick={onClose} aria-label="Close"><X size={18} /></button>}
        <div className="ob-top">
          <span className="ob-brand">PiEEG Academy</span>
          <ol className="ob-steps" aria-label="Progress">{steps.map((s, i) => <li key={s} className={i < at ? "past" : i === at ? "on" : ""} />)}</ol>
          {loadProfile() && <RankBadge r={rating} />}
        </div>
        <div className="ob-octa">
          <Octa mood={step === "done" ? "party" : step === "nick" ? "happy" : "talk"} size={96} />
          <p className="ob-say">{octa[step]}</p>
        </div>

        {step === "nick" && (
          <form className="ob-body" onSubmit={(e) => { e.preventDefault(); if (!canNick) return; save({}); setStep(editing ? "done" : "hw"); }}>
            <h2>Choose your nickname</h2>
            <label className={`ob-input ${check}`}>
              <input autoFocus value={nick} maxLength={20} onChange={(e) => setNick(e.target.value)} placeholder="e.g. AlphaWave_42" aria-describedby="nick-help" autoComplete="nickname" />
              <span className="ob-status" aria-live="polite">
                {check === "checking" && <Loader2 size={16} className="spin" />}
                {check === "ok" && <><Check size={16} /> available</>}
                {check === "taken" && "taken"}
              </span>
            </label>
            <p id="nick-help" className="ob-help">
              {check === "invalid" ? "Use 3–20 letters or numbers. Spaces, _ . - are fine inside." : check === "taken" ? "Someone already has this nickname. Try another one." : check === "offline" ? "The shared rating isn't connected here, so your points stay on this device for now." : "3–20 characters. No email or password needed."}
            </p>
            <div className="ob-actions">
              <button type="submit" className="btn-primary" disabled={!canNick}>{editing ? "Save" : "Continue"} <ArrowRight size={16} /></button>
            </div>
            {!editing && (
              <div className="ob-restore">
                {!restore.open
                  ? <button type="button" className="ob-link" onClick={() => setRestore({ ...restore, open: true })}><KeyRound size={14} /> I already have a restore code</button>
                  : (
                    <div className="ob-restore-box">
                      <input value={restore.code} onChange={(e) => setRestore({ ...restore, code: e.target.value, err: null })} placeholder="xxxx-xxxx-xxxx-xxxx-xxxx-xxxx-xxxx-xxxx" aria-label="Restore code" />
                      <button type="button" className="btn-ghost" disabled={restore.busy} onClick={async () => {
                        setRestore({ ...restore, busy: true, err: null });
                        const r = await restoreFromCode(restore.code);
                        if (r.ok) { const p = loadProfile(); setNick(p?.nick ?? ""); setHw(p?.hw ?? null); setRestore({ open: false, code: "", busy: false, err: null }); setStep("done"); }
                        else setRestore({ ...restore, busy: false, err: r.error });
                      }}>{restore.busy ? <Loader2 size={14} className="spin" /> : "Restore"}</button>
                      {restore.err && <p className="ob-err">{restore.err}</p>}
                    </div>
                  )}
              </div>
            )}
          </form>
        )}

        {step === "hw" && (
          <div className="ob-body">
            <h2>Do you have PiEEG hardware?</h2>
            <div className="ob-choice">
              <button type="button" onClick={() => setStep("device")}><Cpu size={28} /><b>Yes, I have a board</b><span>Learn on recordings from your own device.</span></button>
              <button type="button" onClick={() => { setHw(null); save({ hasHw: false, hw: null, data: "sample" }); setStep("done"); }}><Database size={28} /><b>No, not yet</b><span>No problem: every lesson comes with a real EEG recording.</span></button>
            </div>
            <div className="ob-actions"><button type="button" className="btn-ghost" onClick={() => setStep(editing ? "done" : "nick")}><ArrowLeft size={16} /> Back</button></div>
          </div>
        )}

        {step === "device" && (
          <div className="ob-body">
            <h2>Pick your hardware</h2>
            <div className="ob-devices">
              {DEVICES.map((d) => (
                <button key={d.slug} type="button" className={hw === d.slug ? "on" : ""} onClick={() => { setHw(d.slug); setStep("data"); }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.image} alt="" loading="lazy" />
                  <b>{d.name}</b><span>{d.channels} ch · {d.chip}</span>
                </button>
              ))}
            </div>
            <div className="ob-actions"><button type="button" className="btn-ghost" onClick={() => setStep("hw")}><ArrowLeft size={16} /> Back</button></div>
          </div>
        )}

        {step === "data" && dev && (
          <div className="ob-body">
            <h2>What do you want to learn on?</h2>
            <div className="ob-choice">
              <button type="button" onClick={() => { save({ hasHw: true, hw: dev.slug, data: "own" }); setStep("done"); }}>
                <Upload size={28} /><b>My own {dev.name} recordings</b>
                <span>When a chapter starts, drop a CSV or Excel file from your board. We preset {dev.fs} Hz and {dev.channels} channel{dev.channels > 1 ? "s" : ""}{dev.ads1299 ? " and the ADS1299 µV conversion" : ""}. It never leaves your browser.</span>
              </button>
              <button type="button" onClick={() => { save({ hasHw: true, hw: dev.slug, data: "sample" }); setStep("done"); }}>
                <Database size={28} /><b>{dev.sample ? `A sample from ${dev.name}` : "A sample recording"}</b>
                <span>{dev.sample ? `${dev.sample.label}, recorded with this board.` : `We don't have a ${dev.name} sample yet, so you'll learn on an IronBCI recording (${IRONBCI_SAMPLE.label.split(" · ").slice(1, 3).join(", ")})${dev.ads1299 ? ", made with the same ADS1299 chip" : ""}. You can switch to your own data any time.`}</span>
              </button>
            </div>
            <div className="ob-actions"><button type="button" className="btn-ghost" onClick={() => setStep("device")}><ArrowLeft size={16} /> Back</button></div>
          </div>
        )}

        {step === "done" && <Welcome rating={rating} editing={editing} onDone={onDone} onGo={(s) => { if (s === "data") { const cur = loadProfile(); setHw(cur?.hw ?? null); } setStep(s); }} />}
      </div>
    </div>
  );
}

function Welcome({ rating, editing, onDone, onGo }: { rating: ReturnType<typeof useRating>; editing: boolean; onDone: () => void; onGo: (s: Step) => void }) {
  const p = loadProfile();
  const [copied, setCopied] = useState(false);
  if (!p) return null;
  const dev = deviceBySlug(p.hw);
  return (
    <div className="ob-body ob-done">
      <h2>{editing ? "Your profile" : `Welcome, ${p.nick}!`}</h2>
      <div className="ob-rank">
        <Trophy size={30} />
        {rating.status === "online" && rating.rank
          ? <div><b>#{rating.rank}</b><span>of {rating.total} learners · {rating.points} points</span></div>
          : rating.status === "loading" ? <div><b>…</b><span>Finding your place in the rating</span></div>
          : rating.status === "conflict" ? <div><b>Nickname taken</b><span>Someone took this nickname. Please choose another.</span></div>
          : <div><b>{rating.points} points</b><span>The shared rating isn&apos;t connected here; your points are saved on this device.</span></div>}
      </div>
      <ul className="ob-summary">
        <li><b>Nickname</b><span>{p.nick}</span><button type="button" className="ob-change" onClick={() => onGo("nick")}>Change</button></li>
        <li><b>Hardware</b><span>{dev ? dev.name : "None yet: you'll use our recordings"}</span><button type="button" className="ob-change" onClick={() => onGo("hw")}>{dev ? "Choose another board" : "I have a board"}</button></li>
        {dev && <li><b>Data</b><span>{p.data === "own" ? `Your own ${dev.name} recordings` : dev.sample ? `Sample from ${dev.name}` : "IronBCI sample recording"}</span><button type="button" className="ob-change" onClick={() => onGo("data")}>Change</button></li>}
      </ul>
      <div className="ob-code">
        <p><KeyRound size={15} /> <b>Your restore code.</b> Keep it to continue on another device or browser. Nobody else can see it.</p>
        <div><code>{formatCode(p.code)}</code><button type="button" className="btn-ghost" onClick={() => { navigator.clipboard?.writeText(formatCode(p.code)); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy"}</button></div>
      </div>
      <div className="ob-actions">
        <button type="button" className="btn-primary" onClick={onDone}>{editing ? "Done" : "Enter the Academy"} <ArrowRight size={16} /></button>
      </div>
    </div>
  );
}

export function RankBadge({ r }: { r: ReturnType<typeof useRating> }) {
  return (
    <span className={`rank-badge ${r.status}`} title="Your place in the Academy rating">
      <Trophy size={14} />
      {r.status === "online" && r.rank ? <>#{r.rank}<em>/{r.total}</em></> : r.status === "loading" ? "…" : "offline"}
      <i>{r.points} pts</i>
    </span>
  );
}

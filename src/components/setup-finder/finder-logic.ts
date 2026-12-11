/**
 * Setup Finder: turns a visitor's answers (or a sentence they type) into a ranked hardware recommendation.
 * Pure data + functions, no React, so the scoring can be tested on its own.
 *
 * To tune recommendations, edit PROFILES (what each board is good at) and the weights in scoreProduct().
 */

export type Signal = "EEG" | "EMG" | "ECG" | "EOG";
export type Goal = "robotics" | "vr" | "research" | "learn" | "neurofeedback" | "sleep" | "ml" | "sports" | "games";
export type Platform = "rpi" | "wireless" | "headset" | "arduino" | "stm32" | "jetson" | "any";
export type Mobility = "desk" | "moving" | "wearable";
export type Level = "first" | "coder" | "lab";

export type Answers = {
  signals: Signal[];
  goals: Goal[];
  platform: Platform | null;
  channels: number | null;
  mobility: Mobility | null;
  level: Level | null;
  /** Typed "face" / "facial": favours the VR face interface. */
  face?: boolean;
};

export const EMPTY: Answers = { signals: [], goals: [], platform: null, channels: null, mobility: null, level: null };

export const SIGNALS: { id: Signal; label: string; body: string; hint: string }[] = [
  { id: "EEG", label: "Brain", body: "EEG", hint: "Focus, alpha, ERPs, BCI" },
  { id: "EMG", label: "Muscle", body: "EMG", hint: "Gestures, grip, effort" },
  { id: "ECG", label: "Heart", body: "ECG", hint: "Heartbeat, HRV" },
  { id: "EOG", label: "Eyes", body: "EOG", hint: "Blinks, eye movement" },
];

export const GOALS: { id: Goal; label: string; hint: string; emoji: string }[] = [
  { id: "robotics", label: "Robotics & control", hint: "Robot arm, prosthetic, drone", emoji: "🤖" },
  { id: "vr", label: "VR / XR", hint: "Meta Quest, avatars, games", emoji: "🥽" },
  { id: "research", label: "Research lab", hint: "Studies, ERPs, papers", emoji: "🔬" },
  { id: "learn", label: "Learn & teach", hint: "First project, classroom", emoji: "🎓" },
  { id: "neurofeedback", label: "Neurofeedback", hint: "Focus, meditation, calm", emoji: "🧘" },
  { id: "sleep", label: "Sleep", hint: "Overnight, comfortable", emoji: "🌙" },
  { id: "ml", label: "AI / ML", hint: "Real-time models on GPU", emoji: "🧠" },
  { id: "sports", label: "Sports & rehab", hint: "Training, recovery", emoji: "🏃" },
  { id: "games", label: "Games & play", hint: "Brain games, experiments", emoji: "🎮" },
];

export const PLATFORMS: { id: Platform; label: string; hint: string }[] = [
  { id: "rpi", label: "Raspberry Pi", hint: "Python on Linux" },
  { id: "wireless", label: "Laptop, wireless", hint: "Bluetooth to PC / Mac" },
  { id: "headset", label: "Phone or VR headset", hint: "Android, Meta Quest" },
  { id: "arduino", label: "Arduino / ESP32", hint: "Simple C++ sketches" },
  { id: "stm32", label: "STM32", hint: "Embedded, low power" },
  { id: "jetson", label: "NVIDIA Jetson", hint: "On-device AI" },
  { id: "any", label: "Not sure", hint: "Pick the easiest" },
];

export const CHANNEL_STOPS = [1, 8, 16, 24, 32, 128];

export const MOBILITY: { id: Mobility; label: string; hint: string }[] = [
  { id: "desk", label: "At a desk", hint: "Cables are fine" },
  { id: "moving", label: "Moving around", hint: "Walking, sport, robots" },
  { id: "wearable", label: "Worn all day / in VR", hint: "Light, wireless" },
];

export const LEVELS: { id: Level; label: string; hint: string }[] = [
  { id: "first", label: "First project", hint: "Guide me" },
  { id: "coder", label: "I code a bit", hint: "Python / Arduino" },
  { id: "lab", label: "Research lab", hint: "Precision, many channels" },
];

/** What each board is good at. Slugs match STORE_PRODUCTS. */
type Profile = {
  signals: Signal[];
  platforms: Platform[];
  channels: number;
  maxChannels?: number;
  wireless: boolean;
  wearable?: boolean;
  goals: Goal[];
  levels: Level[];
  why: string; // one-line pitch shown in results
  /**
   * Not a standard EEG front end (Octopus family uses the ADS131M08, not the ADS1299).
   * Only recommended when the visitor picks one of these goals, and then with a note.
   */
  onlyFor?: Goal[];
};

export const PROFILES: Record<string, Profile> = {
  pieeg: { signals: ["EEG", "EMG", "ECG", "EOG"], platforms: ["rpi"], channels: 8, wireless: false, goals: ["learn", "research", "neurofeedback", "robotics"], levels: ["first", "coder", "lab"], why: "The classic Raspberry Pi shield: 8 channels and Python straight away." },
  "pieeg-16": { signals: ["EEG", "EMG", "ECG", "EOG"], platforms: ["rpi"], channels: 16, wireless: false, goals: ["research", "neurofeedback", "robotics"], levels: ["coder", "lab"], why: "16 channels on a Raspberry Pi for wider head coverage." },
  "pieeg-24": { signals: ["EEG", "EMG", "ECG", "EOG"], platforms: ["rpi"], channels: 24, wireless: false, goals: ["research"], levels: ["lab"], why: "24 channels on a Raspberry Pi: dense coverage, still Python-first." },
  "octopus-16": { signals: ["EEG", "EMG", "ECG"], platforms: ["wireless", "arduino"], channels: 16, wireless: true, wearable: true, goals: ["games", "research"], levels: ["coder", "lab"], why: "16 wireless channels on an ESP32 for games and experiments.", onlyFor: ["games", "research"] },
  "octobio-kit": { signals: ["EEG", "EMG", "ECG"], platforms: ["arduino", "any"], channels: 16, wireless: true, goals: ["games", "research"], levels: ["first", "coder"], why: "Octopus 16 plus an Arduino kit and browser blocks: brain games, no install.", onlyFor: ["games", "research"] },
  ironbci: { signals: ["EEG", "EMG", "ECG", "EOG"], platforms: ["wireless", "headset", "stm32"], channels: 8, wireless: true, wearable: true, goals: ["robotics", "neurofeedback", "sports", "sleep", "vr"], levels: ["first", "coder", "lab"], why: "8-channel wireless board on a battery: streams to phone, PC or headset." },
  "ironbci-16": { signals: ["EEG", "EMG", "ECG", "EOG"], platforms: ["wireless", "headset"], channels: 16, wireless: true, wearable: true, goals: ["robotics", "neurofeedback", "sports", "research"], levels: ["coder", "lab"], why: "16 wireless channels in the IronBCI family." },
  "ironbci-32": { signals: ["EEG", "EMG", "ECG", "EOG"], platforms: ["stm32", "wireless"], channels: 32, wireless: false, goals: ["research", "ml"], levels: ["lab"], why: "32 research-grade channels on STM32H7, BrainFlow support." },
  "ironbci-128": { signals: ["EEG"], platforms: ["stm32", "any"], channels: 128, wireless: false, goals: ["research"], levels: ["lab"], why: "128 channels for high-density brain maps (in development)." },
  "aura-emg": { signals: ["EMG", "EEG", "ECG"], platforms: ["headset", "wireless"], channels: 8, wireless: true, wearable: true, goals: ["vr", "robotics", "sports"], levels: ["first", "coder", "lab"], why: "EMG + motion bracelet: muscle input for VR, robots and sport (in development)." },
  "octopus-headband": { signals: ["EEG"], platforms: ["wireless", "any"], channels: 16, maxChannels: 48, wireless: true, wearable: true, goals: ["games", "research"], levels: ["first", "coder"], why: "Soft headband with 16–48 channels for games and experiments (in development).", onlyFor: ["games", "research"] },
  "pieeg-xr": { signals: ["EEG", "EMG"], platforms: ["headset"], channels: 8, wireless: true, wearable: true, goals: ["vr", "neurofeedback"], levels: ["first", "coder", "lab"], why: "Neural face interface that clips into a VR headset." },
  "xr-16": { signals: ["EEG", "EMG"], platforms: ["headset"], channels: 16, wireless: true, wearable: true, goals: ["vr", "research"], levels: ["coder", "lab"], why: "16-channel version of the VR face interface." },
  ardeeg: { signals: ["EEG", "EMG", "ECG", "EOG"], platforms: ["arduino"], channels: 8, wireless: false, goals: ["learn", "robotics"], levels: ["first", "coder"], why: "8 channels on Arduino UNO R4 WiFi: simple sketches, easy wiring." },
  easyexg: { signals: ["EMG", "ECG", "EOG", "EEG"], platforms: ["arduino", "stm32", "any"], channels: 1, wireless: false, goals: ["learn", "robotics", "sports"], levels: ["first", "coder"], why: "1-channel ExG board for any microcontroller: the cheapest way to start." },
  microbci: { signals: ["EEG", "EMG", "ECG", "EOG"], platforms: ["stm32"], channels: 8, wireless: false, goals: ["learn", "robotics", "research"], levels: ["coder", "lab"], why: "8 channels on an STM32 NUCLEO-WB55 for embedded work." },
  jneeg: { signals: ["EEG", "EMG", "ECG", "EOG"], platforms: ["jetson"], channels: 8, wireless: false, goals: ["ml", "research", "robotics"], levels: ["coder", "lab"], why: "8 channels on a Jetson Nano: run neural networks next to the signal." },
};

export type Scored = { slug: string; score: number; pct: number; reasons: string[]; warnings: string[] };

const has = <T,>(a: T[], b: T[]) => b.every((x) => a.includes(x));

/** Score one board. Returns a 0–100 match and the human reasons behind it. */
export function scoreProduct(slug: string, a: Answers, available: boolean): Scored {
  const p = PROFILES[slug];
  let s = 0, max = 0;
  const reasons: string[] = [], warnings: string[] = [];

  if (a.signals.length) {
    max += 30;
    if (has(p.signals, a.signals)) {
      s += 30;
      reasons.push(`Reads ${a.signals.join(" + ")}`);
    } else {
      s -= 30;
      warnings.push(`No ${a.signals.filter((x) => !p.signals.includes(x)).join(" / ")} input`);
    }
    // EMG-first boards get a nudge when muscle is the only thing asked for
    if (a.signals.length === 1 && a.signals[0] === "EMG" && (slug === "aura-emg" || slug === "easyexg")) s += 6;
  }
  if (a.goals.length) {
    max += 20;
    const hit = a.goals.filter((g) => p.goals.includes(g));
    s += 20 * (hit.length / a.goals.length);
    if (a.goals.includes(p.goals[0])) s += 4; // the board's main use case
    s += (4 * hit.length) / p.goals.length; // specialists beat all-rounders
    if (hit.length) reasons.push(`Made for ${hit.map((g) => GOALS.find((x) => x.id === g)!.label.toLowerCase()).join(", ")}`);
  }
  if (a.platform && a.platform !== "any") {
    max += 25;
    if (p.platforms.includes(a.platform)) {
      s += 25;
      reasons.push(`Runs on ${PLATFORMS.find((x) => x.id === a.platform)!.label}`);
    } else s -= 10;
  } else if (a.platform === "any") {
    max += 10;
    if (p.levels.includes("first")) s += 10;
  }
  if (a.channels) {
    max += 20;
    const top = p.maxChannels ?? p.channels;
    if (top < a.channels) {
      const short = a.channels / top;
      s += short <= 1.5 ? 6 : -12;
      warnings.push(`${top} channel${top > 1 ? "s" : ""} (you asked for ${a.channels})`);
    } else {
      const over = top / a.channels;
      s += over <= 1 ? 20 : over <= 2 ? 15 : over <= 4 ? 8 : 2;
      reasons.push(`${p.maxChannels ? `${p.channels}–${p.maxChannels}` : p.channels} channel${top > 1 ? "s" : ""}`);
    }
  }
  if (a.mobility) {
    max += 15;
    if (a.mobility === "desk") s += p.wireless ? 10 : 15;
    else if (p.wireless) {
      s += a.mobility === "wearable" && !p.wearable ? 9 : 15;
      reasons.push(a.mobility === "wearable" ? "Wireless and wearable" : "Wireless, on a battery");
    } else {
      s -= 8;
      warnings.push("Needs a cable");
    }
  }
  if (a.level) {
    max += 10;
    if (p.levels.includes(a.level)) s += 10;
    if (a.level === "first" && !p.levels.includes("first")) warnings.push("Better for experienced users");
  }
  if (p.onlyFor) {
    // games: fine; research: allowed, but standard ADS1299 boards should win
    if (!a.goals.includes("games")) s -= 12;
    warnings.push("Not a standard EEG front end (ADS131M08)");
  }
  if (a.face && (slug === "pieeg-xr" || slug === "xr-16")) {
    s += 10;
    reasons.unshift("Reads your face from inside the VR headset");
  }
  max += 5;
  if (available) s += 5;
  // a little headroom so only a near-perfect fit reaches the high 90s
  const pct = max <= 5 ? 0 : Math.max(0, Math.min(98, Math.round((100 * s) / (max + 8))));
  return { slug, score: s, pct, reasons, warnings };
}

/** Octopus-family boards only show up for the goals in their `onlyFor`. */
export function eligible(slug: string, a: Answers): boolean {
  const only = PROFILES[slug].onlyFor;
  return !only || a.goals.some((g) => only.includes(g));
}

export function rank(a: Answers, availability: Record<string, boolean>): Scored[] {
  return Object.keys(PROFILES)
    .filter((slug) => eligible(slug, a))
    .map((slug) => scoreProduct(slug, a, availability[slug] ?? true))
    .sort((x, y) => y.score - x.score || y.pct - x.pct);
}

/** Accessories that complete a setup. */
export function addOnsFor(slug: string, a: Answers): string[] {
  const out: string[] = [];
  const p = PROFILES[slug];
  const eeg = a.signals.length === 0 || a.signals.includes("EEG");
  const body = a.signals.some((s) => s !== "EEG");
  const isHeadOnly = ["pieeg-xr", "xr-16", "octopus-headband", "aura-emg", "octobio-kit"].includes(slug);
  if (eeg && !isHeadOnly) {
    const ch = Math.min(p.channels, a.channels ?? p.channels);
    if (ch >= 32 && slug === "ironbci-32") out.push("32ch-wet-cap");
    else if (ch >= 16 && ["pieeg-16", "octopus-16", "ironbci-16"].includes(slug)) out.push("16ch-cap");
    else if (ch >= 8 && p.channels >= 8 && p.channels <= 16) out.push(a.level === "lab" ? "8ch-wet-cap" : "8ch-dry-cap");
  }
  if (body && !["aura-emg", "pieeg-xr", "xr-16"].includes(slug)) out.push("emg-kit");
  if (slug === "pieeg" || slug === "pieeg-16") out.push("pieeg-pi5-enclosure");
  if (slug === "octopus-16") out.push("octopus-16-enclosure");
  if (slug === "ironbci-32") out.push("ironbci-32-enclosure");
  return out;
}

/** Free-text understanding: "control a robot arm with my muscles" → robotics + EMG. */
const RULES: { re: RegExp; apply: (a: Answers) => void; tag: string }[] = [
  { re: /\b(brain|eeg|mind|thought|alpha|bci|focus|attention|p300|ssvep|erp)/i, apply: (a) => add(a.signals, "EEG"), tag: "Brain · EEG" },
  { re: /\b(muscle|emg|gesture|grip|finger|hand|forearm|myo|fist)/i, apply: (a) => add(a.signals, "EMG"), tag: "Muscle · EMG" },
  { re: /\b(heart|ecg|ekg|pulse|hrv|cardio)/i, apply: (a) => add(a.signals, "ECG"), tag: "Heart · ECG" },
  { re: /\b(eye|blink|eog|gaze)/i, apply: (a) => add(a.signals, "EOG"), tag: "Eyes · EOG" },
  { re: /\b(robot|robotic|arm|prosthe|drone|wheelchair|car|rover|exoskeleton)/i, apply: (a) => add(a.goals, "robotics"), tag: "Robotics" },
  { re: /\b(face|facial|expression|smile|jaw)/i, apply: (a) => { add(a.signals, "EMG"); add(a.goals, "vr"); a.face = true; }, tag: "Face · EMG" },
  { re: /\b(vr|xr|quest|headset|metaverse|vrchat|avatar|unity)/i, apply: (a) => { add(a.goals, "vr"); a.platform ??= "headset"; }, tag: "VR / XR" },
  { re: /\b(research|lab|study|studies|paper|clinic|clinical|experiment|thesis|phd)/i, apply: (a) => { add(a.goals, "research"); a.level ??= "lab"; }, tag: "Research" },
  { re: /(?<!(deep|machine) )\blearn|\b(school|student|class|teach|beginner|first project|hobby|kid|education)/i, apply: (a) => { add(a.goals, "learn"); a.level ??= "first"; }, tag: "Learning" },
  { re: /\b(meditat|neurofeedback|relax|calm|stress|mindful)/i, apply: (a) => add(a.goals, "neurofeedback"), tag: "Neurofeedback" },
  { re: /\b(sleep|dream|night)/i, apply: (a) => { add(a.goals, "sleep"); a.mobility ??= "wearable"; }, tag: "Sleep" },
  { re: /\b(ml|ai|machine learning|deep learning|neural net|model|classif)/i, apply: (a) => add(a.goals, "ml"), tag: "AI / ML" },
  { re: /\b(sport|gym|fitness|rehab|recovery|athlete|training|football|run)/i, apply: (a) => { add(a.goals, "sports"); a.mobility ??= "moving"; }, tag: "Sports & rehab" },
  { re: /\b(game|gaming|play|fun|toy|experiment)/i, apply: (a) => add(a.goals, "games"), tag: "Games & play" },
  { re: /\b(raspberry|rpi|pi ?[345])\b/i, apply: (a) => { a.platform = "rpi"; }, tag: "Raspberry Pi" },
  { re: /\b(arduino|esp32)/i, apply: (a) => { a.platform = "arduino"; }, tag: "Arduino" },
  { re: /\bstm32/i, apply: (a) => { a.platform = "stm32"; }, tag: "STM32" },
  { re: /\bjetson/i, apply: (a) => { a.platform = "jetson"; add(a.goals, "ml"); }, tag: "Jetson" },
  { re: /\b(phone|android|iphone|mobile app)/i, apply: (a) => { a.platform = "headset"; }, tag: "Phone" },
  { re: /\b(wireless|bluetooth|ble|portable|walk)/i, apply: (a) => { a.mobility ??= "moving"; }, tag: "Wireless" },
];
function add<T>(arr: T[], v: T) {
  if (!arr.includes(v)) arr.push(v);
}

export function parseIntent(text: string, base: Answers = EMPTY): { answers: Answers; tags: string[] } {
  const a: Answers = { ...base, signals: [...base.signals], goals: [...base.goals] };
  const tags: string[] = [];
  for (const r of RULES)
    if (r.re.test(text)) {
      r.apply(a);
      tags.push(r.tag);
    }
  const m = text.match(/(\d{1,3})\s*-?\s*(ch\b|chan|channel|electrode)/i);
  if (m) {
    const n = Number(m[1]);
    a.channels = CHANNEL_STOPS.reduce((best, c) => (Math.abs(c - n) < Math.abs(best - n) ? c : best), CHANNEL_STOPS[0]);
    tags.push(`${a.channels} channels`);
  }
  return { answers: a, tags };
}

export function answeredCount(a: Answers): number {
  return [a.signals.length || a.goals.length, a.platform, a.channels, a.mobility, a.level].filter(Boolean).length;
}

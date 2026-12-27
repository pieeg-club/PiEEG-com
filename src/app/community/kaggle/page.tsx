import { Metadata } from "next";
import Link from "next/link";
import {
  Trophy,
  Calendar,
  Users,
  ExternalLink,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Database,
  FileText,
  Hand,
  Activity,
  Target,
  Award,
  Newspaper,
  Quote,
  BookOpen,
  Flag,
  Rocket,
  Watch,
  Gauge,
  Layers,
  ShieldCheck,
  Brain,
  Send,
  FileSpreadsheet,
  FolderGit2,
  PlayCircle,
  Bell,
} from "lucide-react";
import SetupVideo from "@/components/store/SetupVideo";
import UpcomingSubscribe from "@/components/upcoming-store/UpcomingSubscribe";

const KAGGLE_URL =
  "https://www.kaggle.com/competitions/vr-calibration-free-emg-challenge-pieeg";
const KAGGLE_DISCUSSION_URL =
  "https://www.kaggle.com/competitions/vr-calibration-free-emg-challenge-pieeg/discussion/763586";
const AURANET_URL = "https://huggingface.co/pieeg/Aura_Net";
const AURA_URL = "https://aura.pieeg.com";
const PIEEG_KAGGLE_PROFILE = "https://www.kaggle.com/pieegbiolabplatform/code";
const RESULTS_GITHUB_URL = "https://github.com/pieeg-club/Aura/tree/main/Kaggle_Challenge";
const CALIBRATE_GITHUB_URL = "https://github.com/pieeg-club/Aura/tree/main/Auto_Calibrate_Software";
const LIVE_TEST_VIDEO = {
  youtubeId: "AemgOgaBZrA",
  title: "Aura EMG Challenge: how the models were tested live on the real device",
  length: "4:49",
  note: "Recording of the live test: 14 models, the same EMG windows, new users, no calibration.",
};

// Final ranking: live test on the Aura wristband, 23 Dec 2026 (330 trials, 2 new users, no calibration).
const WINNERS = [
  { rank: 1, name: "Anthoneo", f1: "0.273", correct: 95, prize: "$500" },
  { rank: 2, name: "Krishna", f1: "0.247", correct: 87, prize: "$300" },
  { rank: 3, name: "Emre Cirak", f1: "0.240", correct: 83, prize: "$200" },
  { rank: 4, name: "Omer Kiraz", f1: "0.238", correct: 95, prize: "" },
  { rank: 5, name: "Swandip Singha", f1: "0.234", correct: 89, prize: "" },
];

export const metadata: Metadata = {
  title: "Aura: Calibration-Free EMG Challenge on Kaggle | PiEEG Community",
  description:
    "PiEEG's first Kaggle competition is complete: 930 entrants, 458 teams and 5,560 submissions. 14 models were tested live on the Aura wristband with new users; Anthoneo won. Results, video and code on GitHub. Next: the PiEEG XR Kaggle challenge.",
  alternates: {
    canonical: "https://pieeg.com/community/kaggle",
  },
  openGraph: {
    title: "Aura: Calibration-Free EMG Challenge | Kaggle x PiEEG",
    description:
      "930 entrants, 458 teams, 5,560 submissions. Calibration-free gesture recognition from Aura wrist EMG, verified live on the real device.",
    url: "https://pieeg.com/community/kaggle",
    images: ["/news-images/aura-kaggle-challenge.jpg"],
  },
};

const STATS = [
  { value: "930", label: "Entrants", Icon: Users },
  { value: "474", label: "Participants", Icon: Brain },
  { value: "458", label: "Teams", Icon: Flag },
  { value: "5,560", label: "Submissions", Icon: Send },
];

const PRIZES = [
  {
    place: "1st Place",
    reward: "$500",
    note: "+ Certificate",
    accent:
      "border-amber-300 dark:border-amber-700/80 bg-amber-50/70 dark:bg-amber-950/30",
    badge: "bg-amber-500 text-zinc-950",
  },
  {
    place: "2nd Place",
    reward: "$300",
    note: "+ Certificate",
    accent:
      "border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/70",
    badge: "bg-zinc-300 text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100",
  },
  {
    place: "3rd Place",
    reward: "$200",
    note: "+ Certificate",
    accent:
      "border-orange-300/80 dark:border-orange-800/70 bg-orange-50/50 dark:bg-orange-950/25",
    badge: "bg-orange-400 text-zinc-950",
  },
];

const STORY = [
  {
    when: "Oct 2026",
    title: "Challenge launched on Kaggle",
    text: "PiEEG's first Kaggle competition opened with real Aura recordings, collected and labelled with Aura Dataset Lab, plus the open AuraNet baseline on Hugging Face.",
    Icon: Rocket,
    state: "done",
  },
  {
    when: "Nov 2026",
    title: "120+ teams in the first 12 days",
    text: "Researchers and ML engineers from around the world started building calibration-free gesture models and climbing the leaderboard.",
    Icon: Users,
    state: "done",
  },
  {
    when: "Nov 2026",
    title: "Kaggle phase closed",
    text: "930 entrants, 474 participants and 458 teams made 5,560 submissions. Late submissions remain open on Kaggle for learning.",
    Icon: Flag,
    state: "done",
  },
  {
    when: "Dec 2026",
    title: "Live test on the Aura device",
    text: "14 submitted models ran live on the real Aura wristband: 2 new users, 330 trials, every model on exactly the same EMG windows, no calibration.",
    Icon: Watch,
    state: "done",
  },
  {
    when: "Dec 2026",
    title: "Winners announced",
    text: "Anthoneo won ($500), Krishna came 2nd ($300) and Emre Cirak 3rd ($200). The top 5 received certificates. Results and test software are open on GitHub.",
    Icon: Trophy,
    state: "done",
  },
  {
    when: "Next",
    title: "PiEEG XR Kaggle challenge",
    text: "Our next competition uses PiEEG XR, EEG and EMG inside a VR headset. Subscribe below to get the launch date first.",
    Icon: Rocket,
    state: "now",
  },
];

const GESTURES = [
  { label: "rest", desc: "Relax the hand without deliberately contracting the muscles." },
  { label: "fist", desc: "Close the hand into a fist." },
  { label: "open", desc: "Open the hand and spread the fingers." },
  { label: "point", desc: "Extend the index finger while curling the other fingers." },
  { label: "pinch", desc: "Touch the thumb to the index finger." },
  { label: "thumb-up", desc: "Raise the thumb with the fingers loosely curled." },
];

const DATA_FACTS = [
  {
    title: "Train: 28 full sessions",
    text: "train_1.xlsx … train_28.xlsx with all columns, including labels and camera / hand-tracking columns. Only rows with label_source = guided match the test actions; the rest are transitions.",
    Icon: FileSpreadsheet,
  },
  {
    title: "Test: 1.4 s gesture actions",
    text: "test_1.xlsx … test_5.xlsx. Each action_id is one 1.4 s window, rows in time order, t restarting at 0, every channel mean-centred per action.",
    Icon: Activity,
  },
  {
    title: "Signals: EMG + IMU",
    text: "Columns emg_new, imu_new, ch1–ch8, ax, ay, az, gx, gy, gz. Roll, pitch, yaw and camera / hand-tracking columns are not in the test set.",
    Icon: Layers,
  },
  {
    title: "Unseen people in test",
    text: "Test participants never appear in training. Validate with participant-separated splits and never mix people or sessions in one window.",
    Icon: ShieldCheck,
  },
];

export default function KaggleChallengePage() {
  return (
    <main className="flex-1 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* ========== HERO ========== */}
      <section className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800 bg-linear-to-b from-cyan-50/60 via-white to-white dark:from-cyan-950/20 dark:via-zinc-950 dark:to-zinc-950 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 grid grid-cols-[26%_1fr] lg:grid-cols-[30%_1fr] gap-4 sm:gap-6 items-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/community/kaggle/aura-maker-portrait.webp"
                alt="Woman holding the Aura EMG wristband by PiEEG"
                width={489}
                height={1814}
                className="w-full h-auto max-h-[300px] sm:max-h-[480px] lg:max-h-[600px] object-contain object-top"
              />
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-300/80 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Kaggle x PiEEG · Winners announced</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-4">
                  Aura: Calibration-Free EMG Challenge
                </h1>

                <p className="text-lg sm:text-xl font-medium text-cyan-700 dark:text-cyan-300 mb-4">
                  930 entrants taught a wristband to read hands it had never
                  seen.
                </p>

                <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
                  Our first Kaggle competition asked one question: can a gesture
                  model work for a brand-new person, with no calibration? Teams
                  decoded six hand gestures from 8-channel wrist EMG and IMU
                  recorded with{" "}
                  <a
                    href={AURA_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
                  >
                    Aura
                  </a>
                  , PiEEG&apos;s EMG + IMU wristband. Then the submitted models
                  faced the real test: live on the device, with new users. The
                  winners are announced, and the results, the live-test video
                  and the test software are open.
                </p>

                {/* Key facts strip */}
                <div className="flex flex-wrap gap-2.5 mb-7">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    <span>Oct – Nov 2026 · Closed</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold">
                    <Gauge className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                    <span>Metric: Macro F1</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-amber-800 dark:text-amber-300 text-xs font-bold">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>$1,000 Prize Pool</span>
                  </span>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={KAGGLE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm shadow-sm transition-colors"
                  >
                    <Database className="w-4 h-4" />
                    <span>View on Kaggle</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="#results"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:border-amber-400 font-semibold text-sm transition-colors"
                  >
                    <Trophy className="w-4 h-4" />
                    <span>See the Results</span>
                  </a>
                  <a
                    href="#next"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-cyan-400 dark:hover:border-cyan-500 font-semibold text-sm transition-colors"
                  >
                    <Bell className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    <span>Next: PiEEG XR Challenge</span>
                  </a>
                  <a
                    href={AURANET_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/70 font-semibold text-sm transition-colors"
                  >
                    <span>AuraNet Baseline</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right column: Results card */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Final Participation
                  </h2>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Competition complete
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 mb-5">
                  {STATS.map((s) => {
                    const Icon = s.Icon;
                    return (
                      <div
                        key={s.label}
                        className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 p-3"
                      >
                        <Icon className="w-4 h-4 text-cyan-600 dark:text-cyan-400 mb-1.5" />
                        <div className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 leading-none">
                          {s.value}
                        </div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mt-1">
                          {s.label}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5">
                    Prizes
                  </h3>
                  <div className="grid grid-cols-3 gap-2.5">
                    {PRIZES.map((p) => (
                      <div
                        key={p.place}
                        className={`rounded-xl border p-3 text-center ${p.accent}`}
                      >
                        <span
                          className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1.5 ${p.badge}`}
                        >
                          {p.place}
                        </span>
                        <div className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-50">
                          {p.reward}
                        </div>
                        {p.note && (
                          <div className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                            {p.note}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 flex items-start gap-2 text-xs text-emerald-900 dark:text-emerald-200">
                    <Award className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Final ranking by the live test.</strong> Winner:
                      Anthoneo. Certificates for the top 5.{" "}
                      <a href="#results" className="font-semibold underline">
                        See the results
                      </a>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== RESULTS ========== */}
      <section
        id="results"
        className="scroll-mt-24 py-14 border-b border-zinc-200 dark:border-zinc-800"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
              <Trophy className="w-3.5 h-3.5" />
              <span>Final Results</span>
            </div>
            <h2 className="title-section mb-3">330 live trials. Zero calibration.</h2>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
              We ran 14 submitted models live on the Aura wristband with two
              people who are not in the training data: 11 sessions, 330
              trials, all six gestures balanced. Every model classified
              exactly the same EMG windows, and the ranking is by macro F1, the
              same metric as on Kaggle.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-50 dark:bg-zinc-900 text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <tr>
                      <th className="px-4 py-3 text-left">Rank</th>
                      <th className="px-4 py-3 text-left">Participant</th>
                      <th className="px-4 py-3 text-right">Macro F1</th>
                      <th className="px-4 py-3 text-right">Correct / 330</th>
                      <th className="px-4 py-3 text-right">Prize</th>
                    </tr>
                  </thead>
                  <tbody>
                    {WINNERS.map((w) => (
                      <tr
                        key={w.rank}
                        className={`border-t border-zinc-200 dark:border-zinc-800 ${
                          w.rank === 1 ? "bg-amber-50/70 dark:bg-amber-950/25" : ""
                        }`}
                      >
                        <td className="px-4 py-3 font-bold">
                          {w.rank === 1 ? "🥇" : w.rank === 2 ? "🥈" : w.rank === 3 ? "🥉" : w.rank}
                        </td>
                        <td className="px-4 py-3 font-semibold">{w.name}</td>
                        <td className="px-4 py-3 text-right font-mono">{w.f1}</td>
                        <td className="px-4 py-3 text-right font-mono">{w.correct}</td>
                        <td className="px-4 py-3 text-right">
                          {w.prize ? (
                            <span className="font-bold text-amber-700 dark:text-amber-300">
                              {w.prize}
                            </span>
                          ) : (
                            <span className="text-zinc-500 dark:text-zinc-400">Certificate</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                The top 3 share the $1,000 prize pool, and the top 5 received a
                Certificate of Achievement. Chance level is 16.7% (six
                gestures). The full ranking of all 14 models, every live trial
                with every prediction, and the test protocol are on GitHub.
              </p>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/community/kaggle/live-leaderboard.webp"
                alt="Live leaderboard: macro F1 of all 14 models, Anthoneo first at 0.273, dashed line at chance"
                width={1400}
                height={897}
                loading="lazy"
                className="w-full h-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white"
              />

              <div className="flex flex-wrap gap-3">
                <a
                  href={RESULTS_GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-900 text-sm font-semibold transition-colors"
                >
                  <FolderGit2 className="w-4 h-4" />
                  <span>Results, protocol and test software on GitHub</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/community/kaggle/results-poster.webp"
                alt="Aura EMG Challenge results: 330 live trials, zero calibration; Anthoneo $500, Krishna $300, Emre Cirak $200"
                width={720}
                height={900}
                loading="lazy"
                className="w-full h-auto rounded-2xl"
              />
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/community/kaggle/certificate-1st.webp"
                  alt="Certificate of Achievement for the 1st place"
                  width={1100}
                  height={778}
                  loading="lazy"
                  className="w-full h-auto rounded-2xl border border-zinc-200 dark:border-zinc-800"
                />
                <figcaption className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                  The 1st-place certificate. The top 5 each received one.
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-3">
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Watch the live test</span>
              </div>
              <SetupVideo video={LIVE_TEST_VIDEO} />
            </div>
            <div className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 p-6">
              <h3 className="text-lg font-bold mb-3">What we learned</h3>
              <ul className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">Live is harder than Kaggle.</strong>{" "}
                  Top models scored about 0.7 macro F1 offline and about 0.27
                  live on new users. The dataset does not yet cover enough
                  people and electrode positions.
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">Still real progress.</strong>{" "}
                  The winner is 1.7× above chance with no calibration at all.
                  Rest and thumb-up work best; pinch and fist are the hardest.
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">A short calibration helps.</strong>{" "}
                  On the same live data, a 3-minute personal calibration
                  reached 0.56 macro F1 in our offline check. The software is
                  free:{" "}
                  <a
                    href={CALIBRATE_GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
                  >
                    Aura Calibrate on GitHub
                  </a>
                  .
                </li>
              </ul>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/community/kaggle/live-test-app.webp"
                alt="The live-test app: every model answers each trial, with a running scoreboard"
                width={1400}
                height={737}
                loading="lazy"
                className="mt-5 w-full h-auto rounded-xl border border-zinc-200 dark:border-zinc-800"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========== NEXT: PIEEG XR CHALLENGE ========== */}
      <section
        id="next"
        className="scroll-mt-24 py-14 border-b border-zinc-200 dark:border-zinc-800 bg-linear-to-br from-violet-50/60 via-white to-cyan-50/50 dark:from-violet-950/20 dark:via-zinc-950 dark:to-cyan-950/20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-300/80 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300 text-xs font-bold uppercase tracking-wider mb-4">
                <Rocket className="w-3.5 h-3.5" />
                <span>Next Kaggle competition</span>
              </div>
              <h2 className="title-section mb-3">PiEEG XR Kaggle Challenge</h2>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                Our next challenge moves into virtual reality: brain and face
                signals recorded with PiEEG XR, EEG inside a VR headset. New
                data, a new task and new prizes, with the same final step: we
                test the best models live on the real device.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/xr/xr-headset-main.png"
                alt="PiEEG XR: EEG inside a VR headset"
                width={1254}
                height={1254}
                loading="lazy"
                className="w-full max-w-md h-auto rounded-2xl"
              />
            </div>
            <div className="lg:col-span-6">
              <UpcomingSubscribe
                product="PiEEG XR Kaggle Challenge"
                title="Don't miss the next challenge"
                intro="Subscribe and we'll email you when the PiEEG XR Kaggle challenge opens: the launch date, the dataset and the prizes."
                button="Notify me about the XR challenge"
                footnote="A few emails about the challenge, no spam. Unsubscribe any time."
                success="Thanks! We'll email you when the PiEEG XR Kaggle challenge opens."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========== STORY TIMELINE ========== */}
      <section
        id="story"
        className="py-14 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>The Story</span>
            </div>
            <h2 className="title-section mb-2">
              From Kaggle Leaderboard to a Real Wrist
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Real surface-EMG from new users is noisy, gestures like{" "}
              <code className="px-1 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-xs">
                point
              </code>{" "}
              and{" "}
              <code className="px-1 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-xs">
                pinch
              </code>{" "}
              share muscle activity, and every forearm is different. That is
              why the winners were decided on the device, not only by an
              offline score.
            </p>
          </div>

          <ol className="relative grid gap-4 md:grid-cols-3">
            {STORY.map((s) => {
              const Icon = s.Icon;
              const ring =
                s.state === "done"
                  ? "bg-emerald-500 text-white border-emerald-500"
                  : s.state === "now"
                    ? "bg-cyan-600 text-white border-cyan-600 ring-4 ring-cyan-200 dark:ring-cyan-900"
                    : "bg-white dark:bg-zinc-900 text-zinc-500 border-zinc-300 dark:border-zinc-700";
              return (
                <li
                  key={s.title}
                  className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 ${ring}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${
                        s.state === "now"
                          ? "text-cyan-600 dark:text-cyan-400"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {s.when}
                    </span>
                  </div>
                  <h3 className="text-base font-bold mb-1.5">{s.title}</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {s.text}
                  </p>
                </li>
              );
            })}
          </ol>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/news/aura-kaggle-challenge-results"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold transition-colors"
            >
              <Newspaper className="w-4 h-4" />
              <span>Read the Results Announcement</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={KAGGLE_DISCUSSION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-cyan-400 text-sm font-semibold transition-colors"
            >
              <span>Competition Updates on Kaggle</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* ========== THE AURA DEVICE ========== */}
      <section className="py-14 border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 grid grid-cols-5 gap-4">
              <figure className="col-span-3 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/news-images/aura-vr-wristband.png"
                  alt="Aura EMG + IMU wristband by PiEEG worn on the wrist during a pinch gesture"
                  width={1448}
                  height={1086}
                  className="w-full h-full object-cover"
                />
              </figure>
              <figure className="col-span-2 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/news-images/aura-kaggle-challenge.jpg"
                  alt="Aura wristband on a hand making a point gesture, with the hand model on a laptop"
                  width={1122}
                  height={1402}
                  className="w-full h-full object-cover"
                />
              </figure>
            </div>
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                <Watch className="w-3.5 h-3.5" />
                <span>The Hardware</span>
              </div>
              <h2 className="title-section mb-3">Aura: Muscle + Motion</h2>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                Every recording in the challenge came from Aura, PiEEG&apos;s
                wristband for XR. Dry EMG contacts read forearm muscle activity,
                and a 6-axis IMU tracks how the wrist moves. Data was recorded
                and labelled with Aura Dataset Lab.
              </p>
              <ul className="space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300 mb-6">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>8 EMG channels</strong> (ch1–ch8) sampled at 250 Hz
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Accelerometer + gyroscope</strong> (ax, ay, az, gx,
                    gy, gz)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>No cameras, no controllers</strong>: gestures come
                    straight from the wrist
                  </span>
                </li>
              </ul>
              <a
                href={AURA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-cyan-400 text-sm font-semibold transition-colors"
              >
                <span>Explore Aura</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========== THE TASK: 6 GESTURES ========== */}
      <section className="py-14 border-b border-zinc-200 dark:border-zinc-800 bg-linear-to-br from-white via-cyan-50/50 to-white dark:from-zinc-950 dark:via-zinc-900/30 dark:to-zinc-950">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">
              <Target className="w-3.5 h-3.5" />
              <span>The Task</span>
            </div>
            <h2 className="title-section mb-3">
              One Gesture per Action, for People the Model Never Met
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Muscle signals differ between people: a model that works on one
              person can fail on the next. Teams had to learn patterns that
              identify the{" "}
              <strong className="text-zinc-900 dark:text-zinc-100">
                gesture
              </strong>
              , not the person. The goal: put on Aura, make a gesture, and have
              it recognised, with no calibration.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-10">
            {GESTURES.map((g) => (
              <div
                key={g.label}
                className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 flex items-start gap-3"
              >
                <div className="w-10 h-10 rounded-xl border bg-cyan-50 dark:bg-cyan-950/50 border-cyan-200 dark:border-cyan-800/70 flex items-center justify-center shrink-0">
                  <Hand className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div>
                  <code className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 font-mono text-sm font-bold">
                    {g.label}
                  </code>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1.5">
                    {g.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {DATA_FACTS.map((d) => {
              const Icon = d.Icon;
              return (
                <div
                  key={d.title}
                  className="p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    <h3 className="text-base font-bold">{d.title}</h3>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {d.text}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-xs text-zinc-500 dark:text-zinc-400">
            Dataset version 2 (29 Oct 2026) · 34 files · 212.81 MB · xlsx + csv
            · MIT license
          </p>
        </div>
      </section>

      {/* ========== EVALUATION & RESOURCES ========== */}
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Evaluation */}
            <div className="lg:col-span-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
                <Award className="w-3.5 h-3.5" />
                <span>Evaluation</span>
              </div>
              <h2 className="text-2xl font-bold mb-4">How Entries Were Scored</h2>

              <ul className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Metric:
                  </strong>{" "}
                  Macro-averaged F1 between predicted and true gesture labels.
                  Every gesture counts equally; scores range from 0 to 1.
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Cross-person test:
                  </strong>{" "}
                  The test set holds participants whose recordings are excluded
                  from training.
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Submission:
                  </strong>{" "}
                  One CSV with one gesture per test ID, in the order of{" "}
                  <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-xs">
                    sample_submission.csv
                  </code>
                  .
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Final evaluation:
                  </strong>{" "}
                  The submitted models were tested live on the Aura device
                  with new users (330 trials); the live test decided the
                  ranking.
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Prizes:
                  </strong>{" "}
                  $500, $300 and $200 for the top 3, and certificates for the
                  top 5. The competition does not award Kaggle points or
                  medals.
                </li>
              </ul>

              <pre className="mt-6 p-4 rounded-xl bg-zinc-900 text-zinc-100 text-xs font-mono overflow-x-auto">
{`ID,gesture
2,fist
5,open
6,pinch`}
              </pre>
            </div>

            {/* Resources */}
            <div className="lg:col-span-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Keep Building</span>
              </div>
              <h2 className="text-2xl font-bold mb-4">Resources</h2>

              <div className="space-y-3">
                {[
                  {
                    href: RESULTS_GITHUB_URL,
                    title: "Results and test software (GitHub)",
                    text: "Live leaderboard, every trial, protocol and the test app",
                    Icon: FolderGit2,
                  },
                  {
                    href: CALIBRATE_GITHUB_URL,
                    title: "Aura Calibrate (GitHub)",
                    text: "3-minute calibration, then live gesture recognition",
                    Icon: Target,
                  },
                  {
                    href: KAGGLE_URL,
                    title: "Competition on Kaggle",
                    text: "Overview, data and late submissions",
                    Icon: Database,
                  },
                  {
                    href: AURANET_URL,
                    title: "AuraNet baseline (Hugging Face)",
                    text: "Open PyTorch + ONNX model, MIT license",
                    Icon: Brain,
                  },
                  {
                    href: PIEEG_KAGGLE_PROFILE,
                    title: "PiEEG notebooks & datasets",
                    text: "Open EEG and EMG notebooks on Kaggle",
                    Icon: FileText,
                  },
                  {
                    href: AURA_URL,
                    title: "Aura by PiEEG",
                    text: "The EMG + IMU wristband behind the data",
                    Icon: Watch,
                  },
                ].map((r) => {
                  const Icon = r.Icon;
                  return (
                    <a
                      key={r.href}
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-cyan-400 dark:hover:border-cyan-500 transition-colors"
                    >
                      <span className="w-9 h-9 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-bold">
                          {r.title}
                        </span>
                        <span className="block text-xs text-zinc-600 dark:text-zinc-400">
                          {r.text}
                        </span>
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                    </a>
                  );
                })}
              </div>

              <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                  <Quote className="w-3.5 h-3.5" />
                  <span>Citation</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 font-mono leading-relaxed break-words">
                  PiEEG. Aura: Calibration-Free EMG Challenge.
                  {" "}https://www.kaggle.com/competitions/vr-calibration-free-emg-challenge-pieeg,
                  2026. Kaggle.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

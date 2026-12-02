import { Metadata } from "next";
import Link from "next/link";
import {
  Trophy,
  Calendar,
  Tag,
  MessageSquare,
  ExternalLink,
  ArrowRight,
  Ruler,
  Layers,
  Cpu,
  Cable,
  Printer,
  FileCode2,
  CheckCircle2,
  Sparkles,
  Bot,
  Mail,
  BookOpen,
  FileText,
  Compass,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { ContestDiscussionsWidget } from "@/components/ContestDiscussionsWidget";
import { MakerChecklist } from "@/components/contest/MakerChecklist";
import {
  ModularBciSection,
  HardwareReferenceSections,
} from "@/components/contest/ModularBciSections";

export const metadata: Metadata = {
  title: "Universal BCI Headset Challenge on Thingiverse | PiEEG Community",
  description:
    "Join the Universal BCI Headset Challenge on Thingiverse ($1,000 cash prizes). Get fast Discord & Community Discussions support, 10-20 electrode placement measurements, head sizing, and board CAD drawings.",
  alternates: {
    canonical: "https://pieeg.com/community/thingiverse-contest",
  },
  openGraph: {
    title: "Universal BCI Headset Challenge | Thingiverse x PiEEG",
    description:
      "Design an EEG headset people would choose to wear. $1,000 in cash prizes, non-neuroscientist measurement guide, board dimensions, and fast engineering support.",
    url: "https://pieeg.com/community/thingiverse-contest",
  },
};

const PRIZES = [
  {
    place: "1st Place",
    reward: "$500 Cash",
    accent:
      "border-amber-300 dark:border-amber-700/80 bg-amber-50/70 dark:bg-amber-950/30",
    badge: "bg-amber-500 text-zinc-950",
  },
  {
    place: "2nd Place",
    reward: "$300 Cash",
    accent:
      "border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/70",
    badge: "bg-zinc-300 text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100",
  },
  {
    place: "3rd Place",
    reward: "$200 Cash",
    accent:
      "border-orange-300/80 dark:border-orange-800/70 bg-orange-50/50 dark:bg-orange-950/25",
    badge: "bg-orange-400 text-zinc-950",
  },
];

const DESIGN_REQUIREMENTS = [
  {
    title: "Universal Mount & Replaceable BCI Modules",
    requirement:
      "Create one common headset-to-module attachment, with board-specific enclosures or adapters for at least two BCI types. A four-hole M3 plate is one possible approach, not the only one. Fit the complete board, power system, connectors and wiring.",
    Icon: Layers,
    color: "text-cyan-600 dark:text-cyan-400",
    bg: "bg-cyan-50 dark:bg-cyan-950/50 border-cyan-200 dark:border-cyan-800/70",
  },
  {
    title: "8–32 Dry Electrodes (10–20 / Extended Layout)",
    requirement:
      "Support configurations from 8 to 32 dry EEG electrodes, with configurable holders and cable routes. Show how the same headset frame can be populated for different channel counts and international 10–20 / extended positions.",
    Icon: Compass,
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-50 dark:bg-violet-950/50 border-violet-200 dark:border-violet-800/70",
  },
  {
    title: "Fit & Comfort (52-62 cm)",
    requirement:
      "Adjustable or S/M/L sizing for roughly 52–62 cm circumference. Consider both small wireless boards and much larger boards with batteries: allow safe positioning and balance without a bulky fixed rear box.",
    Icon: Ruler,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70",
  },
  {
    title: "Cable Management",
    requirement:
      "Route detachable snap-electrode cables cleanly toward the BCI module. Include strain relief and accessible connectors; swapping a controller must not require rebuilding the headset or replacing the electrode frame.",
    Icon: Cable,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/70",
  },
  {
    title: "Home FDM Printability",
    requirement:
      "Parts sized for a standard 220 x 220 mm FDM bed. Design for PLA, PETG, or TPU with minimal supports and straightforward assembly.",
    Icon: Printer,
    color: "text-sky-600 dark:text-sky-400",
    bg: "bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800/70",
  },
  {
    title: "Open Design Files",
    requirement:
      "Publish under a remix-friendly open license (per final Thingiverse rules). Any remixes must respect the original design licenses.",
    Icon: FileCode2,
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/70",
  },
];

const LANDMARKS = [
  {
    code: "Nz",
    name: "Nasion",
    where:
      "The slight dip at the bridge of your nose, right between your eyebrows.",
    role: "Front 0% anchor for front-to-back measurements.",
  },
  {
    code: "Iz",
    name: "Inion",
    where: "The bony bump at the lower back of your skull, above the neck.",
    role: "Rear 100% anchor (great visual reference for where the rear plate sits above).",
  },
  {
    code: "LPA / RPA",
    name: "Pre-auricular Points",
    where:
      "The small indentation just in front of each ear canal (above the tragus).",
    role: "Left-to-right 0% / 100% anchors across the top of the head.",
  },
  {
    code: "Cz",
    name: "Vertex (Top Center)",
    where: "Exact midpoint: 50% from Nasion to Inion, and 50% from LPA to RPA.",
    role: "Primary reference hub for aligning your headset crown arch.",
  },
];

const ELECTRODE_GUIDE = [
  {
    region: "Frontal (Forehead)",
    positions: "Fp1, Fp2 (or F3, F4)",
    signal: "Eye blinks, focus, attention, EOG artifacts",
    holderTip:
      "Skin has no hair here: flat or gently curved dry pads (Ag/AgCl or conductive TPU) work great with light pressure.",
  },
  {
    region: "Central / Motor Cortex",
    positions: "C3, Cz, C4",
    signal: "Motor imagery (left/right hand, feet), BCI control",
    holderTip:
      "Hair-bearing area: use comb/prong dry electrodes with spring-loaded or compliant flexure travel (4-8 mm) to part hair.",
  },
  {
    region: "Parietal & Occipital (Back)",
    positions: "P3, P4, O1, O2",
    signal: "Visual BCI (SSVEP), alpha waves, eyes-closed relaxation",
    holderTip:
      "Thickest hair area: angled comb pins or twist-lock spring holders help maintain scalp contact without slipping.",
  },
  {
    region: "Reference & Bias (Ground)",
    positions: "A1 / A2 (Earlobes) or Mastoids",
    signal: "Differential voltage reference & noise cancellation (SRB / BIAS)",
    holderTip:
      "Every EEG board needs 1 Reference + 1 Bias/GND connection. Ear-clip leads or behind-the-ear mastoid pads are easiest.",
  },
];

const HEAD_SIZES = [
  {
    size: "Small (S)",
    circumference: "52 - 55 cm",
    nzToIz: "32 - 34 cm",
    earToEar: "33 - 35 cm",
    notes: "Youth & smaller adult heads",
  },
  {
    size: "Medium (M)",
    circumference: "56 - 58 cm",
    nzToIz: "35 - 37 cm",
    earToEar: "35 - 37 cm",
    notes: "Median adult head size (design baseline)",
  },
  {
    size: "Large (L)",
    circumference: "59 - 62 cm",
    nzToIz: "38 - 40 cm",
    earToEar: "37 - 40 cm",
    notes: "Larger adult heads; leave flex/ratchet range",
  },
];

const BOARD_REFERENCES = [
  {
    board: "PiEEG-8 (8-Ch Raspberry Pi Shield)",
    channels: "8 EEG/EMG/ECG",
    host: "Raspberry Pi 4 / 5 + Battery",
    mechanicalPdf:
      "/docs/pieeg-8/PE8-MD-002_PiEEG-8_Mechanical_Dimensional_Drawing.pdf",
    enclosurePdf:
      "/docs/pieeg-8/PE8-ENC-007_PiEEG-8_3D_Printed_Enclosure_Guide.pdf",
    productHref: "/hardware/pieeg",
  },
  {
    board: "PiEEG-16 (16-Ch Raspberry Pi Shield)",
    channels: "16 EEG/EMG/ECG",
    host: "Raspberry Pi 4 / 5 + Battery",
    mechanicalPdf:
      "/docs/pieeg-16/PE16-MD-002_PiEEG-16_Mechanical_Dimensional_Drawing.pdf",
    enclosurePdf:
      "/docs/pieeg-16/PE16-ENC-007_PiEEG-16_3D_Printed_Enclosure_Guide.pdf",
    productHref: "/hardware/pieeg-16",
  },
  {
    board: "IronBCI-8 (Wireless Wearable)",
    channels: "8 EEG/EMG/ECG",
    host: "ESP32-S3 + LiPo Battery (BLE/Wi-Fi)",
    mechanicalPdf:
      "/docs/ironbci-8/IB8-MD-002_IronBCI-8_Mechanical_Assembly_Drawing.pdf",
    enclosurePdf: null,
    productHref: "/hardware/ironbci",
  },
  {
    board: "IronBCI-32 (32-Ch High-Density)",
    channels: "32 EEG/EMG/ECG",
    host: "STM32H7 + USB-C / Battery",
    mechanicalPdf:
      "/docs/ironbci-32/IRB32-MD-002_IronBCI-32_Mechanical_Dimensional_Drawing.pdf",
    enclosurePdf:
      "/docs/ironbci-32-enclosure/IRB32-ENC-MD-002_IronBCI-32-Enclosure_Mechanical-Assembly-Guide.pdf",
    productHref: "/hardware/ironbci-32",
  },
  {
    board: "Octopus-16 (Ultra-Compact Wireless)",
    channels: "16 Dry EEG",
    host: "nRF52840 BLE + Coin/LiPo Cell",
    mechanicalPdf:
      "/docs/octopus-16/OC16-MD-002_Octopus-16_Mechanical_Dimensional_Drawing.pdf",
    enclosurePdf:
      "/docs/octopus-16-enclosure/OC16ENC-MD-002_Octopus-16_Enclosure_Mechanical_Dimensional_Drawing.pdf",
    productHref: "/hardware/octopus-16",
  },
];

const JUDGING_CRITERIA = [
  { label: "Style and futuristic design", points: 25, pct: "100%" },
  { label: "Comfort and fit", points: 20, pct: "80%" },
  { label: "Modularity across boards", points: 20, pct: "80%" },
  { label: "Electrode contact and EEG quality", points: 15, pct: "60%" },
  { label: "Printability and assembly", points: 10, pct: "40%" },
  { label: "Documentation", points: 10, pct: "40%" },
];

export default function ThingiverseContestPage() {
  return (
    <main className="flex-1 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* ========== HERO ========== */}
      <section className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800 bg-linear-to-b from-cyan-50/60 via-white to-white dark:from-cyan-950/20 dark:via-zinc-950 dark:to-zinc-950 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 grid grid-cols-[26%_1fr] lg:grid-cols-[30%_1fr] gap-4 sm:gap-6 items-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/community/thingiverse-contest/maker-portrait.webp"
                alt="Maker holding a 3D-printed EEG headset"
                width={650}
                height={1380}
                className="w-full h-auto object-contain object-top"
              />
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-300/80 dark:border-cyan-800 bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 text-xs font-bold uppercase tracking-wider mb-5">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Thingiverse x PiEEG · Open Hardware Contest</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-4">
                  Universal BCI Headset Challenge
                </h1>

                <p className="text-lg sm:text-xl font-medium text-cyan-700 dark:text-cyan-300 mb-4">
                  Design an EEG headset people would choose to wear.
                </p>

                <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
                  At PiEEG, we build affordable brain-computer interfaces and
                  share open software and 3D designs. We invite Thingiverse
                  makers and industrial designers to create a stylish,
                  comfortable, 3D-printable EEG headset that adapts to different
                  BCI boards via a swappable rear enclosure.
                </p>

                {/* Key facts strip */}
                <div className="flex flex-wrap gap-2.5 mb-7">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    <span>Nov 30, 2026 - Jan 11, 2027</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold">
                    <Tag className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                    <span>Tag: #UniBCIHeadset</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-amber-800 dark:text-amber-300 text-xs font-bold">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>$1,000 Cash Prize Pool</span>
                  </span>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#contest-support"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm shadow-sm transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Get Fast Support</span>
                  </a>
                  <a
                    href="#neuroscience-guide"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-cyan-400 dark:hover:border-cyan-500 font-semibold text-sm transition-colors"
                  >
                    <Ruler className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    <span>Measurements &amp; 10-20 Guide</span>
                  </a>
                  <a
                    href="https://discord.gg/neJ45FR6Sv"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/70 font-semibold text-sm transition-colors"
                  >
                    <span>Join Discord</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right column: Prizes & Checklist card */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Cash Prizes
                  </h2>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Winners by Jan 22, 2027
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 mb-5">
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
                      <div className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-50">
                        {p.reward}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5">
                    Thingiverse Submission Checklist
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>
                        Upload STL files after <strong>December 1, 2026</strong>{" "}
                        with tag{" "}
                        <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-xs">
                          #UniBCIHeadset
                        </code>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>
                        Include a <strong>real photo</strong> of your printed
                        prototype (no AI renders as proof)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>
                        Add a <strong>parts list (BOM)</strong> &amp; assembly
                        notes (source CAD, fitting video, or EEG trace are
                        welcome extras)
                      </span>
                    </li>
                  </ul>
                  <div className="mt-4 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      New Thingiverse accounts can take up to{" "}
                      <strong>24 hours</strong> before you can upload designs.
                      Create your account early.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== FAST SUPPORT HUB ========== */}
      <section
        id="contest-support"
        className="py-14 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fast Maker Support</span>
            </div>
            <h2 className="title-section mb-2">
              Stuck on Measurements, Tolerances, or Board Fit? Ask Us Fast.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              You do not need a neuroscience degree to win this contest. Use our
              filtered{" "}
              <Link
                href="/community/discussions?tag=unibciheadset"
                className="font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
              >
                PiEEG Community Discussions
              </Link>
              , jump into Discord for live CAD feedback, or chat with our AI
              assistant anytime.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Filtered Community Discussions Q&A */}
            <div className="lg:col-span-8">
              <ContestDiscussionsWidget />
            </div>

            {/* Discord + AI + Direct Contact */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/60 dark:bg-indigo-950/30 p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                  Real-Time Chat
                </div>
                <h3 className="text-lg font-bold mb-1.5">
                  PiEEG Discord Server
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mb-4 leading-relaxed">
                  Fastest way to get feedback on STL clearances, electrode pin
                  holders, and Raspberry Pi / IronBCI / Octopus-16 dimensions.
                </p>
                <a
                  href="https://discord.gg/neJ45FR6Sv"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
                >
                  <span>Join PiEEG Discord</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">PiEEG AI Assistant</h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                      Use the chat button in the bottom-right corner for instant
                      answers on board pinouts, 10-20 channels, and specs.
                    </p>
                  </div>
                </div>

                <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">
                      Hardware &amp; Signal Docs
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 mb-1.5">
                      Full guides on signal quality, electrodes, and boards.
                    </p>
                    <Link
                      href="/support"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
                    >
                      <span>Browse Support Center</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">Direct Team Contact</h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 mb-1.5">
                      Questions about rules, partnerships, or hardware loans?
                    </p>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
                    >
                      <span>Contact PiEEG Team</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== MAKER PRE-FLIGHT CHECKLIST ========== */}
      <MakerChecklist />

      {/* ========== DESIGN BRIEF: ONE HEADSET. MANY BCI MODULES. ========== */}
      <section className="relative isolate overflow-hidden py-14 border-b border-zinc-200 dark:border-zinc-800 bg-linear-to-br from-white via-white to-cyan-50/60 dark:from-zinc-950 dark:via-zinc-950 dark:to-cyan-950/15">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 -z-10 bg-[url('/community/thingiverse-contest/headset-concepts.webp')] bg-contain bg-center bg-no-repeat opacity-30 sm:opacity-40 dark:opacity-15"
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>Design Brief</span>
            </div>
            <h2 className="title-section mb-3">
              One Headset. Many BCI Modules.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Keep the wearable headset frame and electrode holders the same.
              Different BCI boards have very different sizes: design a universal
              mechanical mounting interface, then swap only the removable board
              enclosure or adapter. Leave room for the full electronics
              assembly, battery and cables, not just the PCB.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {DESIGN_REQUIREMENTS.map((item) => {
              const Icon = item.Icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/85 dark:bg-zinc-900/80 backdrop-blur-[1px]"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${item.bg}`}
                  >
                    <Icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.requirement}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========== UNIVERSAL BCI MOUNTING + HARDWARE REFERENCES ========== */}
      <ModularBciSection />
      <HardwareReferenceSections />

      {/* ========== NON-NEUROSCIENTIST GUIDE: MEASUREMENTS & 10-20 SYSTEM ========== */}
      <section
        id="neuroscience-guide"
        className="relative isolate py-14 border-b border-zinc-200 dark:border-zinc-800 bg-linear-to-br from-white via-cyan-50/50 to-white dark:from-zinc-950 dark:via-zinc-900/30 dark:to-zinc-950"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[url('/community/thingiverse-contest/headset-concept-dome.webp')] bg-no-repeat bg-[length:95%_auto] bg-[position:center_top] opacity-20 md:bg-[length:auto_46%] md:bg-[position:right_3%_top_4%] md:opacity-40 dark:opacity-10"
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">
              <Ruler className="w-3.5 h-3.5" />
              <span>Maker&apos;s Neuroscience Cheat Sheet</span>
            </div>
            <h2 className="title-section mb-3">
              Head Measurements &amp; 10-20 Electrode Guide (No PhD Required)
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
              In neuroscience, electrodes are placed using percentages of a
              person&apos;s head rather than fixed millimeter offsets. That is
              why the international{" "}
              <strong className="text-zinc-900 dark:text-zinc-100">
                10-20 system
              </strong>{" "}
              is actually a gift for CAD designers: once you anchor your frame
              to four simple skull landmarks, proportional arcs scale naturally.
              The illustrated 8- and 16-channel positions are starting examples;
              entrants should plan how holders and routing expand up to 32
              electrode positions.
            </p>
          </div>

          {/* 10-20 Diagram + Landmarks */}
          <div className="grid gap-8 lg:grid-cols-12 items-center mb-12">
            {/* Clean Top-Down 10-20 SVG */}
            <div className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 flex flex-col items-center">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                Top-Down 10-20 Map (8-Ch &amp; 16-Ch)
              </div>
              <svg
                viewBox="0 0 320 340"
                className="w-full max-w-[300px] h-auto"
                role="img"
                aria-label="Top-down 10-20 EEG electrode placement diagram"
              >
                {/* Nose */}
                <path
                  d="M145 36 L160 14 L175 36"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="text-zinc-400 dark:text-zinc-500"
                />
                <text
                  x="160"
                  y="11"
                  textAnchor="middle"
                  className="fill-zinc-500 dark:fill-zinc-400 text-[10px] font-bold"
                >
                  NASION (Front)
                </text>

                {/* Ears */}
                <rect
                  x="26"
                  y="148"
                  width="14"
                  height="44"
                  rx="7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="text-zinc-400 dark:text-zinc-500"
                />
                <text
                  x="16"
                  y="174"
                  textAnchor="middle"
                  className="fill-zinc-500 dark:fill-zinc-400 text-[9px] font-bold"
                >
                  A1
                </text>
                <rect
                  x="280"
                  y="148"
                  width="14"
                  height="44"
                  rx="7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="text-zinc-400 dark:text-zinc-500"
                />
                <text
                  x="305"
                  y="174"
                  textAnchor="middle"
                  className="fill-zinc-500 dark:fill-zinc-400 text-[9px] font-bold"
                >
                  A2
                </text>

                {/* Head circle */}
                <circle
                  cx="160"
                  cy="170"
                  r="122"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="text-zinc-300 dark:text-zinc-700"
                />
                {/* Midlines */}
                <line
                  x1="160"
                  y1="48"
                  x2="160"
                  y2="292"
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  className="text-zinc-300 dark:text-zinc-700"
                />
                <line
                  x1="38"
                  y1="170"
                  x2="282"
                  y2="170"
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  className="text-zinc-300 dark:text-zinc-700"
                />

                {/* Inion */}
                <text
                  x="160"
                  y="314"
                  textAnchor="middle"
                  className="fill-zinc-500 dark:fill-zinc-400 text-[10px] font-bold"
                >
                  INION (Rear Plate Zone)
                </text>

                {/* Primary 8-Ch recommended nodes (Cyan) */}
                {[
                  { x: 122, y: 74, label: "Fp1" },
                  { x: 198, y: 74, label: "Fp2" },
                  { x: 102, y: 170, label: "C3" },
                  { x: 160, y: 170, label: "Cz" },
                  { x: 218, y: 170, label: "C4" },
                  { x: 122, y: 264, label: "O1" },
                  { x: 198, y: 264, label: "O2" },
                ].map((pt) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="14"
                      className="fill-cyan-600 dark:fill-cyan-500"
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 4}
                      textAnchor="middle"
                      className="fill-white dark:fill-zinc-950 text-[10px] font-bold"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}

                {/* Optional / 16-Ch expansion nodes (Violet) */}
                {[
                  { x: 112, y: 122, label: "F3" },
                  { x: 160, y: 122, label: "Fz" },
                  { x: 208, y: 122, label: "F4" },
                  { x: 64, y: 128, label: "F7" },
                  { x: 256, y: 128, label: "F8" },
                  { x: 64, y: 214, label: "T5" },
                  { x: 256, y: 214, label: "T6" },
                  { x: 112, y: 218, label: "P3" },
                  { x: 160, y: 218, label: "Pz" },
                  { x: 208, y: 218, label: "P4" },
                ].map((pt) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="12"
                      className="fill-violet-100 dark:fill-violet-950 stroke-violet-500"
                      strokeWidth="1.5"
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 3.5}
                      textAnchor="middle"
                      className="fill-violet-800 dark:fill-violet-200 text-[9px] font-bold"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
              <div className="flex flex-wrap justify-center gap-4 mt-3 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-600 dark:bg-cyan-500" />
                  Core 8-Ch BCI Positions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-200 border border-violet-500 dark:bg-violet-950" />
                  16-Ch Expansion
                </span>
              </div>
            </div>

            {/* 4 Landmarks */}
            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {LANDMARKS.map((lm) => (
                <div
                  key={lm.code}
                  className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-md bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-300 font-mono text-xs font-bold">
                      {lm.code}
                    </span>
                    <h3 className="text-base font-bold">{lm.name}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                    {lm.where}
                  </p>
                  <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    CAD role: {lm.role}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Head Size Table */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 overflow-hidden mb-10">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold">
                  Adult Head Sizing Reference (52 - 62 cm)
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  Design either one adjustable ratchet/flex mechanism or S / M /
                  L printable shells.
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 self-start sm:self-auto">
                10-20 Arc Rule: 10% / 20% / 20% / 20% / 20% / 10%
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 dark:bg-zinc-900 text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Size</th>
                    <th className="px-6 py-3 font-semibold">Circumference</th>
                    <th className="px-6 py-3 font-semibold">
                      Nasion to Inion Arc
                    </th>
                    <th className="px-6 py-3 font-semibold">
                      Ear to Ear (LPA-RPA)
                    </th>
                    <th className="px-6 py-3 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {HEAD_SIZES.map((row) => (
                    <tr key={row.size}>
                      <td className="px-6 py-3.5 font-bold">{row.size}</td>
                      <td className="px-6 py-3.5 font-mono text-xs">
                        {row.circumference}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs">
                        {row.nzToIz}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs">
                        {row.earToEar}
                      </td>
                      <td className="px-6 py-3.5 text-zinc-600 dark:text-zinc-400">
                        {row.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Electrode Holders Practical Guide */}
          <div className="grid gap-5 md:grid-cols-2">
            {ELECTRODE_GUIDE.map((item) => (
              <div
                key={item.region}
                className="p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-base font-bold">{item.region}</h3>
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {item.positions}
                  </span>
                </div>
                <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 mb-2">
                  Used for: {item.signal}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.holderTip}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== BOARD DIMENSIONS & OFFICIAL DRAWINGS ========== */}
      <section className="py-14 border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
              <Cpu className="w-3.5 h-3.5" />
              <span>Board Dimensions &amp; CAD Reference</span>
            </div>
            <h2 className="title-section mb-2">
              Official Mechanical Drawings for Swappable Enclosures
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Use these official mechanical dimensional PDFs to model your
              swappable board enclosures and verify mounting holes, USB-C /
              header cutouts, and battery clearance.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {BOARD_REFERENCES.map((b) => (
              <div
                key={b.board}
                className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-1">
                    {b.channels}
                  </div>
                  <h3 className="text-base font-bold mb-1">{b.board}</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-4">
                    {b.host}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                  <a
                    href={b.mechanicalPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 hover:border-cyan-400 text-xs font-semibold transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    <span>Mechanical PDF</span>
                  </a>
                  {b.enclosurePdf && (
                    <a
                      href={b.enclosurePdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 hover:border-violet-400 text-xs font-semibold transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                      <span>Enclosure Guide</span>
                    </a>
                  )}
                  <Link
                    href={b.productHref}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-cyan-600 dark:hover:text-cyan-400"
                  >
                    <span>Specs</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== JUDGING & RULES ========== */}
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Judging */}
            <div className="lg:col-span-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
                <Trophy className="w-3.5 h-3.5" />
                <span>100-Point Rubric</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">
                How Entries Will Be Judged
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                Any entry that meets the requirements has an equal chance of
                winning; Thingiverse likes do not factor into the decision.
              </p>

              <div className="space-y-4">
                {JUDGING_CRITERIA.map((c) => (
                  <div key={c.label}>
                    <div className="flex items-center justify-between text-sm font-semibold mb-1.5">
                      <span>{c.label}</span>
                      <span className="font-mono text-cyan-700 dark:text-cyan-400">
                        {c.points} pts
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-cyan-500 to-violet-500"
                        style={{ width: c.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rules Summary */}
            <div className="lg:col-span-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Key Rules &amp; Eligibility</span>
              </div>
              <h2 className="text-2xl font-bold mb-4">Contest Rules Summary</h2>

              <ul className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Sponsor:
                  </strong>{" "}
                  PiEEG Ltd. No purchase is necessary to enter or win.
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Eligibility:
                  </strong>{" "}
                  Open to natural persons aged 13+ (15+ in Norway, 18+ in
                  Germany) with a Thingiverse account. Entrants under 18 require
                  written parent or guardian consent.
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Timeline:
                  </strong>{" "}
                  Entries must be uploaded after December 1, 2026 and before
                  January 11, 2027 at 11:59 PM EST using tag{" "}
                  <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-xs">
                    UniBCIHeadset
                  </code>
                  .
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Original Work:
                  </strong>{" "}
                  Must include at least one STL file, one real photograph of a
                  completed 3D print, and supporting documentation. Duplicate
                  entries will not be considered.
                </li>
                <li>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Winner Notification:
                  </strong>{" "}
                  Winners will be announced on Thingiverse Challenges on or
                  before Friday, January 22, 2027 and contacted by a Thingiverse
                  moderator via DM / email.
                </li>
              </ul>

              <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap gap-3">
                <a
                  href="https://discord.gg/neJ45FR6Sv"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>Ask Questions on Discord</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <Link
                  href="/community/discussions?tag=unibciheadset"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-cyan-400 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>View #UniBCIHeadset Discussions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import { AcademyGate } from "@/components/academy/Onboarding";
import Chapter0App from "@/components/academy/Chapter0App";

const TITLE = "Chapter 0 · See your EEG | PiEEG Academy";
const DESC = "Interactive EEG visualisation lesson: wire a virtual headset, convert ADC counts to µV, design a band-pass filter, and draw heatmaps, correlations and topomaps on real or your own data.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/academy/signal-processing/chapter-0" },
  openGraph: { title: TITLE, description: DESC, images: [{ url: "/academy/signal-processing/chapter-0-lecture-poster.jpg", width: 1280, height: 696, alt: "Chapter 0 lecture" }] },
};

export default function Chapter0Page() {
  return (
    <main className="flex-1">
      <AcademyGate><Chapter0App /></AcademyGate>
    </main>
  );
}

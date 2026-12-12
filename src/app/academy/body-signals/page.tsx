import type { Metadata } from "next";
import { AcademyGate } from "@/components/academy/Onboarding";
import BodyLesson from "@/components/academy/body/BodyLesson";

const TITLE = "Body signals in action: heart, muscle, brain | PiEEG Academy";
const DESC = "Interactive lesson: see how ECG gives heart rate, how EMG drives a robot gripper and how EEG rhythms become focus and BCI commands, with the Python code for every graph and a final quiz.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/academy/body-signals" },
  openGraph: { title: TITLE, description: DESC, images: [{ url: "/academy/body-signals/heart-breathe.png", width: 720, height: 504, alt: "ECG heart-rate plot" }] },
};

export default function BodySignalsPage() {
  return (
    <main className="flex-1">
      <AcademyGate><BodyLesson /></AcademyGate>
    </main>
  );
}

"use client";

/**
 * Neuroscience Education Kit guide (/store/neuroscience-kit), shown after Technical Specifications.
 * Reuses the EasyEXG guide (signals, signal chain, wiring, software, µV calculator, examples,
 * troubleshooting, safety, design files) and adds the kit sections: what's in the box, kit set-up
 * with the battery box and the Wi-Fi sketch, four starter experiments and a teachers' section.
 *
 * Styles: ./neuroscience-kit-guide.css (scoped to #easyexg-guide .nk-*). Images: /public/products/neuroscience-kit/.
 */

import EasyEXGStoreGuide from "@/components/easyexg-store/EasyEXGStoreGuide";
import "./neuroscience-kit-guide.css";

const IMG = "/products/neuroscience-kit";
const DOCS = "/docs/neuroscience-kit";

const BOX: { qty: string; name: string; what: string }[] = [
  { qty: "1×", name: "EasyEXG", what: "One-channel bio-signal amplifier for EMG, ECG, EOG and EEG. Gain jumper JP1: 221× or 1 048×." },
  { qty: "1×", name: "Arduino UNO R4 WiFi", what: "Reads EasyEXG on A0 500 times a second and sends the signal to your computer over Wi-Fi or USB." },
  { qty: "1×", name: "Battery box", what: "Holds 8 × AA cells, with an ON/OFF switch and a DC plug for the Arduino's DC jack. Keeps the person away from the mains." },
  { qty: "1×", name: "Snap electrode cable", what: "Three leads with snaps for IN+, IN− and REF, and a 3.5 mm plug for EasyEXG's J1 jack." },
  { qty: "3×", name: "Jumper wires", what: "GND → GND, VCC → 5V, OUT → A0. That is all the wiring." },
  { qty: "50×", name: "Gel electrodes", what: "Disposable Ag/AgCl snap electrodes: enough for a class to try all four signals." },
  { qty: "1×", name: "Education manual card", what: "A QR code to the lessons, the software and these documents." },
  { qty: "1×", name: "PiEEG package box", what: "Printed lid and tray, 207 × 145 × 75 mm, with a thank-you card. Everything goes back in after class." },
];

const KIT_STEPS: { title: string; body: string }[] = [
  { title: "Unpack and check", body: "EasyEXG, Arduino UNO R4 WiFi, battery box, snap cable, 3 jumper wires and the electrodes. Put 8 AA cells in the battery box and leave it switched OFF." },
  { title: "Wire EasyEXG to the Arduino", body: "Black GND → GND, red VCC → 5V, yellow OUT → A0. VREF stays unconnected. JP1 stays open for the first test (EMG)." },
  { title: "Upload the Wi-Fi sketch once", body: "Arduino IDE → Boards Manager → Arduino UNO R4 Boards. Open SDK/Arduino/1_Arduino.ino, type your 2.4 GHz Wi-Fi name and password (or set USE_ACCESS_POINT 1 for the kit's own \"EasyEXG\" network) and click Upload. Nobody wears electrodes while the USB cable is in." },
  { title: "Switch to the battery box", body: "Note the board's IP in the Serial Monitor (115200 baud), unplug USB, plug the battery box into the Arduino's DC jack and switch it ON. From now on the kit has no cable to the computer." },
  { title: "Place the electrodes", body: "Clean the skin with an alcohol wipe. Snap the electrodes onto the cable first, then stick them on: IN+ (Tip) on the forearm muscle, IN− (Ring) 2–3 cm further along, REF (Sleeve) on the elbow. Plug the cable into J1." },
  { title: "Watch the signal in EasyEXG Studio", body: "On the computer: pip install matplotlib numpy scipy, then python easyexg_studio.py and choose EMG. Clench your fist: the trace bursts and the activity line rises. Relax: it goes flat." },
];

const EXPERIMENTS: { sig: string; color: string; title: string; jp1: string; time: string; doing: string; see: string }[] = [
  { sig: "EMG", color: "#ffae42", title: "Muscle-power game", jp1: "JP1 open · 221×", time: "≈ 45 min",
    doing: "Electrodes on the forearm. Squeeze softly, medium and hard, then hold the activity line above a mark for as long as you can.",
    see: "Bursts while the muscle works; a harder squeeze gives bigger bursts. The line drops as the muscle tires." },
  { sig: "ECG", color: "#ff5a74", title: "See your heartbeat", jp1: "JP1 bridged · 1 048×", time: "≈ 45 min",
    doing: "Electrodes on the chest (or both wrists). Sit still, breathe normally, count the spikes in 15 s and compare with EasyEXG Studio's bpm.",
    see: "A sharp QRS spike about once a second, with a small P wave before it and a T wave after it." },
  { sig: "EOG", color: "#7fb2ff", title: "Move a dot with your eyes", jp1: "JP1 open · 221×", time: "≈ 45 min",
    doing: "Electrodes at the outer corners of the eyes. Keep the head still and look left – centre – right; then blink on purpose.",
    see: "The trace steps one way for left and the other for right, then drifts back. Blinks give sharp spikes." },
  { sig: "EEG", color: "#3fc8ff", title: "Brain waves with the eyes closed", jp1: "JP1 bridged · 1 048×", time: "≈ 45 min",
    doing: "Forehead (Fp1), earlobe and forehead centre. Relax the face and jaw: eyes open 20 s, eyes closed 20 s, three times.",
    see: "With the eyes closed a 10 Hz alpha rhythm grows and the alpha share rises; it shrinks when the eyes open." },
];

const TOC: [string, string][] = [
  ["kit-box", "In the box"],
  ["kit-exp", "Experiments"],
  ["kit-teach", "For teachers"],
];

function KitIntro() {
  return (
    <>
      {/* ── kit: what's in the box ── */}
      <section id="exg-kit-box">
        <div className="sec-head">
          <h2>What&apos;s in the box</h2>
          <p>Everything for the first recording is in one box: the amplifier, the controller, battery power, cables and electrodes. You add 8 AA cells and a computer.</p>
        </div>
        <div className="nk-box">
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/neuroscience-kit-whats-inside.webp`} alt="Everything in the Neuroscience Education Kit, item by item" loading="lazy" />
            <figcaption>Arduino UNO R4 WiFi image © Arduino, CC BY-SA 4.0.</figcaption>
          </figure>
          <ul className="nk-items">
            {BOX.map((b) => (
              <li key={b.name}>
                <span className="nk-qty">{b.qty}</span>
                <div>
                  <b>{b.name}</b>
                  <span>{b.what}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="note">You also need: a computer with the Arduino IDE and Python 3.9+, a 2.4 GHz Wi-Fi network (or the kit&apos;s own access-point mode), 8 × AA cells and alcohol wipes.</p>
      </section>
    </>
  );
}

function KitSetup() {
  return (
    <section id="exg-setup">
      <div className="sec-head">
        <h2>From the box to a live signal</h2>
        <p>Six steps to a muscle signal on your computer, with the kit running on its battery box and sending data over Wi-Fi. The same set-up works for ECG, EOG and EEG: only JP1 and the electrode positions change.</p>
      </div>
      <div className="nk-setup">
        <ol className="nk-steps">
          {KIT_STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="nk-num">{i + 1}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${IMG}/neuroscience-kit-how-it-works.webp`} alt="How to connect the kit: electrodes to EasyEXG, EasyEXG to the Arduino UNO R4 WiFi, battery box to the DC jack, Wi-Fi to the computer" loading="lazy" />
          <figcaption>Electrodes → EasyEXG → Arduino UNO R4 WiFi (battery box) → Wi-Fi → your computer.</figcaption>
          <p className="warn">Battery only while electrodes are on a person: the Arduino on the battery box, data over Wi-Fi. A USB cable is fine only to a laptop running on its battery, charger unplugged.</p>
        </figure>
      </div>

      {/* ── kit: experiments ── */}
      <div id="exg-kit-exp" className="nk-exp-wrap">
        <div className="sec-head">
          <h2>Four experiments to start with</h2>
          <p>One per signal, from the biggest to the smallest. Each fits a 45-minute lesson; the Teacher&apos;s Guide (NEK-TG-003) has the goals, steps and questions for the class.</p>
        </div>
        <div className="nk-exp">
          {EXPERIMENTS.map((e) => (
            <article key={e.sig} style={{ ["--c" as string]: e.color }}>
              <div className="nk-exp-top">
                <span className="nk-sig">{e.sig}</span>
                <span className="nk-chip">{e.jp1}</span>
                <span className="nk-chip">{e.time}</span>
              </div>
              <h3>{e.title}</h3>
              <p><b>Do:</b> {e.doing}</p>
              <p><b>See:</b> {e.see}</p>
            </article>
          ))}
        </div>
        <p className="note">Electrode positions and live example traces for each signal are in <a href="#exg-signals">One board, four signals</a> below.</p>
      </div>

      {/* ── kit: teachers ── */}
      <div id="exg-kit-teach" className="nk-teach">
        <div>
          <h2>For teachers</h2>
          <p>The kit is made for biology, physics and computing classes, science clubs and university labs. One kit serves a group of 2–4 students: one volunteer wears the electrodes, one runs the software, one writes down what they see.</p>
          <ul>
            <li><b>Four ready lessons</b> of about 45 minutes: muscle, heart, eyes and brain.</li>
            <li><b>No soldering for lessons 1 and 3.</b> ECG and EEG need JP1 bridged with a small solder blob; prepare one kit in advance.</li>
            <li><b>Data for homework:</b> ● Record CSV in EasyEXG Studio saves each recording for a spreadsheet or Python.</li>
            <li><b>Safe by design:</b> battery box power, Wi-Fi data, fresh electrodes for each student.</li>
          </ul>
          <div className="nk-links">
            <a href={`${DOCS}/NEK-TG-003_Neuroscience_Kit_Teachers_Guide.pdf`} target="_blank" rel="noopener">Teacher&apos;s Guide · PDF</a>
            <a href={`${DOCS}/NEK-QSG-002_Neuroscience_Kit_Quick_Start_Safety.pdf`} target="_blank" rel="noopener">Quick Start & Safety · PDF</a>
            <a href="/academy/body-signals">PiEEG Academy · Body signals</a>
            <a href="mailto:pieeg@pieeg.com?subject=Neuroscience%20Education%20Kit%20class%20set">Ask about class sets</a>
          </div>
        </div>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${IMG}/neuroscience-kit-photo.jpg`} alt="The real Neuroscience Education Kit with everything that comes in the box" loading="lazy" />
        </figure>
      </div>
    </section>
  );
}

export default function NeuroscienceKitStoreGuide() {
  return (
    <EasyEXGStoreGuide
      kicker="Neuroscience Education Kit · guide"
      ariaLabel="Neuroscience Education Kit: contents, set-up, experiments, signals, wiring, software and safety"
      toc={TOC}
      before={<KitIntro />}
      setup={<KitSetup />}
      safetyExtra={
        <li>
          In the kit, the <b>battery box</b> powers the Arduino and EasyEXG; the data goes to the computer over Wi-Fi, so nothing connects the person to the mains.
        </li>
      }
    />
  );
}

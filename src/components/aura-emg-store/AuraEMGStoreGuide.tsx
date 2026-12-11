"use client";

/**
 * Aura EMG guide for the store page (/store/aura-emg), shown after Technical Specifications:
 *   1. Inside Aura EMG  – interactive block schematic (click a block for its board and details)
 *   2. Electrode wiring – wristband contacts ↔ J3.3 pins on the ADC board
 *   3. Data packet      – the 109-byte BLE packet, byte by byte
 *   4. How to use it    – seven steps from the box to a live signal
 *   5. Safety
 *
 * Styles: ./aura-emg-store-guide.css (scoped to #aura-guide). Images are plain files in
 * public/products/aura-emg/ (guide photos and board renders in guide/).
 */

import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { auraSchematicSvg } from "./aura-schematic-svg";
import "./aura-emg-store-guide.css";

const IMG = "/products/aura-emg";

type Block = { title: string; img?: string; imgAlt?: string; points: string[] };

const BLOCKS: Record<string, Block> = {
  band: {
    title: "Wristband",
    img: `${IMG}/aura-emg.png`,
    imgAlt: "Aura EMG wristband with electrodes and the box",
    points: [
      "10 flat dry Ag/AgCl contacts on the skin side: CH1–CH8, REF and BIAS.",
      "Nylon and rubber strap; fits the forearm or the upper arm.",
      "Wet gel electrodes also work through the standard 2.54 mm headers.",
      "Start small if you like: 4 channels on the muscles you care about is enough for grip and gestures.",
    ],
  },
  cable: {
    title: "Braided cable",
    img: `${IMG}/aura-emg.png`,
    imgAlt: "Braided cable from the box to the wristband",
    points: [
      "Carries all 10 contacts from the wristband into the box.",
      "Enters through the cable gland on the side of the box.",
      "Ends on connector J3.3 of the ADC board: REF, BIAS, E1–E8.",
    ],
  },
  adc: {
    title: "ADC board · ADS1299",
    img: `${IMG}/guide/adc-board.webp`,
    imgAlt: "IronBCI ADC board with the ADS1299 and the J3.3 electrode connector",
    points: [
      "Texas Instruments ADS1299: 8 channels, 24-bit, sampled at the same moment.",
      "250 samples per second per channel; VREF 4.5 V, gain 1, so 1 LSB ≈ 0.536 µV.",
      "Bias drive on BIAS keeps the body near the amplifier's mid-supply and reduces mains hum.",
      "Talks to the Bluetooth board over SPI with a DRDY (data-ready) line.",
    ],
  },
  ble: {
    title: "Bluetooth board · STM32WB55",
    img: `${IMG}/guide/ble-board.webp`,
    imgAlt: "IronBCI Bluetooth board with the STM32WB55, J2.1 SWD and J2.4 I²C headers",
    points: [
      "STM32WB55: Arm Cortex-M4 for the application plus a Cortex-M0+ for the radio.",
      "Reads 4 EMG samples, adds the latest IMU reading and sends one 109-byte BLE packet.",
      "J2.4 (GND · 3.2V · SCL · SDA) is the I²C header; J2.1 is SWD for flashing firmware.",
      "Advertises as “Aura VR”; the blue BLE LED turns on when a host connects.",
    ],
  },
  imu: {
    title: "Motion sensors",
    img: `${IMG}/guide/ble-board.webp`,
    imgAlt: "Bluetooth board: the IMU connects over I²C",
    points: [
      "LSM6DS3TR-C 6-axis IMU: 3-axis accelerometer (±2 g) and 3-axis gyroscope (245 dps).",
      "Output data rate 416 Hz; read over I²C by the STM32WB55.",
      "LIS3MDL 3-axis magnetometer on some hardware revisions, for better heading.",
      "The SDK includes a guided calibration so up, down, left and right match your arm.",
    ],
  },
  pwr: {
    title: "Power board",
    img: `${IMG}/guide/power-board.webp`,
    imgAlt: "IronBCI power board with switches, Micro-USB and the Charge / Charged LEDs",
    points: [
      "LiPo connector (2.0 mm JST) on the underside of the stack.",
      "Micro-USB 5 V charging with “Charge” and “Charged” LEDs.",
      "Switch 1 connects the battery; Switch 2 separates the data side while charging.",
      "The power button on the box switches the device on and off.",
    ],
  },
  bat: {
    title: "LiPo battery",
    img: `${IMG}/guide/battery.webp`,
    imgAlt: "LiPo battery plugged into the underside of the IronBCI stack",
    points: [
      "1-cell LiPo, 3.7 V, 200 mAh recommended, 2.0 mm JST connector.",
      "Check the polarity before the first connection: black wire to GND.",
      "Battery power keeps the wearer isolated from mains-powered equipment.",
    ],
  },
  host: {
    title: "Your device",
    points: [
      "Meta Quest: BodyPress from the Meta Quest Store, to see and use your signals in VR.",
      "Android: BodyPress from Google Play.",
      "PC or Mac: the PiEEG Cloud live demo in Chrome or Edge (Web Bluetooth), no install.",
      "Your own code: Python SDK (bleak) and the open 109-byte packet format.",
      "VRChat: movement and muscle activity to avatar parameters over OSC.",
    ],
  },
};

// Wristband skin side, as in the docs layout: two columns of five contacts.
const CONTACTS: { id: string; col: 0 | 1; row: number; pin: string; kind: "ch" | "ref" | "bias" }[] = [
  { id: "REF", col: 0, row: 0, pin: "J3.3 · Ref", kind: "ref" },
  { id: "CH1", col: 1, row: 0, pin: "J3.3 · E1", kind: "ch" },
  { id: "CH2", col: 0, row: 1, pin: "J3.3 · E2", kind: "ch" },
  { id: "CH3", col: 1, row: 1, pin: "J3.3 · E3", kind: "ch" },
  { id: "CH4", col: 0, row: 2, pin: "J3.3 · E4", kind: "ch" },
  { id: "CH5", col: 1, row: 2, pin: "J3.3 · E5", kind: "ch" },
  { id: "CH6", col: 0, row: 3, pin: "J3.3 · E6", kind: "ch" },
  { id: "CH7", col: 1, row: 3, pin: "J3.3 · E7", kind: "ch" },
  { id: "CH8", col: 0, row: 4, pin: "J3.3 · E8", kind: "ch" },
  { id: "BIAS", col: 1, row: 4, pin: "J3.3 · Bias", kind: "bias" },
];
const J33 = ["REF", "BIAS", "CH8", "CH7", "CH6", "CH5", "CH4", "CH3", "CH2", "CH1"];
const PIN_LABEL: Record<string, string> = { REF: "Ref", BIAS: "Bias", CH1: "E1", CH2: "E2", CH3: "E3", CH4: "E4", CH5: "E5", CH6: "E6", CH7: "E7", CH8: "E8" };
const CONTACT_INFO: Record<string, string> = {
  REF: "Reference: every channel is measured against this contact. Put it over a quiet spot, such as the bony part near the wrist or elbow.",
  BIAS: "Bias drive: feeds a small correction back into the body to cancel common-mode noise such as mains hum. Also over a quiet, bony spot.",
};

const PACKET = [
  { k: "status", from: 0, to: 0, label: "IMU status", fmt: "uint8", cls: "imu" },
  { k: "acc", from: 1, to: 6, label: "Accelerometer X, Y, Z", fmt: "3 × int16, little-endian · ±2 g", cls: "imu" },
  { k: "gyr", from: 7, to: 12, label: "Gyroscope X, Y, Z", fmt: "3 × int16, little-endian · 245 dps", cls: "imu" },
  { k: "s1", from: 13, to: 36, label: "EMG sample 1 · CH1–CH8", fmt: "8 × 24-bit signed, big-endian", cls: "emg" },
  { k: "s2", from: 37, to: 60, label: "EMG sample 2 · CH1–CH8", fmt: "8 × 24-bit signed, big-endian", cls: "emg2" },
  { k: "s3", from: 61, to: 84, label: "EMG sample 3 · CH1–CH8", fmt: "8 × 24-bit signed, big-endian", cls: "emg" },
  { k: "s4", from: 85, to: 108, label: "EMG sample 4 · CH1–CH8", fmt: "8 × 24-bit signed, big-endian", cls: "emg2" },
];

const KIT = [
  "Aura EMG box with wristband and braided cable",
  "1-cell LiPo battery, 200 mAh, 2.0 mm JST connector",
  "Micro-USB cable and a 5 V USB charger",
  "Meta Quest, Android phone or a computer with Bluetooth LE",
  "Optional: alcohol wipe to clean the skin, or gel electrodes",
];

const PY = `git clone https://github.com/pieeg-club/Aura
cd Aura/SDK
python -m pip install bleak numpy matplotlib

python IMU_Graph.py --name "Aura VR"      # live accelerometer + gyroscope
python 1.Palm_EMG.py --address AA:BB:CC:DD:EE:FF   # hand model driven by EMG`;

function Wristband({ active, setActive }: { active: string | null; setActive: (k: string | null) => void }) {
  const x0 = 60, x1 = 150, y0 = 52, dy = 56;
  return (
    <svg viewBox="0 0 210 372" className="ag-band" role="img" aria-label="Wristband electrode layout, skin side">
      <rect x="20" y="14" width="170" height="344" rx="22" className="ag-band-body" />
      <text x="105" y="346" textAnchor="middle" className="ag-band-cap">
        SKIN SIDE
      </text>
      {CONTACTS.map((c) => {
        const cx = c.col ? x1 : x0, cy = y0 + c.row * dy, on = active === c.id;
        return (
          <g
            key={c.id}
            className={`ag-ct ag-${c.kind}${on ? " on" : ""}`}
            tabIndex={0}
            role="button"
            aria-label={`${c.id}, ${c.pin}`}
            onMouseEnter={() => setActive(c.id)}
            onFocus={() => setActive(c.id)}
            onClick={() => setActive(c.id)}
          >
            <circle cx={cx} cy={cy} r="19" className="ag-ct-ring" />
            <circle cx={cx} cy={cy} r="11" className="ag-ct-snap" />
            <text x={cx} y={cy + 34} textAnchor="middle" className="ag-ct-t">
              {c.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function AuraEMGStoreGuide() {
  const [block, setBlock] = useState<string>("adc");
  const [contact, setContact] = useState<string | null>("CH1");
  const [field, setField] = useState<string>("acc");
  const [kit, setKit] = useState<boolean[]>(KIT.map(() => false));

  const pickBlock = (e: MouseEvent<HTMLDivElement> | KeyboardEvent<HTMLDivElement>) => {
    if ("key" in e && e.key !== "Enter" && e.key !== " ") return;
    const g = (e.target as Element).closest?.("[data-k]");
    const k = g?.getAttribute("data-k");
    if (k && BLOCKS[k]) {
      if ("key" in e) e.preventDefault();
      setBlock(k);
    }
  };
  const b = BLOCKS[block];
  const f = PACKET.find((p) => p.k === field) ?? PACKET[1];
  const c = CONTACTS.find((x) => x.id === contact);
  const kitDone = kit.filter(Boolean).length;

  return (
    <section id="aura-guide" aria-label="Aura EMG: schematic and how to use it">
      <div className="wrap">
        <div className="ag-kicker">Schematic &amp; setup guide</div>

        {/* 1 · Schematic */}
        <section id="aura-schematic">
          <div className="sec-head">
            <h2>Inside Aura EMG</h2>
            <p>
              The Aura box holds the IronBCI board stack. Muscle signals from the wristband go to the ADS1299, the STM32WB55 adds the motion
              reading and streams both over Bluetooth. Click a block to see its board.
            </p>
          </div>
          <div className="ag-sch">
            <div
              className={`ag-sch-svg sel-${block}`}
              onClick={pickBlock}
              onKeyDown={pickBlock}
              dangerouslySetInnerHTML={{ __html: auraSchematicSvg }}
            />
            <aside className="ag-panel" aria-live="polite">
              {b.img && (
                <div className="ag-panel-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.img} alt={b.imgAlt ?? b.title} />
                </div>
              )}
              <h3>{b.title}</h3>
              <ul>
                {b.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {block === "host" && (
                <p className="ag-links">
                  <a href="https://www.meta.com/en-gb/experiences/bodypress/1271355469389420/" target="_blank" rel="noopener noreferrer">
                    BodyPress · Meta Quest
                  </a>
                  <a href="https://play.google.com/store/apps/details?id=com.bodypress.governorhq" target="_blank" rel="noopener noreferrer">
                    BodyPress · Google Play
                  </a>
                  <a href="https://cloud.pieeg.com" target="_blank" rel="noopener noreferrer">
                    PiEEG Cloud
                  </a>
                </p>
              )}
            </aside>
          </div>
          <div className="ag-legend">
            <span className="sig">Electrode signals</span>
            <span className="spi">SPI · ADS1299</span>
            <span className="i2c">I²C · IMU</span>
            <span className="ble">Bluetooth LE</span>
            <span className="pwr">Power</span>
          </div>
        </section>

        {/* 2 · Electrode wiring */}
        <section id="aura-wiring">
          <div className="sec-head">
            <h2>Electrode wiring</h2>
            <p>
              Ten contacts on the skin side of the wristband, one wire each to connector J3.3 on the ADC board. Point at a contact to see where it
              goes.
            </p>
          </div>
          <div className="ag-wire">
            <Wristband active={contact} setActive={setContact} />
            <div className="ag-j33" aria-label="J3.3 electrode connector on the ADC board">
              <div className="ag-j33-h">J3.3 · ADC board</div>
              {J33.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`ag-pin${contact === id ? " on" : ""}${id === "REF" ? " ref" : id === "BIAS" ? " bias" : ""}`}
                  onMouseEnter={() => setContact(id)}
                  onFocus={() => setContact(id)}
                  onClick={() => setContact(id)}
                >
                  <span className="ag-pin-dot" />
                  <b>{PIN_LABEL[id]}</b>
                  <span>{id === "REF" ? "reference" : id === "BIAS" ? "bias drive" : `channel ${id.slice(2)}`}</span>
                </button>
              ))}
            </div>
            <div className="ag-wire-info">
              <h3>{c ? `${c.id} → ${c.pin}` : "Pick a contact"}</h3>
              <p>
                {c && CONTACT_INFO[c.id]
                  ? CONTACT_INFO[c.id]
                  : c
                    ? `EMG channel ${c.id.slice(2)}: put it over the belly of the muscle you want to read. In the data it is channel ${c.id.slice(2)} of every sample.`
                    : ""}
              </p>
              <h4>Where to put the band</h4>
              <ul>
                <li>
                  <b>Grip and fist:</b> forearm flexors, palm side, a hand-width below the elbow.
                </li>
                <li>
                  <b>Wrist and finger extension:</b> forearm extensors, back of the forearm.
                </li>
                <li>
                  <b>Arm effort:</b> biceps or triceps on the upper arm.
                </li>
                <li>
                  <b>Start with 4 channels</b> if you like: unused channels can stay off the skin and are ignored in software.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 3 · Packet */}
        <section id="aura-packet">
          <div className="sec-head">
            <h2>Data packet</h2>
            <p>
              Every Bluetooth notification is 109 bytes: one IMU reading and four EMG samples for all 8 channels. At 250 SPS that is about 62 packets
              a second. Point at a field.
            </p>
          </div>
          <div className="ag-pk" role="list">
            {PACKET.map((p) => (
              <button
                key={p.k}
                type="button"
                role="listitem"
                className={`ag-pk-f ${p.cls}${field === p.k ? " on" : ""}`}
                style={{ flexGrow: p.to - p.from + 1 }}
                onMouseEnter={() => setField(p.k)}
                onFocus={() => setField(p.k)}
                onClick={() => setField(p.k)}
                aria-label={`${p.label}, bytes ${p.from} to ${p.to}`}
              >
                <span>{p.from === p.to ? p.from : `${p.from}–${p.to}`}</span>
              </button>
            ))}
          </div>
          <div className="ag-pk-read">
            <div>
              <b>{f.label}</b>
              <span>
                bytes {f.from === f.to ? f.from : `${f.from}–${f.to}`} · {f.fmt}
              </span>
            </div>
            <pre>
              {f.cls === "imu"
                ? `ax, ay, az, gx, gy, gz = struct.unpack_from("<6h", pkt, 1)\nacc_g = ax * 2.0 / 32768      # ±2 g\ngyr_dps = gx * 245.0 / 32768  # 245 dps`
                : `raw = (b0 << 16) | (b1 << 8) | b2     # MSB first\nif raw & 0x800000: raw -= 1 << 24     # 24-bit signed\nuV = 1_000_000 * 4.5 * raw / (2**23 - 1)`}
            </pre>
          </div>
          <p className="ag-small">
            Service <code>0000fe40-cc7a-482a-984a-7f2ed5b3e58f</code> · notify <code>0000fe42-8e22-4541-9d4c-21edae82ed19</code> · streaming starts when
            you subscribe. Full details in AURA-BLE-002 above.
          </p>
        </section>

        {/* 4 · How to use */}
        <section id="aura-how">
          <div className="sec-head">
            <h2>How to use it</h2>
            <p>Battery, switches, strap, connect. Seven steps from the box to a live muscle signal, with the polarity check that protects the board.</p>
          </div>
          <ol className="ag-steps">
            <li className="ag-step">
              <div className="num">1</div>
              <div className="ag-step-b">
                <div>
                  <h3>Gather the kit</h3>
                  <p>Aura EMG runs on its own battery, so the list is short.</p>
                  <p className="ag-progress">
                    {kitDone === KIT.length ? "Ready ✓" : `${kitDone} / ${KIT.length} ready`}
                  </p>
                </div>
                <ul className="ag-tick">
                  {KIT.map((k, i) => (
                    <li key={k}>
                      <label>
                        <input type="checkbox" checked={kit[i]} onChange={() => setKit((s) => s.map((v, j) => (j === i ? !v : v)))} />
                        <span>{k}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </li>

            <li className="ag-step">
              <div className="num">2</div>
              <div className="ag-step-b">
                <div>
                  <h3>Connect the battery, check polarity</h3>
                  <p>
                    The LiPo plugs into the underside of the IronBCI stack inside the box (2.0 mm JST). Plug it in before switching on.
                  </p>
                  <div className="ag-warn">
                    <b>Reverse polarity damages the device.</b>{" "}JST batteries are not all wired the same way. Before the first connection, check that
                    the battery&apos;s black wire matches GND on the board.
                  </div>
                </div>
                <div className="ag-imgs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${IMG}/guide/battery.webp`} alt="LiPo battery plugged into the underside of the board stack" loading="lazy" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${IMG}/guide/battery-polarity.jpg`} alt="GND marking next to the battery connector" loading="lazy" />
                </div>
              </div>
            </li>

            <li className="ag-step">
              <div className="num">3</div>
              <div className="ag-step-b">
                <div>
                  <h3>Set the switches</h3>
                  <p>Leave the inner switch ON and use the power button on the box. The two switches on the power board set the mode:</p>
                  <table className="ag-table">
                    <thead>
                      <tr>
                        <th>Mode</th>
                        <th>Switch 1 · battery</th>
                        <th>Switch 2 · data</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Normal operation</td>
                        <td className="ok">ON</td>
                        <td className="ok">ON</td>
                      </tr>
                      <tr>
                        <td>Charging</td>
                        <td className="ok">ON</td>
                        <td className="off">OFF</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="ag-imgs one">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${IMG}/guide/power-switches.webp`} alt="Power board: Switch 1, Switch 2, Charge and Charged LEDs, Micro-USB" loading="lazy" />
                </div>
              </div>
            </li>

            <li className="ag-step">
              <div className="num">4</div>
              <div className="ag-step-b">
                <div>
                  <h3>Charge</h3>
                  <p>Set Switch 2 to OFF and connect a Micro-USB cable (5 V) to the power board.</p>
                  <table className="ag-table">
                    <tbody>
                      <tr>
                        <td>
                          <span className="led o" /> LED 1 · “Charge”
                        </td>
                        <td>Charging</td>
                      </tr>
                      <tr>
                        <td>
                          <span className="led b" /> LED 2 · “Charged”
                        </td>
                        <td>Battery full</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="ag-note">Don&apos;t wear or use the device while it is charging. Unplug the cable, then set Switch 2 back to ON.</div>
              </div>
            </li>

            <li className="ag-step">
              <div className="num">5</div>
              <div className="ag-step-b">
                <div>
                  <h3>Put it on</h3>
                  <p>
                    Clean and dry the skin, then strap the band on the forearm with the contacts on the skin over the muscles you want (see{" "}
                    <a href="#aura-wiring">Electrode wiring</a>). Snug, not tight: the contacts must not slide when you move.
                  </p>
                </div>
                <div className="ag-imgs one">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="light" src={`${IMG}/guide/electrode-layout.webp`} alt="Wristband electrode layout: REF, CH1–CH8 and BIAS" loading="lazy" />
                </div>
              </div>
            </li>

            <li className="ag-step">
              <div className="num">6</div>
              <div className="ag-step-b">
                <div>
                  <h3>Connect over Bluetooth</h3>
                  <p>
                    Switch on. The device advertises as <b>Aura VR</b>; no pairing PIN is needed, and the blue BLE LED turns on once a host is connected.
                    Pick one:
                  </p>
                  <ul className="ag-opts">
                    <li>
                      <b>Meta Quest</b> ·{" "}
                      <a href="https://www.meta.com/en-gb/experiences/bodypress/1271355469389420/" target="_blank" rel="noopener noreferrer">
                        BodyPress
                      </a>{" "}
                      from the Meta Quest Store
                    </li>
                    <li>
                      <b>Android</b> ·{" "}
                      <a href="https://play.google.com/store/apps/details?id=com.bodypress.governorhq" target="_blank" rel="noopener noreferrer">
                        BodyPress
                      </a>{" "}
                      from Google Play
                    </li>
                    <li>
                      <b>PC or Mac</b> · open{" "}
                      <a href="https://cloud.pieeg.com" target="_blank" rel="noopener noreferrer">
                        PiEEG Cloud
                      </a>{" "}
                      in Chrome or Edge with Bluetooth on, then connect to <b>Aura VR</b>
                    </li>
                    <li>
                      <b>Python</b> · the open SDK:
                    </li>
                  </ul>
                  <pre className="ag-code">{PY}</pre>
                </div>
                <div className="ag-imgs one">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${IMG}/guide/ble-led.jpg`} alt="Blue BLE LED on the Bluetooth board" loading="lazy" />
                </div>
              </div>
            </li>

            <li className="ag-step">
              <div className="num">7</div>
              <div className="ag-step-b">
                <div>
                  <h3>Test the signal and record</h3>
                  <ul className="ag-opts">
                    <li>
                      <b>Clench your fist</b> and <b>flex your wrist</b>: the EMG channels jump clearly, and relax back to a flat line.
                    </li>
                    <li>
                      <b>Move your arm</b>: the accelerometer and gyroscope follow. In the Python hand demo press <b>G</b> for the guided IMU calibration
                      and <b>R</b> to re-centre.
                    </li>
                    <li>Try the band-pass filter, save your data, or play the muscle mini-games.</li>
                    <li>
                      For labelled EMG + IMU datasets, use{" "}
                      <a href="https://cloud.pieeg.com/experiences" target="_blank" rel="noopener noreferrer">
                        Aura Dataset Lab
                      </a>
                      .
                    </li>
                  </ul>
                </div>
                <div className="ag-note">
                  No signal? Check the blue BLE LED, that both switches are ON, and that the contacts touch clean skin. If the SDK can&apos;t find the
                  board by name, pass its address with <code>--address</code>.
                </div>
              </div>
            </li>
          </ol>
        </section>

        {/* 5 · Safety */}
        <section id="aura-safety" className="ag-safety">
          <h3>Safety</h3>
          <p>
            Aura EMG is research and hobbyist hardware, not a medical device. Don&apos;t use it for diagnosis or treatment. It is battery powered: don&apos;t
            wear it while it is charging or connected by cable to mains-powered equipment. Check the battery polarity before the first connection.
          </p>
          <p className="ag-small">
            More: <a href="https://docs.pieeg.com/hardware/devices/Aura_VR/" target="_blank" rel="noopener noreferrer">Aura documentation</a> ·{" "}
            <a href="https://github.com/pieeg-club/Aura" target="_blank" rel="noopener noreferrer">GitHub: firmware, SDK, dataset</a> ·{" "}
            <a href="https://github.com/pieeg-club/ironbci" target="_blank" rel="noopener noreferrer">GitHub: IronBCI boards</a>
          </p>
        </section>
      </div>
    </section>
  );
}

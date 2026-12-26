"use client";

/**
 * PiEEG-24 interactive guide for the store page (/store/pieeg-24) and /hardware/pieeg-24:
 * "Where to use it" live demos + step-by-step "How to set it up".
 *
 * Same layout as the PiEEG-16 guide. The setup steps use the PiEEG-24 Python SDK
 * (selftest.py and plot_live.py); the desktop app is in the Software section.
 * Interactivity: ./pieeg24-store-guide-engine.js, mounted after hydration and stopped on unmount.
 * Styles: ./pieeg24-store-guide.css (scoped to #pieeg24-guide).
 */

import { useEffect, useRef } from "react";
import { mountPieeg24StoreGuide } from "./pieeg24-store-guide-engine.js";
import SetupVideo from "@/components/store/SetupVideo";
import { SETUP_VIDEOS } from "@/lib/setup-videos";
import "./pieeg24-store-guide.css";

export default function PiEEG24StoreGuide() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return mountPieeg24StoreGuide(root);
  }, []);

  return (
    <section ref={rootRef} aria-label="PiEEG-24: where to use it and how to set it up" id="pieeg24-guide">
      <div className="wrap ig-main">
        <div className="ig-kicker">Interactive guide</div>
        <section id="where">
          <div className="sec-head">
            <h2>Where to use it</h2>
            <p>Twenty-four channels give you denser coverage of the whole head, a full ring of electrodes around the motor cortex, or enough inputs to map muscle activity in detail. Pick a use case and try the live demo.</p>
          </div>
          <div className="uses">
            <ul aria-label="Use cases" className="use-list" id="useList" role="tablist" />
            <div className="use-stage" id="useStage">
              <div className="body-col">
                <svg aria-label="Electrode placement" id="body" role="img" viewBox="1010 30 380 400" />
                <p className="body-cap" id="bodyCap" />
              </div>
              <div className="demo" id="demo" role="tabpanel">
                <div>
                  <span className="sig" id="demoSig" />
                  <h3 id="demoTitle" />
                </div>
                <p className="lead" id="demoLead" />
                <div className="controls" id="controls" />
                <canvas height="200" id="demoCanvas" />
                <div className="readout" id="readout" />
                <div className="with" id="with" />
                <p className="sim-note">Simulated signal to show the effect. Real recordings are noisier.</p>
              </div>
            </div>
          </div>
        </section>
        <section id="how">
          <div className="sec-head">
            <h2>How to set it up</h2>
            <p>The same shield-on-a-Pi setup as PiEEG-16, with a third ADS1299 and eight more electrodes. Eight steps from the box to all 24 channels live.</p>
          </div>
          <SetupVideo video={SETUP_VIDEOS["pieeg-24"]} />
          <ol className="steps">
            <li className="step" id="s1">
              <div className="num">1</div>
              <div className="step-body">
                <div>
                  <h3>Gather the kit</h3>
                  <p>PiEEG-24 is a shield, so you bring the Raspberry Pi. Everything runs from one power bank.</p>
                  <p className="progress" id="kitProgress" />
                </div>
                <ul className="tick" id="kit">
                  <li><label><input type="checkbox" /><span>PiEEG-24 shield</span></label></li>
                  <li><label><input type="checkbox" /><span>Raspberry Pi 3, 4 or 5<small>with a microSD card and Raspberry Pi OS</small></span></label></li>
                  <li><label><input type="checkbox" /><span>5 V power bank<small>3 A output, up to 10,000 mAh</small></span></label></li>
                  <li><label><input type="checkbox" /><span>24 electrodes with cables<small>dry, or Ag/AgCl wet with gel, 2.54 mm connectors</small></span></label></li>
                  <li><label><input type="checkbox" /><span>2 ear-clip electrodes<small>for reference and bias</small></span></label></li>
                  <li><label><input type="checkbox" /><span>EEG cap<small>a cap with 24 positions, or electrodes placed by hand</small></span></label></li>
                  <li><label><input type="checkbox" /><span>Wired keyboard, mouse and a battery-powered monitor<small>or a laptop on battery over Wi-Fi</small></span></label></li>
                </ul>
              </div>
            </li>
            <li className="step" id="s2">
              <div className="num">2</div>
              <div className="step-body">
                <div>
                  <h3>Seat the shield on the GPIO header</h3>
                  <p>With the Pi switched off, line PiEEG-24 up with the 40-pin header and press it down evenly until every pin is fully in.</p>
                  <p className="muted">A pin that misses its socket is the most common reason for a board that won’t start. Look along both rows before you power on.</p>
                  <button className="btn" id="seatBtn">Seat the shield</button>
                </div>
                <svg aria-label="Shield being pressed onto the Raspberry Pi header" id="seat" viewBox="0 0 520 220" />
              </div>
            </li>
            <li className="step" id="s3">
              <div className="num">3</div>
              <div className="step-body">
                <div>
                  <h3>Connect twenty-four electrodes</h3>
                  <p>Electrodes 1–8 go to J2 on the left edge, 9–16 to J3 on the right edge and 17–24 to J4 at the lower left. Clip the reference and the bias, the top two pins of J2, to the earlobes. One reference serves all twenty-four channels.</p>
                  <p className="muted">This is a suggested layout: channels 1–16 match PiEEG-16, and 17–24 add the midline and four sites around the motor cortex. Use any positions you need, and follow the labels printed next to each pin. Keep the cables short and tidy: twenty-four loose leads pick up a lot of noise.</p>
                  <div className="wire-list" id="wireList" />
                </div>
                <svg aria-label="Wiring map from electrodes to the PiEEG-24 headers J2, J3 and J4" id="wire" viewBox="0 0 560 750" />
              </div>
            </li>
            <li className="step" id="s4">
              <div className="num">4</div>
              <div className="step-body">
                <div>
                  <h3>Power it from the battery only</h3>
                  <p>Plug the power bank into the Pi and run the monitor from the same bank. The board has no patient isolation, so the battery is what keeps the person safe and the signal clean. It’s printed on the board for a reason.</p>
                </div>
                <div className="dodont">
                  <div className="yes">
                    <h4>Do</h4>
                    <ul>
                      <li>5 V power bank, 3 A output</li>
                      <li>Monitor powered from the same bank</li>
                      <li>Short, thick USB cable</li>
                      <li>Wired keyboard and mouse</li>
                    </ul>
                  </div>
                  <div className="no">
                    <h4>Don’t</h4>
                    <ul>
                      <li>Wall adapters or chargers</li>
                      <li>USB from a computer on mains</li>
                      <li>Charging while electrodes are on</li>
                      <li>Phones and routers close by</li>
                    </ul>
                  </div>
                </div>
              </div>
            </li>
            <li className="step" id="s5">
              <div className="num">5</div>
              <div className="step-body">
                <div>
                  <h3>Enable SPI and install the SDK</h3>
                  <p>Switch on SPI once and reboot, then download the PiEEG-24 Python SDK from GitHub and install its four packages.</p>
                  <p className="muted">Stop PiEEG Server if it’s installed: it holds the same GPIO pins. SPI1 and audio-HAT overlays must also be off, because they use GPIO19 and GPIO21.</p>
                </div>
                <div className="code">
                  <button className="copy" data-copy="install">Copy</button>
                  <pre id="code-install"><span className="c">{"# first time only: Interface Options → SPI → Enable"}</span>{"\nsudo raspi-config\nsudo reboot\n\n"}<span className="c">{"# get the SDK"}</span>{"\ngit clone https://github.com/pieeg-club/PiEEG-24\ncd PiEEG-24/SDK\n"}<span className="p">{"pip install"}</span>{" spidev numpy scipy matplotlib"}</pre>
                </div>
              </div>
            </li>
            <li className="step" id="s6">
              <div className="num">6</div>
              <div className="step-body">
                <div>
                  <h3>Run the self-test</h3>
                  <p>One command checks the whole board with no electrodes connected: all three chips, the sample rate, the noise floor of every channel and the internal test signal. It saves a report image with all 24 channels.</p>
                  <p className="muted">A failure names the chip or channel at fault, so you know where to look before you put on a cap.</p>
                </div>
                <div className="urls">
                  <div className="url">
                    <div><code>python3 selftest.py</code><small>About 30 seconds, then saves pieeg24_selftest.png</small></div>
                    <button className="copy" data-text="python3 selftest.py">Copy</button>
                  </div>
                  <table className="ports">
                    <tbody>
                      <tr><td>Chip ID</td><td>0x3E on U5, U6 and U7</td></tr>
                      <tr><td>Sample rate</td><td>250 SPS on all three chips</td></tr>
                      <tr><td>Noise</td><td>below 1 µV on all 24 shorted inputs</td></tr>
                      <tr><td>Test signal</td><td>the same 1 Hz square wave on every channel</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </li>
            <li className="step" id="s7">
              <div className="num">7</div>
              <div className="step-body">
                <div>
                  <h3>Check the signal before you record</h3>
                  <p>With twenty-four channels, one bad contact is easy to miss. Open the live plot, look at every trace, then work through the list.</p>
                  <ul className="tick" id="quiet">
                    <li><label><input type="checkbox" /><span>All 24 traces look alike at rest<small>a flat or wild channel means a loose electrode</small></span></label></li>
                    <li><label><input type="checkbox" /><span>Ear clips firmly on<small>a loose REF or BIAS makes every channel noisy</small></span></label></li>
                    <li><label><input type="checkbox" /><span>Board on an insulating surface</span></label></li>
                    <li><label><input type="checkbox" /><span>Feet off the floor, no metal stool</span></label></li>
                    <li><label><input type="checkbox" /><span>Gel on the electrodes for the lowest noise</span></label></li>
                  </ul>
                </div>
                <div>
                  <p className="muted" style={{ marginBottom: "8px" }}>Still noisy? Press <b>s</b> in the live plot to short every input: each trace should sit within about 1 µV. If only one group of eight is noisy, check that header (J2, J3 or J4) and its electrodes.</p>
                  <div className="code">
                    <button className="copy" data-copy="short">Copy</button>
                    <pre id="code-short"><span className="c">{"# electrodes, 1–40 Hz + 50 Hz notch"}</span>{"\npython3 plot_live.py\n\n"}<span className="c">{"# keys: s shorted inputs · t test signal · n normal"}</span></pre>
                  </div>
                </div>
              </div>
            </li>
            <li className="step" id="s8">
              <div className="num">8</div>
              <div className="step-body">
                <div>
                  <h3>Plot, record and use the data</h3>
                  <p>Watch all 24 channels live, record them to CSV, or read them into NumPy in your own Python code. Channels are colour-coded by chip: blue for E1–E8, orange for E9–E16, green for E17–E24.</p>
                  <p className="muted">No board yet? Add <code>--mock</code> to try the live plot on any computer.</p>
                </div>
                <div className="code">
                  <div className="tabs" id="codeTabs" role="tablist" />
                  <button className="copy" data-copy="tab" style={{ top: "52px" }}>Copy</button>
                  <pre id="code-tab" />
                </div>
              </div>
            </li>
          </ol>
        </section>
        <section className="safety-band" id="safety">
          <h2>Before you put it on anyone</h2>
          <ul>
            <li>PiEEG-24 is not a medical device and isn’t certified by the FDA, CE or any other regulator. It’s for education, research and engineering only, never for diagnosis or treatment.</li>
            <li>The board has no patient isolation circuitry. Power the Pi, the shield and anything connected to them from a 5 V battery only, and never connect it to mains power.</li>
            <li>Don’t use it with a pacemaker or other implanted device without asking a physician first.</li>
            <li>Stop if the skin becomes irritated or the person feels any discomfort.</li>
          </ul>
        </section>
      </div>
    </section>
  );
}

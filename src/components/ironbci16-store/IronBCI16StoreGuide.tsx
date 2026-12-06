"use client";

/**
 * IronBCI-16 interactive guide for the store page (/store/ironbci-16):
 * "Where to use it" live demos + step-by-step "How to set it up".
 *
 * Same layout as the PiEEG-24 guide. IronBCI-16 streams over Bluetooth LE 5, so the steps use
 * PiEEG Cloud in the browser, the JavaScript SDK and the Python SDK from the IronBCI_16 repository
 * (PiEEG Server does not list IronBCI-16 yet).
 * Interactivity: ./ironbci16-store-guide-engine.js, mounted after hydration and stopped on unmount.
 * Styles: ./ironbci16-store-guide.css (scoped to #ironbci16-guide).
 */

import { useEffect, useRef } from "react";
import { mountIronBCI16StoreGuide } from "./ironbci16-store-guide-engine.js";
import "./ironbci16-store-guide.css";

export default function IronBCI16StoreGuide() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return mountIronBCI16StoreGuide(root);
  }, []);

  return (
    <section ref={rootRef} aria-label="IronBCI-16: where to use it and how to set it up" id="ironbci16-guide">
      <div className="wrap ig-main">
        <div className="ig-kicker">Interactive guide</div>
        <section id="where">
          <div className="sec-head">
            <h2>Where to use it</h2>
            <p>Sixteen channels with no cable to a computer: a full 10-20 layout on the head, two rows of electrodes along the forearm, or EEG while you walk around the room. Pick a use case and try the live demo.</p>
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
            <p>A power bank, sixteen electrodes and a browser. Six steps from the box to all 16 channels live over Bluetooth.</p>
          </div>
          <ol className="steps">
            <li className="step" id="s1">
              <div className="num">1</div>
              <div className="step-body">
                <div>
                  <h3>Gather the kit</h3>
                  <p>IronBCI-16 is standalone: no Raspberry Pi and no cable to a computer. Everything runs from one power bank.</p>
                  <p className="progress" id="kitProgress" />
                </div>
                <ul className="tick" id="kit">
                  <li><label><input type="checkbox" /><span>IronBCI-16<small>ADC board and Bluetooth board, stacked on standoffs</small></span></label></li>
                  <li><label><input type="checkbox" /><span>5 V power bank and a short Micro-USB cable</span></label></li>
                  <li><label><input type="checkbox" /><span>16 electrodes with cables<small>dry, or Ag/AgCl wet with gel, 2.54 mm connectors</small></span></label></li>
                  <li><label><input type="checkbox" /><span>2 ear-clip electrodes<small>for reference and bias</small></span></label></li>
                  <li><label><input type="checkbox" /><span>EEG cap or headband<small>a 16-position cap, or electrodes placed by hand</small></span></label></li>
                  <li><label><input type="checkbox" /><span>Something to receive the data<small>Chrome or Edge with Bluetooth LE, or Python 3.8+</small></span></label></li>
                </ul>
              </div>
            </li>
            <li className="step" id="s2">
              <div className="num">2</div>
              <div className="step-body">
                <div>
                  <h3>Connect sixteen electrodes</h3>
                  <p>E1–E8 go to the 10-pin header, which also carries REF and BIAS; E9–E16 go to the 8-pin header. Clip the reference to the left earlobe and the bias to the right one. One reference serves all sixteen channels.</p>
                  <p className="muted">This is a suggested layout, the same as the PiEEG-16 default. Use any positions you need and follow the labels next to each pin. Keep the cables short and tidy: sixteen loose leads pick up a lot of noise.</p>
                  <div className="wire-list" id="wireList" />
                </div>
                <svg aria-label="Wiring map from electrodes to the two IronBCI-16 electrode headers" id="wire" viewBox="0 0 560 540" />
              </div>
            </li>
            <li className="step" id="s3">
              <div className="num">3</div>
              <div className="step-body">
                <div>
                  <h3>Power it from the battery only</h3>
                  <p>Plug the power bank into the Micro-USB socket. The board starts advertising over Bluetooth as <b>IRONBCI_16</b> and waits for a connection. It isn’t a medical device, so the battery is what keeps the person safe and the signal clean.</p>
                </div>
                <div className="dodont">
                  <div className="yes">
                    <h4>Do</h4>
                    <ul>
                      <li>5 V power bank or battery</li>
                      <li>Charge the bank before the session</li>
                      <li>Short Micro-USB cable</li>
                      <li>Board on an insulating surface</li>
                    </ul>
                  </div>
                  <div className="no">
                    <h4>Don’t</h4>
                    <ul>
                      <li>Wall chargers or desk supplies</li>
                      <li>USB from a computer on mains</li>
                      <li>Charging while electrodes are on</li>
                      <li>Phones and routers close by</li>
                    </ul>
                  </div>
                </div>
              </div>
            </li>
            <li className="step" id="s4">
              <div className="num">4</div>
              <div className="step-body">
                <div>
                  <h3>Connect over Bluetooth</h3>
                  <p>The quickest way is PiEEG Cloud: open it in Chrome or Edge, choose IronBCI-16 and pick IRONBCI_16 in the Bluetooth list. No pairing and no install. All 16 channels start streaming at 250 samples per second.</p>
                  <p className="muted">Only one app can hold the Bluetooth link at a time. Disconnect the browser before you run a Python script, and the other way round.</p>
                </div>
                <div className="urls">
                  <div className="url">
                    <div><code>pieeg.com/cloud</code><small>Chrome or Edge on Windows, macOS, ChromeOS or Android</small></div>
                    <a className="copy" href="/cloud" style={{ textDecoration: "none" }}>Open</a>
                  </div>
                  <table className="ports">
                    <tbody>
                      <tr><td>Device name</td><td>IRONBCI_16</td></tr>
                      <tr><td>Channels</td><td>16, in µV</td></tr>
                      <tr><td>Sample rate</td><td>250 SPS per channel</td></tr>
                      <tr><td>Pairing</td><td>none needed</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </li>
            <li className="step" id="s5">
              <div className="num">5</div>
              <div className="step-body">
                <div>
                  <h3>Check the signal before you record</h3>
                  <p>With sixteen channels, one bad contact is easy to miss. Look at every trace in the live view, then work through the list.</p>
                  <ul className="tick" id="quiet">
                    <li><label><input type="checkbox" /><span>All 16 traces look alike at rest<small>a flat or wild channel means a loose electrode</small></span></label></li>
                    <li><label><input type="checkbox" /><span>Ear clips firmly on<small>a loose REF or BIAS makes every channel noisy</small></span></label></li>
                    <li><label><input type="checkbox" /><span>Power bank unplugged from its charger</span></label></li>
                    <li><label><input type="checkbox" /><span>Board away from Wi-Fi routers and phones</span></label></li>
                    <li><label><input type="checkbox" /><span>Gel on the electrodes for the lowest noise</span></label></li>
                  </ul>
                </div>
                <div>
                  <p className="muted" style={{ marginBottom: "8px" }}>Quick test: blink, and the front channels show large slow dips; clench your jaw, and fast bursts appear on every channel. If only one group of eight is noisy, check that header and its electrodes.</p>
                  <div className="code">
                    <button className="copy" data-copy="short">Copy</button>
                    <pre id="code-short"><span className="c">{"# live plot in Python instead of the browser"}</span>{"\npython Graph.py --window 5\n\n"}<span className="c">{"# per-channel autoscale · 1 s refresh"}</span></pre>
                  </div>
                </div>
              </div>
            </li>
            <li className="step" id="s6">
              <div className="num">6</div>
              <div className="step-body">
                <div>
                  <h3>Plot, record and use the data</h3>
                  <p>Record to CSV in the browser, to Excel or CSV with the Python SDK, or read the stream into your own web app with the JavaScript SDK. Raw Bluetooth details are there too if you write your own client.</p>
                  <p className="muted">The datasets folder on GitHub has two real recordings to practise on: eyes open at rest, and chewing with blinking.</p>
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
            <li>IronBCI-16 is not a medical device and isn’t certified by the FDA, CE or any other regulator. It’s for education, research and engineering only, never for diagnosis or treatment.</li>
            <li>Power it from a 5 V power bank or battery only. Never use a wall charger, a desk power supply or a computer USB port while electrodes are on a person.</li>
            <li>Don’t use it with a pacemaker or other implanted device without asking a physician first.</li>
            <li>Stop if the skin becomes irritated or the person feels any discomfort.</li>
          </ul>
        </section>
      </div>
    </section>
  );
}

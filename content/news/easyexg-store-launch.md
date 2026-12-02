---
title: "EasyEXG Launches at $39: Single-Channel EMG, ECG, EOG, and EEG Front End"
date: "2026-11-28"
category: "Hardware"
excerpt: "EasyEXG is now available in the PiEEG Store for $39 with an interactive 3D viewer, Arduino and Wi-Fi sketches, EasyEXG Studio, and a 3D-printable enclosure."
image: "/products/easyexg/easyexg-board-overview.webp"
featured: true
tags: ["Hardware", "EasyEXG", "EMG", "ECG", "EOG", "EEG", "Arduino", "ESP32", "Open Source"]
---

**[EasyEXG](/store/easyexg)** is now available in the PiEEG Store for **$39**, bringing a compact, verified analog front end for **EMG, ECG, EOG, and EEG** to any microcontroller with an analog input.

Measuring 46 x 26 mm and running from 3.3 V or 5 V, EasyEXG connects via three jumper wires (`GND`, `VCC`, `OUT`) to an Arduino UNO, UNO R4 WiFi, Nano, ESP32, ESP8266, STM32, or Raspberry Pi Pico so you can read biosignals directly with `analogRead()`.

## Analog Chain and Hardware Highlights

- **TI INA333 + OPA4388 Signal Chain:** 9.9x instrumentation amplifier front stage (CMRR >= 100 dB) followed by a 0.16 Hz high-pass filter, selectable gain, and a 500 Hz 2nd-order Sallen-Key low-pass filter, plus an active driven-right-leg (DRL) reference to suppress mains hum.
- **Jumper-Selectable Gain (`JP1`):** Leave open for **221x** gain (EMG and EOG) or bridge with solder for **1,048x** gain (ECG and EEG).
- **Flexible Electrode Inputs:** Plug a standard 3-lead snap-electrode cable into the 3.5 mm jack (`J1`) or wire loose leads to the 3-pin header (`J2`).
- **Complete Software and 3D Case:** Includes USB and Wi-Fi microcontroller sketches, the **EasyEXG Studio** Python viewer, ngspice-verified documentation, and a 3D-printable enclosure STL on Thingiverse.

*Safety note: EasyEXG has no patient isolation and is a research and education tool, not a medical device. Always power EasyEXG and any connected microcontroller from a 5 V battery power bank or a laptop running on battery with the charger unplugged while electrodes are on a person.*

- **Order EasyEXG ($39):** [PiEEG Store: EasyEXG](/store/easyexg)
- **GitHub Repository:** [github.com/pieeg-club/EasyEXG](https://github.com/pieeg-club/EasyEXG)
- **Documentation:** [docs.pieeg.com](https://docs.pieeg.com/hardware/devices/easy_exg/specification/)

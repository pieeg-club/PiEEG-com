---
title: "PiEEG Atlas: Interactive 3D Human Brain Atlas with Live Web Bluetooth EEG Mapping"
date: "2026-11-30"
category: "Software"
excerpt: "PiEEG Atlas combines cortical and deep brain parcellations, tractography, and MRI sections with real-time scalp-projected EEG heatmaps directly in the browser."
image: "/news-images/pieeg-studio-overview.png"
featured: false
tags: ["Open Source", "Neuroscience", "Web Bluetooth", "3D", "WebXR", "Octopus-16", "IronBCI"]
---

**[PiEEG Atlas](https://github.com/pieeg-club/PiEEG-atlas)** is a new open-source, browser-based 3D human brain atlas built upon Planum (`JoshuaDuq/planumatlas`) for neuroanatomy education, research, and live EEG visualization.

Running entirely in the browser with CDN-backed Meshopt-compressed 3D meshes and offline PWA caching, PiEEG Atlas lets users inspect cortical and deep parcellations, white-matter tractography, and linked MRI sections alongside real-time scalp-projected EEG band power heatmaps.

## Live EEG Heatmap and Researcher Workbench

Opening **Live EEG** in PiEEG Atlas streams band power (`Delta`, `Theta`, `Alpha`, `Beta`, `Gamma`, `Focus Ratio`, or `RMS`) onto the 3D cortical surface and cut planes with raycasted electrode markers:

- **JS Mock Simulator:** Built-in 8, 16, or 32-channel simulator with brain-state presets (`Relaxed Alpha`, `Focused Beta`, `Drowsy Theta`, `Balanced`) requiring no hardware.
- **Direct Web Bluetooth & Web Serial:** Connect directly in Chrome or Edge to `Octopus-16`, `IronBCI-8`, `IronBCI-16` over Web Bluetooth, or `IronBCI-32` over Web Serial, or connect to `PiEEG-server` via WebSocket (`ws://localhost:1616`).
- **Montages & Workbench:** Supports `Octopus-16 Patch` (with interactive 3D cortex placement), `10-20 / 10-10 Scalp`, `PiEEG XR-8`, and `PiEEG XR-16`, plus live multi-channel waveforms, 0-60 Hz FFT PSD, DSP filters (Hampel, Butterworth bandpass, 50/60 Hz notch), event markers, and CSV export.
- **Offline PWA & AR View:** Cache the active anatomy or full ~650 MB dataset for offline classroom use, or launch an AR view via WebXR (`immersive-ar`) or camera passthrough.

*Note: PiEEG Atlas is for research and education only and is not a medical device. Cortical heatmaps represent scalp-projected topographic interpolation rather than inverse source localization.*

- **GitHub Repository:** [github.com/pieeg-club/PiEEG-atlas](https://github.com/pieeg-club/PiEEG-atlas)

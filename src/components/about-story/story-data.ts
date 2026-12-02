/**
 * Data for the interactive PiEEG story on /about.
 *
 * Every milestone is dated and sourced: PiEEG newsroom posts (/news/...),
 * the Crowd Supply campaign, arXiv papers and press articles. The growth
 * chart is computed from this list, so adding a milestone here updates it.
 */

export type Kind = "hardware" | "software" | "ai" | "community" | "press" | "company";

export type Milestone = {
  date: string; // YYYY-MM-DD
  yearOnly?: boolean; // exact month not known: show the year only
  kind: Kind;
  title: string;
  blurb: string;
  href: string;
  image?: string;
};

export const KIND_META: Record<Kind, { label: string; color: string }> = {
  hardware: { label: "Hardware", color: "#06b6d4" },
  software: { label: "Software", color: "#8b5cf6" },
  ai: { label: "AI agent", color: "#d946ef" },
  community: { label: "Community & academy", color: "#10b981" },
  press: { label: "Press", color: "#f59e0b" },
  company: { label: "Company", color: "#64748b" },
};

export const MILESTONES: Milestone[] = [
  // ---------------------------------------------------------------- 2022–2023
  { date: "2022-01-05", kind: "hardware", title: "The first PiEEG paper", blurb: "\u201cTurn a Raspberry Pi into a brain-computer interface to measure biosignals\u201d, published on arXiv.", href: "https://arxiv.org/abs/2201.02228", image: "/products/pieeg.png" },
  { date: "2022-03-01", yearOnly: true, kind: "company", title: "PiEEG founded in Edinburgh", blurb: "A low-cost, open-source way to read EEG, EMG and ECG with a Raspberry Pi.", href: "/about" },
  { date: "2022-09-01", yearOnly: true, kind: "press", title: "Raspberry Pi and Tom's Hardware notice", blurb: "\u201cRaspberry Pi-to-brain interface\u201d on the official Raspberry Pi blog.", href: "https://www.raspberrypi.com/news/raspberry-pi-to-brain-interface/" },
  { date: "2023-01-11", kind: "community", title: "Crowd Supply campaign goes live", blurb: "PiEEG, the open-source Raspberry Pi shield for biosignals, opens for pre-order.", href: "https://www.crowdsupply.com/hackerbci/pieeg", image: "/products/pieeg.png" },
  { date: "2023-01-23", kind: "hardware", title: "JNEEG for NVIDIA Jetson Nano", blurb: "8-channel shield that runs deep learning on live EEG, right on the Jetson.", href: "https://arxiv.org/abs/2301.11110", image: "/products/jneeg.png" },
  { date: "2023-04-03", kind: "press", title: "Hackaday, Hackster and CNX Software cover PiEEG", blurb: "“PiEEG offers affordable brain-computer interface.”", href: "https://hackaday.com/2023/04/03/pieeg-offers-affordable-brain-computer-interface" },
  { date: "2023-04-27", kind: "company", title: "Campaign closes at 520% funded", blurb: "$20,800 raised against a $4,000 goal.", href: "https://www.crowdsupply.com/hackerbci/pieeg/crowdfunding", image: "/products/pieeg.png" },
  { date: "2023-09-01", yearOnly: true, kind: "press", title: "IEEE Spectrum and VICE features", blurb: "DIY neurotechnology goes mainstream: PiEEG as an all-in-one BCI platform.", href: "https://spectrum.ieee.org/neurotechnology-diy" },
  // ---------------------------------------------------------------- 2024
  { date: "2024-04-16", kind: "hardware", title: "First PiEEG-8 units ship to backers", blurb: "Eight-channel shields go out worldwide through Crowd Supply and Mouser.", href: "https://crowdsupply.com/hackerbci/pieeg/updates", image: "/products/pieeg-clean.png" },
  { date: "2024-05-08", kind: "hardware", title: "ardEEG for Arduino UNO R4 WiFi", blurb: "8 channels of EEG, EMG and ECG over Wi-Fi. Featured by Hackaday and the Arduino Blog.", href: "https://hackaday.com/2024/05/08/ardeeg-lowers-the-cost-of-brain-computer-interfaces", image: "/products/ardeeg.png" },
  { date: "2024-09-17", kind: "hardware", title: "PiEEG-16 for Raspberry Pi 5", blurb: "Two ADS1299 converters, 16 simultaneous 24-bit channels.", href: "https://hackaday.com/2024/09/17/latest-pieeg-shield-now-offers-16-channels", image: "/products/pieeg-16.png" },
  // ---------------------------------------------------------------- 2025
  { date: "2025-03-20", kind: "hardware", title: "PiEEG Kit: a biosignal lab in a case", blurb: "Raspberry Pi, screen and electrodes in one carry case. Covered by Hackaday, Tom's Hardware and It's FOSS.", href: "https://hackaday.com/2025/03/20/pieeg-kit-is-a-self-contained-biosignal-laboratory/" },
  { date: "2025-04-18", kind: "community", title: "Discord reaches 5,000 members", blurb: "Researchers, students and makers building BCI together.", href: "/news/discord-community-milestone", image: "/news-images/discord-community.jpg" },
  { date: "2025-04-25", kind: "community", title: "Machine Learning for EEG course", blurb: "A complete Python course on classifying brain signals.", href: "/news/ml-eeg-python-course", image: "/news-images/ml-eeg.jpg" },
  { date: "2025-06-10", kind: "hardware", title: "IronBCI-32 for professional research", blurb: "32 channels, four AD7771 converters and an STM32H7.", href: "/news/ironbci-32-professional", image: "/products/ironbci-32.png" },
  { date: "2025-07-15", kind: "hardware", title: "IronBCI: wireless 8-channel BCI", blurb: "Battery-powered, Bluetooth LE, phone and browser ready.", href: "/news/ironbci-launch", image: "/products/ironbci-top.png" },
  { date: "2025-09-22", kind: "hardware", title: "MicroBCI shield for STM32", blurb: "Portable BCI on the NUCLEO-WB55 with Bluetooth.", href: "/news/microbci-stm32-launch", image: "/products/microbci.png" },
  { date: "2025-11-12", kind: "hardware", title: "3D-printable EEG headset", blurb: "Open design anyone can print and assemble.", href: "/news/3d-printable-headset", image: "/news-images/3d-headset.jpg" },
  // ---------------------------------------------------------------- 2026
  { date: "2026-03-18", kind: "software", title: "OpenClaw controlled by the brain", blurb: "A robotic claw driven by live EEG through PiEEG.", href: "/news/openclaw-brain-control", image: "/news-images/openclaw-pieeg.png" },
  { date: "2026-04-03", kind: "software", title: "New software for every PiEEG device", blurb: "One modern stack for acquisition and streaming.", href: "/news/pieeg-software-update", image: "/news-images/pieeg-software.jpg" },
  { date: "2026-05-07", kind: "community", title: "Neuroscience hackathon announced", blurb: "Low-cost BCI and open-source software, in Ottawa.", href: "/news/neuroscience-hackathon-announcement", image: "/news-images/hackathon.jpg" },
  { date: "2026-05-29", kind: "hardware", title: "PiEEG XR for Meta Quest", blurb: "A neural face interface: dry electrodes in the VR face mask.", href: "/news/pieeg-xr-launch", image: "/products/pieeg-xr.png" },
  { date: "2026-06-13", kind: "hardware", title: "Coin-sized 16-channel EEG", blurb: "Octopus 16: 16 channels on a 26 mm board.", href: "/news/coin-sized-16ch-eeg", image: "/products/octopus16.png" },
  { date: "2026-06-14", kind: "press", title: "UploadVR features PiEEG XR", blurb: "Expressive VR avatars without face-tracking cameras.", href: "/news/uploadvr-feature", image: "/news-images/uploadvr-feature.jpg" },
  { date: "2026-06-15", kind: "ai", title: "PiEEG-Agent: talk to your brain data", blurb: "The first conversational AI built for live BCI development.", href: "/news/pieeg-agent-launch", image: "/news-images/pieeg-agent-launch.jpg" },
  { date: "2026-06-16", kind: "community", title: "First BCI World Cup proof of concept", blurb: "Competitive brain-computer interface games, built on PiEEG.", href: "/news/bci-world-cup-announcement", image: "/news-images/linkedin-announcement.jpg" },
  { date: "2026-06-27", kind: "software", title: "Zero-installation, browser-native hardware", blurb: "Connect a board from a browser tab. No drivers.", href: "/news/browser-native-hardware" },
  { date: "2026-06-28", kind: "community", title: "Official Thingiverse account", blurb: "STL files for headsets, electrode holders and enclosures.", href: "/news/thingiverse-account-launch", image: "/news-images/thingiverse.jpg" },
  { date: "2026-07-01", kind: "software", title: "pieeg.js browser SDK", blurb: "Zero-dependency JavaScript over Web Serial and Bluetooth.", href: "/news/pieeg-js-browser-sdk", image: "/news-images/pieeg-js.jpg" },
  { date: "2026-07-23", kind: "ai", title: "Buddy: AI copilot in the browser", blurb: "Turns a live EEG stream into a plain-English dialogue.", href: "/news/meet-buddy-ai-copilot", image: "/news-images/pieeg-agent-launch.jpg" },
  { date: "2026-07-29", kind: "hardware", title: "Octopus 16 launches on Elecrow", blurb: "Wireless 16-channel BCI on the XIAO ESP32-S3.", href: "/news/octopus-16-elecrow-launch", image: "/news-images/octopus16-launch.jpg" },
  { date: "2026-08-02", kind: "press", title: "CNX Software features Octopus 16", blurb: "Coverage of the coin-sized wireless EEG.", href: "/news/octopus-16-cnx-software-feature", image: "/news-images/octopus-cnx.jpg" },
  { date: "2026-08-10", kind: "software", title: "BodyPress for mobile and Meta Quest", blurb: "Your neural data in your pocket and in VR.", href: "/news/bodypress-mobile-launch", image: "/news-images/bodypress.png" },
  { date: "2026-08-21", kind: "community", title: "1020 Academy launches", blurb: "Learn BCI with live brain data in the browser, with AI-assisted lessons.", href: "/news/1020-academy-launch", image: "/news-images/1020.jpg" },
  { date: "2026-08-23", kind: "software", title: "bioIDE", blurb: "Write JavaScript against live EEG in the browser.", href: "/news/bioide", image: "/news-images/bioide.jpg" },
  { date: "2026-09-05", kind: "hardware", title: "Aura VR wristband", blurb: "Muscle and motion streamed live from the wrist.", href: "/news/aura-vr-launch", image: "/news-images/aura-vr-wristband.png" },
  { date: "2026-09-10", kind: "community", title: "PiEEG on Kaggle", blurb: "Open datasets and notebooks for the ML community.", href: "/news/kaggle-launch", image: "/news-images/ml-eeg.jpg" },
  { date: "2026-09-24", kind: "ai", title: "MCP: your editor reads the EEG stream", blurb: "Claude Code, Cursor and Copilot can inspect live signal quality and metrics.", href: "/news/pieeg-agent-mcp", image: "/news-images/New-MCP-server.png" },
  { date: "2026-10-04", kind: "software", title: "octoBridge browser lab", blurb: "Biosignals and the room, in one browser lab.", href: "/news/octobridge-launch", image: "/news-images/octobridge.jpg" },
  { date: "2026-10-14", kind: "software", title: "Live Lab (Bio-Pen)", blurb: "Shareable live biosignal pipelines in a single URL.", href: "/news/live-lab-biopen", image: "/news-images/biopen.jpg" },
  { date: "2026-10-15", kind: "hardware", title: "Kraken Link: 48 wireless channels", blurb: "The foundation for modular 128 to 192+ channel systems.", href: "/news/kraken-link-high-density-wireless-bci", image: "/news-images/octopus-128.jpg" },
  { date: "2026-10-17", kind: "software", title: "Optical Physiological Bench", blurb: "Webcam rPPG alongside live EEG.", href: "/news/optical-physiological-bench", image: "/news-images/optical-bench.jpg" },
  { date: "2026-10-18", kind: "software", title: "Oculomotor and pupillometry bench", blurb: "Blinks, eye movement and pupil size in PiEEG Cloud.", href: "/news/oculomotor-blink-pupillometry-bench", image: "/news-images/oculomotor-bench.jpg" },
  { date: "2026-10-19", kind: "software", title: "PiEEG Cloud opens to BrainFlow boards", blurb: "Third-party EEG hardware, browser-native.", href: "/news/brainflow-devices-pieeg-cloud", image: "/news-images/brainflow-pieeg-cloud.jpg" },
  { date: "2026-10-22", kind: "hardware", title: "OctoBio Kit and OctoBio Studio", blurb: "16-channel wireless EEG meets Arduino, coded in the browser.", href: "/news/octobio-kit-and-studio-launch", image: "/news-images/octobio-studio.jpg" },
  { date: "2026-10-25", kind: "hardware", title: "PiEEG-24 engineering update", blurb: "Real-time 24-channel dry EEG on Raspberry Pi, Rust-accelerated.", href: "/news/pieeg-24-rust-raspberry-pi-update", image: "/news-images/pieeg-24-board.jpg" },
  { date: "2026-11-05", kind: "software", title: "octoWatch on Garmin Connect IQ", blurb: "16-channel EEG straight to the wrist.", href: "/news/octowatch-garmin-connect-iq-launch", image: "/news-images/octowatch-garmin.jpg" },
  { date: "2026-11-06", kind: "software", title: "PiEEG Studio", blurb: "MNE-Python analysis and MOABB benchmarks in the browser.", href: "/news/pieeg-studio-browser-mne-moabb", image: "/news-images/pieeg-studio-overview.png" },
  { date: "2026-11-09", kind: "community", title: "Aura EMG challenge: 120+ Kaggle teams", blurb: "Calibration-free gesture decoding across unseen users.", href: "/news/aura-calibration-free-emg-challenge-kaggle", image: "/news-images/aura-kaggle-challenge.jpg" },
  { date: "2026-11-10", kind: "press", title: "MoguLive independent review", blurb: "Two months of VR testing of PiEEG XR in Japan.", href: "/news/pieeg-xr-mogulive-independent-review", image: "/news-images/mogulive-pieeg-xr-review.jpg" },
  { date: "2026-11-11", kind: "ai", title: "OctoKin: biosignals for physical AI", blurb: "Open-source human feedback for NVIDIA Isaac and ROS 2.", href: "/news/octokin-open-source-physical-ai", image: "/news-images/octokin-physical-ai.jpg" },
  { date: "2026-11-12", kind: "ai", title: "Hello Octopus 16: AI-ready workbench", blurb: "A 60-second hackathon starter with ready-to-paste prompts for AI coding tools.", href: "/news/hello-world-octopus-16", image: "/news-images/hello-world-octopus-16.png" },
  { date: "2026-11-23", kind: "company", title: "PiEEG XR live on Kickstarter", blurb: "After field trials in Tokyo and Madrid and factory production.", href: "/news/pieeg-xr-kickstarter-november-23-launch", image: "/news-images/pieeg-xr-kickstarter-nov23.jpg" },
];

/** Count milestones per year and kind (for the growth chart). */
export function countsByYear() {
  const years = Array.from(new Set(MILESTONES.map((m) => m.date.slice(0, 4)))).sort();
  return years.map((year) => {
    const row: Record<Kind, number> = { hardware: 0, software: 0, ai: 0, community: 0, press: 0, company: 0 };
    MILESTONES.filter((m) => m.date.startsWith(year)).forEach((m) => (row[m.kind] += 1));
    return { year, ...row, total: Object.values(row).reduce((a, b) => a + b, 0) };
  });
}

export const BOARDS = [
  { name: "PiEEG-8", year: 2023, ch: 8, img: "/products/pieeg.png", model: "/products/pieeg-8/3d/pieeg8-3d-board.html" },
  { name: "JNEEG", year: 2023, ch: 8, img: "/products/jneeg.png" },
  { name: "ardEEG", year: 2024, ch: 8, img: "/products/ardeeg.png" },
  { name: "PiEEG-16", year: 2024, ch: 16, img: "/products/pieeg-16.png", model: "/products/pieeg-16/3d/pieeg16-3d-board.html" },
  { name: "IronBCI-32", year: 2025, ch: 32, img: "/products/ironbci-32.png", model: "/products/ironbci-32/3d/ironbci32-3d-board.html" },
  { name: "IronBCI-8", year: 2025, ch: 8, img: "/products/ironbci-top.png", model: "/products/ironbci-8/3d/ironbci8-3d-model.html" },
  { name: "MicroBCI", year: 2025, ch: 8, img: "/products/microbci.png" },
  { name: "PiEEG XR", year: 2026, ch: 8, img: "/products/pieeg-xr.png", model: "/products/pieeg-xr/3d/pieeg-xr-3d-model.html" },
  { name: "Octopus 16", year: 2026, ch: 16, img: "/products/octopus16.png", model: "/products/octopus-16/3d/octopus16-3d-board.html" },
  { name: "OctoBio Kit", year: 2026, ch: 16, img: "/products/octopus16.png", model: "/products/octobio-kit/3d/octobio-kit-3d.html" },
  { name: "Kraken Link", year: 2026, ch: 48, img: "/news-images/octopus-128.jpg" },
] as const;

export const MODELS_3D = [
  { name: "PiEEG-8", src: "/products/pieeg-8/3d/pieeg8-3d-board.html" },
  { name: "PiEEG-16", src: "/products/pieeg-16/3d/pieeg16-3d-board.html" },
  { name: "IronBCI-8", src: "/products/ironbci-8/3d/ironbci8-3d-model.html" },
  { name: "IronBCI-32", src: "/products/ironbci-32/3d/ironbci32-3d-board.html" },
  { name: "Octopus 16", src: "/products/octopus-16/3d/octopus16-3d-board.html" },
  { name: "PiEEG XR", src: "/products/pieeg-xr/3d/pieeg-xr-3d-model.html" },
  { name: "OctoBio Kit", src: "/products/octobio-kit/3d/octobio-kit-3d.html" },
  { name: "EasyEXG", src: "/products/easyexg/3d/easyexg-3d-board.html" },
];

export const PRINTABLES = [
  { name: "PiEEG Pi 5 case", href: "https://www.thingiverse.com/thing:7377540" },
  { name: "IronBCI enclosure", href: "https://www.thingiverse.com/thing:7375230" },
  { name: "IronBCI 3D headset", href: "https://www.thingiverse.com/thing:7377545" },
  { name: "IronBCI-32 enclosure", href: "https://www.thingiverse.com/thing:7387334" },
  { name: "ardEEG enclosure", href: "https://www.thingiverse.com/thing:7403768" },
  { name: "Octopus 16 holder", href: "https://www.thingiverse.com/thing:7386761" },
  { name: "PiEEG XR model", href: "https://www.thingiverse.com/thing:7392535" },
  { name: "Aura VR case", href: "https://www.thingiverse.com/thing:7407637" },
];

export const PRESS = [
  { name: "IEEE Spectrum", year: 2023, url: "https://spectrum.ieee.org/neurotechnology-diy" },
  { name: "VICE", year: 2023, url: "https://www.vice.com/en/article/88x99k/this-affordable-device-will-let-anyone-connect-their-brain-to-a-computer" },
  { name: "Hackaday", year: 2023, url: "https://hackaday.com/tag/pieeg/" },
  { name: "Tom's Hardware", year: 2022, url: "https://www.tomshardware.com/news/raspberry-pi-on-the-brain" },
  { name: "Raspberry Pi", year: 2022, url: "https://www.raspberrypi.com/news/raspberry-pi-to-brain-interface/" },
  { name: "Hackster.io", year: 2024, url: "https://www.hackster.io/news/ildar-rakhmatulin-launches-a-new-16-channel-pieeg-for-the-most-advanced-brain-machine-interfaces-3327547fb52d" },
  { name: "Arduino Blog", year: 2024, url: "https://blog.arduino.cc/2024/05/10/ardeeg-is-an-arduino-uno-r4-wifi-shield-for-measuring-biosignals/" },
  { name: "CNX Software", year: 2024, url: "https://www.cnx-software.com/2024/05/15/ardeeg-shield-works-with-arduino-uno-r4-wifi-for-biosignals-measurement/" },
  { name: "Electronics Weekly", year: 2024, url: "https://www.electronicsweekly.com/blogs/gadget-master/arduino/measuring-eeg-and-biosignals-with-arduino-ardeeg-shield-2024-05/" },
  { name: "It's FOSS", year: 2025, url: "https://itsfoss.com/news/pieeg-kit/" },
  { name: "Tom's Hardware", year: 2025, url: "https://www.tomshardware.com/raspberry-pi/raspberry-pi-powers-briefcase-sized-pieeg-bio-lab-project" },
  { name: "UploadVR", year: 2026, url: "https://www.uploadvr.com/pieeg-xr-makes-your-vr-avatar-expressive-without-face-tracking/" },
  { name: "Notebookcheck", year: 2026, url: "https://www.notebookcheck.net/For-VR-PiEEG-XR-measures-brain-activity-in-real-time.1311211.0.html" },
  { name: "Mogura VR", year: 2026, url: "https://www.moguravr.com/pieeg-xr-kickstarter-en/" },
  { name: "MoguLive", year: 2026, url: "https://www.moguravr.com/pieeg-xr-review/" },
  { name: "UK Rifter", year: 2026, url: "https://www.ukrifter.com/revolutionising-avatar-control-pieegs-brain-computer-interface-for-quest-headsets/" },
];

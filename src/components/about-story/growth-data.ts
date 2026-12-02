/**
 * Extra data for the PiEEG growth graph on /about: every device with its
 * launch month, and the community and academy events.
 * Dates come from the PiEEG newsroom (content/news), the store and GitHub.
 */

export type Device = { date: string; name: string; img?: string; href: string; note: string };

/** Every device PiEEG has created, in launch order. */
export const DEVICES: Device[] = [
  { date: "2023-01", name: "PiEEG-8", img: "/products/pieeg.png", href: "/hardware/pieeg", note: "8 ch · Raspberry Pi" },
  { date: "2023-01", name: "JNEEG", img: "/products/jneeg.png", href: "/hardware/jneeg", note: "8 ch · Jetson Nano" },
  { date: "2024-05", name: "ardEEG", img: "/products/ardeeg.png", href: "/hardware/ardeeg", note: "8 ch · Arduino R4" },
  { date: "2024-09", name: "PiEEG-16", img: "/products/pieeg-16.png", href: "/hardware/pieeg-16", note: "16 ch · Raspberry Pi 5" },
  { date: "2025-03", name: "PiEEG Kit", img: "/products/pieeg-clean.png", href: "https://hackaday.com/2025/03/20/pieeg-kit-is-a-self-contained-biosignal-laboratory/", note: "lab in a case" },
  { date: "2025-06", name: "IronBCI-32", img: "/products/ironbci-32.png", href: "/hardware/ironbci-32", note: "32 ch · USB" },
  { date: "2025-07", name: "IronBCI-8", img: "/products/ironbci-top.png", href: "/hardware/ironbci", note: "8 ch · Bluetooth" },
  { date: "2025-09", name: "MicroBCI", img: "/products/microbci.png", href: "/hardware/microbci", note: "8 ch · STM32" },
  { date: "2025-11", name: "3D headset", img: "/news-images/3d-headset.jpg", href: "/news/3d-printable-headset", note: "printable EEG cap" },
  { date: "2026-05", name: "PiEEG XR", img: "/products/pieeg-xr.png", href: "/hardware/pieeg-xr", note: "8 ch · VR mask" },
  { date: "2026-07", name: "Octopus 16", img: "/products/octopus16.png", href: "/hardware/octopus-16", note: "16 ch · ESP32-S3" },
  { date: "2026-09", name: "Aura", img: "/news-images/aura-vr-wristband.png", href: "/news/aura-vr-launch", note: "EMG wristband" },
  { date: "2026-10", name: "Kraken Link", img: "/news-images/octopus-128.jpg", href: "/news/kraken-link-high-density-wireless-bci", note: "48 ch wireless" },
  { date: "2026-10", name: "OctoBio Kit", img: "/products/octobio-kit/octobio-kit-overview.png", href: "/hardware/octobio-kit", note: "16 ch biosignal kit" },
  { date: "2026-10", name: "PiEEG-24", img: "/news-images/pieeg-24-board.jpg", href: "/news/pieeg-24-rust-raspberry-pi-update", note: "24 ch · in engineering" },
  { date: "2026-11", name: "EasyEXG", img: "/products/easyexg/easyexg-board-cutout.png", href: "/store/easyexg", note: "single-channel ExG" },
];

export type CommunityEvent = {
  date: string; // YYYY-MM or a range label in `when`
  when: string;
  title: string;
  stat?: string;
  text: string;
  img?: string;
  href: string;
  live?: boolean;
};

export const COMMUNITY_EVENTS: CommunityEvent[] = [
  { date: "2025-04", when: "Apr 2025", title: "Discord reaches 5,000 members", stat: "5,000+", text: "Researchers, students and makers from over 80 countries.", img: "/news-images/discord-community.jpg", href: "/news/discord-community-milestone" },
  { date: "2026-05", when: "May 2026", title: "Neuroscience hackathon, Ottawa", stat: "Hackathon", text: "Low-cost BCI and open-source software, planned for autumn in Ottawa, Canada. PiEEG also sponsors hackathons with hardware and engineers.", img: "/news-images/hackathon.jpg", href: "/community/hackathons" },
  { date: "2026-06", when: "Jun 2026", title: "First BCI World Cup proof of concept", stat: "7 min", text: "A brain-controlled penalty shootout, built in under seven minutes.", img: "/news-images/linkedin-announcement.jpg", href: "/news/bci-world-cup-announcement" },
  { date: "2026-06", when: "Jun 2026", title: "Official Thingiverse account", stat: "STL", text: "Headsets, electrode holders and enclosures, free to download and print.", img: "/news-images/thingiverse.jpg", href: "/news/thingiverse-account-launch" },
  { date: "2026-09", when: "Sep 2026", title: "PiEEG on Kaggle", stat: "Kaggle", text: "Open notebooks and datasets for EEG and EMG machine learning.", img: "/news-images/ml-eeg.jpg", href: "https://www.kaggle.com/pieegbiolabplatform/code" },
  { date: "2026-11", when: "Nov 2026", title: "Octopus 16 Maker Challenge", stat: "5 grants", text: "Five builders won an Octopus 16 BCI grant. Follow their projects and cheer them on.", img: "/community/octopus-challenge/octopus-overview.jpg", href: "/community" },
  { date: "2026-11", when: "Nov 2026", title: "Aura calibration-free EMG challenge", stat: "120+ teams", text: "PiEEG's first Kaggle competition: decode six hand gestures from wrist EMG across unseen users.", img: "/news-images/aura-kaggle-challenge.jpg", href: "/news/aura-calibration-free-emg-challenge-kaggle" },
  { date: "2026-12", when: "30 Nov 2026 – 11 Jan 2027", title: "Thingiverse × PiEEG headset challenge", stat: "$1,000", text: "Design a universal 3D-printable BCI headset. $1,000 cash prize pool.", img: "/news-images/thingiverse.jpg", href: "/community/thingiverse-contest", live: true },
];

export const ACADEMY_EVENTS: CommunityEvent[] = [
  { date: "2025-04", when: "Apr 2025", title: "Machine Learning for EEG course", stat: "Course", text: "Hands-on machine learning with real PiEEG recordings.", img: "/news-images/ml-eeg.jpg", href: "/news/ml-eeg-python-course" },
  { date: "2026-08", when: "Aug 2026", title: "1020 Academy launches", stat: "Academy", text: "Learn BCI development online with live brain data and an AI teacher, on one screen.", img: "/news-images/1020.jpg", href: "/news/1020-academy-launch" },
  { date: "2026-09", when: "Sep 2026", title: "Kaggle notebooks and datasets", stat: "Kaggle", text: "Open EEG and EMG notebooks to learn from and fork.", img: "/news-images/ml-eeg.jpg", href: "https://www.kaggle.com/pieegbiolabplatform/code" },
  { date: "2026-11", when: "Nov 2026", title: "Learning by competing", stat: "120+ teams", text: "The Aura EMG challenge on Kaggle drew more than 120 teams.", img: "/news-images/aura-kaggle-challenge.jpg", href: "/news/aura-calibration-free-emg-challenge-kaggle" },
  { date: "2026-11", when: "Nov 2026", title: "Hello Octopus 16 starter", stat: "60 s", text: "A 60-second hackathon starter with ready-to-paste prompts for AI coding tools.", img: "/news-images/hello-world-octopus-16.png", href: "/news/hello-world-octopus-16" },
];

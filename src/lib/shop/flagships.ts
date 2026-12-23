/** Copy of the IronBCI-32 and PiEEG-16 product pages. */
import type { ShopImage } from "./products";
import type { FlagshipSlug } from "./routes";

export type Study = {
  title: string;
  text: string;
  /** Names of the electrodes to light up, or the forearm drawing. */
  electrodes: string[] | "forearm";
  tools: string[];
};

export type FlagshipCopy = {
  headline: string;
  bullets: string[];
  alsoNeeded: string;
  gallery: { image: ShopImage; caption: string }[];
  studyIntro: string;
  study: Study[];
  chain: { image: ShopImage; title: string; text: string }[];
  papers: { tag: string; title: string; authors: string; where: string; kind: string; url: string }[];
  openData: { title: string; where: string; url: string };
  documents: { title: string; meta: string; url: string }[];
  documentsZip: { label: string; url: string };
  view3d: string;
  setupGuide: string;
  sourceCode: string | null;
  tools: string[];
  inTheBox: string[];
  specs: [string, string][];
  faqStart: [string, string][];
};

export const FLAGSHIPS: Record<FlagshipSlug, FlagshipCopy> = {
  "ironbci-32": {
    headline: "Brain, muscle, heart and eye signals, live on your laptop.",
    bullets: ["32 channels at once", "Plugs into your laptop by USB", "Free app in your browser, no code needed"],
    alsoNeeded: "Conductive gel, a laptop on its battery, a 5 V power bank and two micro-USB cables.",
    gallery: [
      { image: "board-ironbci-32.png", caption: "The board" },
      { image: "cap-32-wet.png", caption: "The cap" },
      { image: "case-ironbci-32.png", caption: "The case" },
      { image: "scene-student.jpg", caption: "In use" },
    ],
    studyIntro: "Full-scalp EEG at a fraction of the price of a $15,000+ clinical amplifier.",
    study: [
      {
        title: "Brain maps",
        text: "See where activity is, not only how much. Close your eyes and alpha gathers at the back of the head.",
        electrodes: [
          "Fp1",
          "Fp2",
          "AF3",
          "AF4",
          "F7",
          "F3",
          "Fz",
          "F4",
          "F8",
          "FC5",
          "FC1",
          "FC2",
          "FC6",
          "T7",
          "C3",
          "Cz",
          "C4",
          "T8",
          "CP5",
          "CP1",
          "CP2",
          "CP6",
          "P7",
          "P3",
          "Pz",
          "P4",
          "P8",
          "PO3",
          "PO4",
          "O1",
          "Oz",
          "O2",
        ],
        tools: ["Live topographic map", "2D and 3D views"],
      },
      {
        title: "P300 and ERPs",
        text: "A rare stimulus draws a positive wave about 300 ms later, strongest over Pz. Average a few and the target stands out.",
        electrodes: ["Fz", "FC1", "FC2", "Cz", "CP1", "CP2", "P3", "Pz", "P4", "PO3", "PO4", "O1", "Oz", "O2"],
        tools: ["P300 speller", "Event markers", "Epoch averaging"],
      },
      {
        title: "Artifact removal",
        text: "32 channels give ICA enough to isolate a blink and subtract it. With only a few channels, this barely works.",
        electrodes: ["Fp1", "Fp2", "AF3", "AF4", "F7", "F3", "Fz", "F4", "F8"],
        tools: ["MNE-Python ICA", "EEGLAB"],
      },
      {
        title: "Brain, eyes, muscle, heart",
        text: "Any input takes a body electrode. Four signals share one clock, so every event lines up sample by sample.",
        electrodes: ["Fz", "Cz", "Pz"],
        tools: ["EEG, EOG, EMG, ECG", "Sleep and fatigue", "Biofeedback"],
      },
      {
        title: "In the browser",
        text: "Open PiEEG Cloud in Chrome or Edge and pick the port. Waveforms, spectra and maps appear, with nothing to install.",
        electrodes: [
          "Fp1",
          "Fp2",
          "AF3",
          "AF4",
          "F7",
          "F3",
          "Fz",
          "F4",
          "F8",
          "FC5",
          "FC1",
          "FC2",
          "FC6",
          "T7",
          "C3",
          "Cz",
          "C4",
          "T8",
          "CP5",
          "CP1",
          "CP2",
          "CP6",
          "P7",
          "P3",
          "Pz",
          "P4",
          "P8",
          "PO3",
          "PO4",
          "O1",
          "Oz",
          "O2",
        ],
        tools: ["Web Serial", "JavaScript SDK"],
      },
      {
        title: "Your own pipeline",
        text: "Every channel is a row in the BrainFlow array, ready for NumPy or MNE. The same calls work in seven languages.",
        electrodes: [
          "Fp1",
          "Fp2",
          "AF3",
          "AF4",
          "F7",
          "F3",
          "Fz",
          "F4",
          "F8",
          "FC5",
          "FC1",
          "FC2",
          "FC6",
          "T7",
          "C3",
          "Cz",
          "C4",
          "T8",
          "CP5",
          "CP1",
          "CP2",
          "CP6",
          "P7",
          "P3",
          "Pz",
          "P4",
          "P8",
          "PO3",
          "PO4",
          "O1",
          "Oz",
          "O2",
        ],
        tools: ["Python, C++, Java, C#", "Julia, R, MATLAB"],
      },
    ],
    chain: [
      { image: "cap-32-wet.png", title: "The cap picks up the brain", text: "32 electrodes and two ear clips." },
      { image: "board-ironbci-32.png", title: "The board turns it into data", text: "Every channel read at the same moment." },
      { image: "screen-pieeg-server.jpg", title: "Your browser shows it", text: "Watch, filter and record in the free app." },
    ],
    papers: [
      {
        tag: "Includes IronBCI-32",
        title: "PiEEG Server: An Open-Source Real-Time EEG Streaming Platform for AI-Driven Brain-Computer Interfaces",
        authors: "El Abbassi and Rakhmatulin",
        where: "Preprints.org, 2026",
        kind: "Preprint",
        url: "https://doi.org/10.20944/preprints202607.0079.v1",
      },
      {
        tag: "The research behind it",
        title: "Low-cost brain computer interface for everyday use",
        authors: "Rakhmatulin et al.",
        where: "Experimental Brain Research, 2021",
        kind: "Journal",
        url: "https://doi.org/10.1007/s00221-021-06231-4",
      },
      {
        tag: "Independent authors, discussing PiEEG",
        title: "When two become one: singular duos and the neuroethical frontiers of brain-to-brain interfaces",
        authors: "Zohny and Savulescu",
        where: "Cambridge Quarterly of Healthcare Ethics, 2024",
        kind: "Journal",
        url: "https://www.cambridge.org/core/journals/cambridge-quarterly-of-healthcare-ethics/article/when-two-become-one-singular-duos-and-the-neuroethical-frontiers-of-braintobrain-interfaces/4416F124088FF38A262A5BD62F55750A",
      },
    ],
    openData: { title: "Open EEG recordings", where: "Kaggle", url: "https://www.kaggle.com/pieegbiolabplatform/code" },
    documents: [
      {
        title: "Product datasheet",
        meta: "PDF, 457 kB, 4 pages, IRB32-DS-001",
        url: "/docs/ironbci-32/IRB32-DS-001_IronBCI-32_Product_Datasheet.pdf",
      },
      {
        title: "Mechanical and dimensional drawing",
        meta: "PDF, 345 kB, 3 pages, IRB32-MD-002",
        url: "/docs/ironbci-32/IRB32-MD-002_IronBCI-32_Mechanical_Dimensional_Drawing.pdf",
      },
      {
        title: "PCB technical information",
        meta: "PDF, 2.7 MB, 5 pages, IRB32-PCB-003",
        url: "/docs/ironbci-32/IRB32-PCB-003_IronBCI-32_PCB_Technical_Information.pdf",
      },
      {
        title: "Connector pinout and electrode guide",
        meta: "PDF, 827 kB, 4 pages, IRB32-PIN-004",
        url: "/docs/ironbci-32/IRB32-PIN-004_IronBCI-32_Connector_Pinout_Electrode_Guide.pdf",
      },
      {
        title: "Quick start and safety guide",
        meta: "PDF, 436 kB, 4 pages, IRB32-QSG-005",
        url: "/docs/ironbci-32/IRB32-QSG-005_IronBCI-32_Quick_Start_Safety_Guide.pdf",
      },
      {
        title: "Data interface and software guide",
        meta: "PDF, 2.0 MB, 5 pages, IRB32-SW-006",
        url: "/docs/ironbci-32/IRB32-SW-006_IronBCI-32_Data_Interface_Software_Guide.pdf",
      },
    ],
    documentsZip: { label: "All 6 documents (ZIP, 5.5 MB)", url: "/docs/ironbci-32/IronBCI-32_Documentation_Set.zip" },
    view3d: "/products/ironbci-32/3d/ironbci32-3d-board.html",
    setupGuide: "/hardware/ironbci-32",
    sourceCode: null,
    tools: ["Python", "BrainFlow", "MNE", "MATLAB", "R", "Julia", "C++", "OpenViBE"],
    inTheBox: ["IronBCI-32 board", "Header kit and reference splitter", "Setup guide and open firmware, online"],
    specs: [
      ["Channels", "32, plus reference and bias"],
      ["Resolution", "24-bit, on every channel"],
      ["Speed", "512 samples a second, per channel"],
      ["Converters", "4 × Analog Devices AD7771"],
      ["Processor", "STM32H7, Arm Cortex-M7"],
      ["Connects to", "Laptop, over USB"],
      ["Electrode pins", "2.54 mm headers"],
      ["Power", "5 V battery only"],
      ["Signals", "Brain (EEG), muscle (EMG), heart (ECG), eyes (EOG)"],
      ["Software", "BrainFlow, Python, C++, MNE-Python"],
      ["SKU", "PIA24025P"],
    ],
    faqStart: [
      ["Do I need a Raspberry Pi?", "No. It plugs straight into a laptop."],
      [
        "Can I record muscles or the heart too?",
        "Yes. Plug body electrodes into any channel. Muscle, heart and eye signals are recorded together with the brain.",
      ],
      ["Can I use the cap I already have?", "Yes, if its connectors have a 2.54 mm pitch."],
    ],
  },
  "pieeg-16": {
    headline: "Turn the Raspberry Pi on your desk into a 16-channel body signal recorder.",
    bullets: ["16 channels at once", "Sits on top of a Raspberry Pi 4 or 5", "Free app in your browser, open Python code"],
    alsoNeeded: "Conductive gel, a Raspberry Pi 4 or 5 with its SD card and a 5 V power bank (3 A).",
    gallery: [
      { image: "board-pieeg-16.png", caption: "The board" },
      { image: "cap-16.png", caption: "The cap" },
      { image: "case-raspberry-pi-5.png", caption: "The case" },
      { image: "screen-pieeg-server.jpg", caption: "On screen" },
    ],
    studyIntro: "Frontal to occipital, both hemispheres at once, recorded on a Raspberry Pi.",
    study: [
      {
        title: "Brain maps",
        text: "See where activity is, not only how much. Close your eyes and alpha lights up the back of the head.",
        electrodes: ["Fp1", "Fp2", "F7", "F3", "F4", "F8", "T7", "C3", "C4", "T8", "P7", "P3", "P4", "P8", "O1", "O2"],
        tools: ["Live topographic map", "2D and 3D views"],
      },
      {
        title: "Motor imagery",
        text: "Imagine moving one hand and the mu rhythm fades on the opposite side. Compare C3 with C4 to steer a cursor.",
        electrodes: ["C3", "C4", "T7", "T8"],
        tools: ["OpenViBE", "BCI2000", "Python"],
      },
      {
        title: "Brain, eyes and muscle",
        text: "Ten channels for EEG, two for eye movement, four for muscle. Each arrives in your tools as its own stream.",
        electrodes: ["Fp1", "Fp2", "F7", "F3", "F4", "F8", "C3", "C4", "O1", "O2"],
        tools: ["LSL channel groups"],
      },
      {
        title: "Gesture recognition",
        text: "Sixteen electrodes around the forearm. Each gesture leaves its own pattern, and a simple classifier reads it.",
        electrodes: "forearm",
        tools: ["WebSocket stream", "Feature-export notebook"],
      },
      {
        title: "VR avatars",
        text: "Group channels by brain region. Frontal focus drives one expression, occipital alpha another.",
        electrodes: ["Fp1", "Fp2", "F7", "F3", "F4", "F8", "T7", "C3", "C4", "T8", "P7", "P3", "P4", "P8", "O1", "O2"],
        tools: ["VRChat over OSC", "Unity plugin"],
      },
      {
        title: "Research and teaching",
        text: "Stream to Lab Streaming Layer, or record CSV with event markers and analyse it in the notebooks.",
        electrodes: ["Fp1", "Fp2", "F7", "F3", "F4", "F8", "T7", "C3", "C4", "T8", "P7", "P3", "P4", "P8", "O1", "O2"],
        tools: ["OpenViBE, MNE, BCI2000", "LabRecorder", "Jupyter"],
      },
    ],
    chain: [
      { image: "cap-16.png", title: "The cap picks up the brain", text: "16 electrodes and two ear clips." },
      { image: "board-pieeg-16.png", title: "The board turns it into data", text: "Right on the Raspberry Pi, no PC in between." },
      { image: "screen-pieeg-server.jpg", title: "Your browser shows it", text: "Watch, filter and record in the free app." },
    ],
    papers: [
      {
        tag: "The paper on this board",
        title: "PiEEG-16 to Measure 16 EEG Channels with Raspberry Pi for Brain-Computer Interfaces and EEG devices",
        authors: "Rakhmatulin",
        where: "arXiv, 2024",
        kind: "Preprint",
        url: "https://arxiv.org/abs/2409.07491",
      },
      {
        tag: "Independent project, built with PiEEG-16",
        title: "Desarrollo de una plataforma informática para señales cerebrales causadas por la pandemia COVID-19, utilizando como caso de estudio al robot NAO",
        authors: "Barajas Rozo",
        where: "Universidad Cooperativa de Colombia, 2025",
        kind: "Thesis",
        url: "https://repository.ucc.edu.co/server/api/core/bitstreams/c2fac93b-828e-4be6-a5df-a8cbe68379c4/content",
      },
      {
        tag: "The first PiEEG board",
        title: "Raspberry PI Shield-for measure EEG (PIEEG)",
        authors: "Rakhmatulin, Zhanikeev et al.",
        where: "IEEE conference paper, 2021",
        kind: "Cited 12 times",
        url: "https://ieeexplore.ieee.org/abstract/document/9707969/",
      },
    ],
    openData: { title: "PiEEG-16 sample recordings", where: "GitHub", url: "https://github.com/pieeg-club/PiEEG-16" },
    documents: [
      {
        title: "Product datasheet",
        meta: "PDF, 280 kB, 3 pages, PE16-DS-001",
        url: "/docs/pieeg-16/PE16-DS-001_PiEEG-16_Product_Datasheet.pdf",
      },
      {
        title: "Mechanical and dimensional drawing",
        meta: "PDF, 242 kB, 2 pages, PE16-MD-002",
        url: "/docs/pieeg-16/PE16-MD-002_PiEEG-16_Mechanical_Dimensional_Drawing.pdf",
      },
      {
        title: "PCB manufacturing specification",
        meta: "PDF, 185 kB, 2 pages, PE16-PCB-003",
        url: "/docs/pieeg-16/PE16-PCB-003_PiEEG-16_PCB_Manufacturing_Specification.pdf",
      },
      {
        title: "Connector pinout and electrode guide",
        meta: "PDF, 329 kB, 3 pages, PE16-PIN-004",
        url: "/docs/pieeg-16/PE16-PIN-004_PiEEG-16_Connector_Pinout_Electrode_Guide.pdf",
      },
      {
        title: "Quick start and safety guide",
        meta: "PDF, 195 kB, 3 pages, PE16-QSG-005",
        url: "/docs/pieeg-16/PE16-QSG-005_PiEEG-16_Quick_Start_Safety_Guide.pdf",
      },
      {
        title: "Data interface and software guide",
        meta: "PDF, 1.7 MB, 3 pages, PE16-SW-006",
        url: "/docs/pieeg-16/PE16-SW-006_PiEEG-16_Data_Interface_Software_Guide.pdf",
      },
      {
        title: "3D-printed enclosure guide",
        meta: "PDF, 911 kB, 2 pages, PE16-ENC-007",
        url: "/docs/pieeg-16/PE16-ENC-007_PiEEG-16_3D_Printed_Enclosure_Guide.pdf",
      },
    ],
    documentsZip: { label: "All 7 documents (ZIP, 3.1 MB)", url: "/docs/pieeg-16/PiEEG-16_Documentation_Set.zip" },
    view3d: "/products/pieeg-16/3d/pieeg16-3d-board.html",
    setupGuide: "/hardware/pieeg-16",
    sourceCode: "https://github.com/pieeg-club/PiEEG-16",
    tools: ["Python", "BrainFlow", "MNE", "Lab Streaming Layer", "WebSocket", "CSV"],
    inTheBox: ["PiEEG-16 board, assembled and tested", "Header and mounting kit", "Setup guide and Python code, online"],
    specs: [
      ["Channels", "16, plus reference and bias"],
      ["Resolution", "24-bit, on every channel"],
      ["Speed", "250 to 16,000 samples a second"],
      ["Converters", "2 × Texas Instruments ADS1299"],
      ["Gain", "1, 2, 4, 6, 8, 12 or 24"],
      ["Fits", "Raspberry Pi 4 and 5"],
      ["Electrode pins", "2.54 mm headers"],
      ["Power", "5 V battery only"],
      ["Signals", "Brain (EEG), muscle (EMG), heart (ECG), eyes (EOG)"],
      ["Software", "Python SDK, PiEEG Server, BrainFlow and MNE ready"],
      ["SKU", "CQA240229G16"],
    ],
    faqStart: [
      ["Is the Raspberry Pi included?", "No. Use the Pi 4 or Pi 5 you already have."],
      [
        "Can I record muscles or the heart too?",
        "Yes. Plug body electrodes into any channel. Muscle, heart and eye signals are recorded together with the brain.",
      ],
      ["Can I use the cap I already have?", "Yes, if its connectors have a 2.54 mm pitch."],
    ],
  },
};

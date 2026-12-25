/**
 * "Software" section of the store pages (/store/[slug]), keyed by product slug.
 * Same three options, in the same order, as the README of each board on GitHub:
 * 1. PiEEG-server, 2. desktop app, 3. Python SDK.
 *
 * New Windows version: change the url and version of the app below.
 * Pictures: public/products/software/<board>-start.webp and <board>-live-data.webp.
 */

/** Area of the start screen to click, in pixels of the picture at 960 × 600. */
export type Spot = { x: number; y: number; w: number; h: number };

export type SoftwareStep = { title: string; text: string; code?: string; spot?: Spot };

type Common = {
  name: string;
  bestFor: string;
  about: string;
  steps: SoftwareStep[];
  link: { label: string; url: string };
};
/** Steps show the start screen; after the last one the live data opens. */
export type AppOption = Common & {
  /** Direct file download, shown as the main button. */
  download?: { label: string; note: string; url: string };
};
export type ServerOption = Common & { address: string };

export type StoreSoftware = {
  start: { src: string; alt: string };
  live: { src: string; alt: string };
  server: ServerOption;
  app: AppOption;
  sdk: Common;
  note: string;
};

const GH = "https://github.com/pieeg-club";
const DIR = "/products/software";

const pictures = (board: string, channels: number) => {
  const file = board.toLowerCase().replace(" ", "-");
  return {
    start: { src: `${DIR}/${file}-start.webp`, alt: `Start screen of the PiEEG app with ${board} selected` },
    live: { src: `${DIR}/${file}-live-data.webp`, alt: `PiEEG software with ${channels} live ${board} channels` },
  };
};

const ONE_PROGRAM = "Only one program can use the board at a time.";
const SEE_DATA = (channels: number, extra = "") => ({
  title: "See your data",
  text: `All ${channels} channels live. Press Record to save a CSV file.${extra}`,
});

/** PiEEG-8, 16 and 24: shields on a Raspberry Pi. */
function raspberryPi(o: {
  board: string;
  channels: number;
  repo: string;
  /** Top of the board's row on the start screen. */
  row: number;
  serverSteps: SoftwareStep[];
  serverAbout: string;
  sdkAbout: string;
  sdkSteps: SoftwareStep[];
}): StoreSoftware {
  const page = `${GH}/${o.repo}`;
  return {
    ...pictures(o.board, o.channels),
    server: {
      name: "PiEEG-server",
      bestFor: "Watch in a browser on any device",
      about: o.serverAbout,
      address: "http://raspberrypi.local:1617",
      steps: o.serverSteps,
      link: { label: "Full PiEEG-server guide", url: `${page}#1-pieeg-server` },
    },
    app: {
      name: "Linux software",
      bestFor: "See and record EEG in a window",
      about: "Runs on the Raspberry Pi. No coding. Needs 64-bit Raspberry Pi OS with desktop.",
      steps: [
        { title: "Open PiEEG", text: "From the Raspberry Pi menu." },
        { title: `Choose ${o.board}`, text: `${o.channels} channels.`, spot: { x: 58, y: o.row, w: 407, h: 59 } },
        { title: "Press Start", text: "Live data opens in the same window.", spot: { x: 507, y: 519, w: 89, h: 42 } },
        SEE_DATA(o.channels),
      ],
      link: { label: "Get the Linux software", url: `${page}#${o.repo === "PiEEG-24" ? "install" : "2-linux-app"}` },
    },
    sdk: {
      name: "Python SDK",
      bestFor: "Write your own Python code",
      about: o.sdkAbout,
      steps: o.sdkSteps,
      link: { label: "Open the Python SDK", url: `${page}#3-python-sdk` },
    },
    note: ONE_PROGRAM,
  };
}

const PI_SERVER_ABOUT = "Runs on the Raspberry Pi. Live dashboard, recording, WebSocket and LSL for other programs.";
const INSTALL_SH = "curl -sSL https://raw.githubusercontent.com/pieeg-club/PiEEG-server/main/install.sh | bash";
const PI_OPEN: SoftwareStep[] = [
  { title: "Open the address", text: "On a phone, tablet or computer in the same network.", code: "http://raspberrypi.local:1617" },
  { title: "Click Connect", text: "The live channels start to move." },
];
const PI_VENV = "python3 -m venv --system-site-packages ~/pieeg-env\nsource ~/pieeg-env/bin/activate";

export const STORE_SOFTWARE: Record<string, StoreSoftware> = {
  pieeg: raspberryPi({
    board: "PiEEG-8",
    channels: 8,
    repo: "PiEEG_8",
    row: 151,
    serverAbout: PI_SERVER_ABOUT,
    serverSteps: [
      {
        title: "Install",
        text: "Paste this in a terminal on the Raspberry Pi. It restarts at the end.",
        code: `${INSTALL_SH} && \\\nsudo sed -i '/^ExecStart=/ s/$/ --device pieeg8/' /etc/systemd/system/pieeg-server.service && \\\nsudo reboot`,
      },
      ...PI_OPEN,
    ],
    sdkAbout: "Live graph, recording scripts and raw data. PiEEG-8 also works with BrainFlow.",
    sdkSteps: [
      {
        title: "Install",
        text: "In a terminal on the Raspberry Pi 5.",
        code: `git clone https://github.com/pieeg-club/PiEEG.git\ncd PiEEG\n${PI_VENV}\npip install spidev matplotlib scipy pandas openpyxl\nsudo apt install -y python3-libgpiod`,
      },
      { title: "Run the live graph", text: "On a Raspberry Pi 4, use 1.8_ch_Pi4.py. It needs RPi.GPIO.", code: "cd 1.GUI\npython 1.8_ch_Pi5.py" },
    ],
  }),
  "pieeg-16": raspberryPi({
    board: "PiEEG-16",
    channels: 16,
    repo: "PiEEG-16",
    row: 210,
    serverAbout: PI_SERVER_ABOUT,
    serverSteps: [
      {
        title: "Install",
        text: "Paste this in a terminal on the Raspberry Pi. It restarts at the end.",
        code: `${INSTALL_SH} && sudo reboot`,
      },
      ...PI_OPEN,
    ],
    sdkAbout: "Live graph, recording scripts and raw data from both ADS1299 chips.",
    sdkSteps: [
      {
        title: "Install",
        text: "In a terminal on the Raspberry Pi.",
        code: `git clone https://github.com/pieeg-club/PiEEG-16.git\ncd PiEEG-16\n${PI_VENV}\npip install spidev matplotlib scipy pandas openpyxl gpiod==1.5.4`,
      },
      { title: "Run the live graph", text: "Shows all 16 channels.", code: "cd GUI\npython pieeg16_drdy_only.py" },
    ],
  }),
  "pieeg-24": raspberryPi({
    board: "PiEEG-24",
    channels: 24,
    repo: "PiEEG-24",
    row: 268,
    serverAbout: "Comes in one package with the Linux software. Live dashboard, and a WebSocket stream for other programs.",
    serverSteps: [
      { title: "Open PiEEG on the Raspberry Pi", text: "Choose PiEEG-24." },
      { title: "Tick Share on my network", text: "Then press Start. Use it only on a network you trust." },
      { title: "Open the address", text: "On a phone, tablet or computer in the same network.", code: "http://raspberrypi.local:1617" },
    ],
    sdkAbout: "Self-test, live plot, recording scripts and a driver for your own code.",
    sdkSteps: [
      {
        title: "Install",
        text: "In a terminal on the Raspberry Pi, with SPI turned on.",
        code: "sudo apt install -y git python3-spidev python3-numpy python3-scipy python3-matplotlib python3-openpyxl\ngit clone https://github.com/pieeg-club/PiEEG-24.git\ncd PiEEG-24/SDK",
      },
      { title: "Test the board, then see live data", text: "The self-test needs no electrodes.", code: "python3 selftest.py\npython3 plot_live.py" },
      {
        title: "Use the driver in your code",
        text: "One second of data from all 24 channels.",
        code: "from pieeg24 import PiEEG24\n\nwith PiEEG24(sample_rate=250) as dev:\n    data = dev.read(250)   # numpy array (250, 24), microvolts",
      },
    ],
  }),
  "ironbci-32": {
    ...pictures("IronBCI-32", 32),
    server: {
      name: "PiEEG-server",
      bestFor: "Watch in a browser",
      about: "Runs on Windows, Linux and macOS. Live dashboard, recording, WebSocket and LSL for other programs.",
      address: "http://localhost:1617",
      steps: [
        { title: "Install", text: "Needs Python 3.10 or newer.", code: 'pip install "pieeg-server[ironbci32]"' },
        {
          title: "Start",
          text: "Your port can have another number. On Linux and macOS it looks like /dev/ttyACM0.",
          code: "pieeg-server --device ironbci32 --serial-port COM3",
        },
        { title: "Open the address and click Connect", text: "Press F to see all 32 channels at once.", code: "http://localhost:1617" },
      ],
      link: { label: "Full PiEEG-server guide", url: `${GH}/ironbci-32#1-pieeg-server` },
    },
    app: {
      name: "Windows software",
      bestFor: "See and record EEG in a window",
      about: "No browser, no Python, no coding. Run the laptop on its battery.",
      steps: [
        { title: "Plug in the board and open PiEEG", text: "Battery to Power, laptop to Data Stream." },
        { title: "Choose IronBCI-32", text: "32 channels, USB cable.", spot: { x: 37, y: 223, w: 427, h: 72 } },
        { title: "Pick the USB port", text: "For example COM3.", spot: { x: 508, y: 261, w: 403, h: 41 } },
        { title: "Press Connect", text: "Live data opens in the same window.", spot: { x: 508, y: 460, w: 117, h: 44 } },
        SEE_DATA(32, " Press F to see all 32 at once."),
      ],
      download: {
        label: "Download for Windows",
        note: "Version 0.52.1 · 202 MB · 64-bit Windows 10 or 11",
        url: `${GH}/ironbci-32/releases/download/v0.52.1/PiEEG-Setup-0.52.1.exe`,
      },
      link: { label: "How to install", url: `${GH}/ironbci-32#2-windows-app` },
    },
    sdk: {
      name: "Python SDK",
      bestFor: "Write your own Python code",
      about: "BrainFlow support, live plots, recording scripts and raw data.",
      steps: [
        { title: "Install", text: "Works on Windows, Linux and macOS.", code: "pip install brainflow" },
        {
          title: "Read data in your code",
          text: "Ten seconds of data from all 32 channels.",
          code: 'import time\nfrom brainflow.board_shim import BoardShim, BrainFlowInputParams, BoardIds\n\nparams = BrainFlowInputParams()\nparams.serial_port = "COM3"\n\nboard = BoardShim(BoardIds.IRONBCI_32_BOARD, params)\nboard.prepare_session()\nboard.start_stream()\ntime.sleep(10)\ndata = board.get_board_data()\nboard.stop_stream()\nboard.release_session()',
        },
      ],
      link: { label: "Open the Python SDK", url: `${GH}/ironbci-32#3-python-sdk` },
    },
    note: ONE_PROGRAM,
  },
  "octopus-16": {
    ...pictures("Octopus 16", 16),
    server: {
      name: "PiEEG-server",
      bestFor: "Watch in a browser",
      about: "Comes inside the Windows software. Live dashboard, and a WebSocket stream for other programs.",
      address: "http://localhost:1617/?device=octopus16",
      steps: [
        { title: "Connect in the Windows software", text: "Then keep it open." },
        { title: "Open the address", text: "In a browser on the same computer.", code: "http://localhost:1617/?device=octopus16" },
        { title: "Click Connect", text: "The live channels start to move." },
      ],
      link: { label: "Full PiEEG-server guide", url: `${GH}/Octopus_16#1-pieeg-server` },
    },
    app: {
      name: "Windows software",
      bestFor: "See and record EEG in a window",
      about: "No browser, no Python, no coding. Connects over Bluetooth.",
      steps: [
        { title: "Switch on the board and open PiEEG", text: "Octopus 16 on a power bank, Bluetooth on." },
        { title: "Choose Octopus 16", text: "16 channels, Bluetooth.", spot: { x: 37, y: 211, w: 427, h: 66 } },
        { title: "Search for boards and pick yours", text: "For example Octopus-16-4BAD.", spot: { x: 508, y: 316, w: 403, h: 41 } },
        { title: "Press Connect", text: "Live data opens in the same window.", spot: { x: 508, y: 465, w: 117, h: 45 } },
        SEE_DATA(16),
      ],
      download: {
        label: "Download for Windows",
        note: "Version 0.52.3 · 201 MB · 64-bit Windows 10 or 11",
        url: `${GH}/Octopus_16/releases/download/v0.52.3/PiEEG-Setup-0.52.3.exe`,
      },
      link: { label: "How to install", url: `${GH}/Octopus_16#2-windows-app` },
    },
    sdk: {
      name: "Python SDK",
      bestFor: "Write your own Python code",
      about: "Live view with heatmap and FFT, and recording to CSV or Excel.",
      steps: [
        {
          title: "Install",
          text: "On a computer with Bluetooth.",
          code: "git clone https://github.com/pieeg-club/Octopus_16.git\ncd Octopus_16\npip install bleak matplotlib numpy scipy openpyxl pandas",
        },
        { title: "See live data", text: "Add --save data.csv to record.", code: "python GUI/SDK_Data_Visual.py" },
        { title: "No board yet?", text: "Try it with a made-up signal.", code: "python GUI/SDK_Data_Visual.py --demo" },
      ],
      link: { label: "Open the Python SDK", url: `${GH}/Octopus_16#3-python-sdk` },
    },
    note: `${ONE_PROGRAM} Never wear the board while it is plugged into a computer or a wall charger.`,
  },
};

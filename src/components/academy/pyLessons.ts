/* Runnable Python for each Chapter 0 lesson. Each script is complete on its own:
   it reads dataset.csv (the recording you are using in the course) and follows
   the same steps as the course notebook. */
import { posOf, type Dataset } from "./data";
import type { FilterSettings } from "./dsp";

export type PyEnv = { ds: Dataset; filter: FilterSettings; ch: number; t0?: number };

/** dataset.csv = the raw columns of the current recording (ADC counts for the sample). */
export function datasetCsv(ds: Dataset): string {
  const n = ds.raw[0].length, rows: string[] = [ds.names.map((s) => s.replace(/[,"]/g, "_")).join(",")];
  for (let i = 0; i < n; i++) { let r = ""; for (let c = 0; c < ds.raw.length; c++) r += (c ? "," : "") + +ds.raw[c][i].toFixed(3); rows.push(r); }
  return rows.join("\n");
}

const head = ({ ds }: PyEnv) => `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

FS = ${ds.fs}                                # samples per second
CH = ${JSON.stringify(ds.names)}
data = pd.read_csv("dataset.csv")       # the notebook uses pd.read_excel("dataset.xlsx")
${ds.units === "adc24"
    ? `uv = data * 4.5 / 16777215 * 1e6      # 24-bit ADC counts -> microvolts`
    : `uv = data                             # this file is already in microvolts`}
`;

const filt = ({ filter: f }: PyEnv) => `
from scipy import signal

def bandpass(x, fs=FS):
    """The course filter: ${f.hp ? `high-pass ${f.hp} Hz (order ${f.hpOrder}, zero-phase)` : "no high-pass"}${f.notch ? `, ${f.notch} Hz notch` : ""}, low-pass ${f.lp} Hz (order ${f.lpOrder}${f.zeroPhaseLp ? ", zero-phase" : ""})."""
    x = x - np.mean(x)${f.hp ? `
    b, a = signal.butter(${f.hpOrder}, ${f.hp}, btype="high", fs=fs)
    x = signal.filtfilt(b, a, x)` : ""}${f.notch ? `
    b, a = signal.iirnotch(${f.notch}, 30, fs=fs)
    x = signal.filtfilt(b, a, x)` : ""}
    b, a = signal.butter(${f.lpOrder}, ${f.lp}, btype="low", fs=fs)
    return signal.${f.zeroPhaseLp ? "filtfilt" : "lfilter"}(b, a, x)

filtered = np.array([bandpass(uv.iloc[:, c].values) for c in range(uv.shape[1])])  # channels x samples
t = np.arange(filtered.shape[1]) / FS
`;

export const PY_LESSON: Record<string, (e: PyEnv) => string> = {
  table: (e) => `${head(e)}
print(data.head(10))                     # first 10 rows: one row = one sample
print()
print("samples x channels:", data.shape)
print("sampling rate:", FS, "Hz")
print("duration:", round(len(data) / FS, 2), "seconds")
`,

  units: (e) => `${head(e)}
offset = uv.mean()                       # the average of each channel
print("Average value of each channel (µV):")
print(offset.round(1).to_string())

plt.figure(figsize=(9, 3.6))
plt.bar(CH, offset, color="#7c3aed")
plt.ylabel("µV")
plt.title("DC offset of each channel: it comes from the electrodes, not the brain")
plt.show()
`,

  plot: (e) => `${head(e)}
channel = ${e.ch}                              # try another channel: 0 ... ${e.ds.names.length - 1}
x = uv.iloc[:, channel].values
t = np.arange(len(x)) / FS

fig, ax = plt.subplots(2, 1, figsize=(10, 5.5), sharex=True)
ax[0].plot(t, x, lw=0.7)
ax[0].set_title(f"{CH[channel]}: raw signal")
ax[0].set_ylabel("µV")
ax[1].plot(t, x - x.mean(), lw=0.7, color="tab:orange")
ax[1].set_title("Same signal with the DC offset removed")
ax[1].set_ylabel("µV")
ax[1].set_xlabel("time (s)")
plt.tight_layout()
plt.show()

i = np.argmax(np.abs(x - x.mean()))
print(f"Biggest deflection on {CH[channel]}: {x[i] - x.mean():.0f} µV at {t[i]:.2f} s")
`,

  filter: (e) => `${head(e)}${filt(e)}
from scipy.signal import welch

channel = ${e.ch}
start = ${(e.t0 ?? 0).toFixed(1)}                              # seconds, the 4-second window to show
raw = uv.iloc[:, channel].values - uv.iloc[:, channel].mean()

fig, ax = plt.subplots(2, 1, figsize=(10, 6.5))
ax[0].plot(t, raw, color="0.7", lw=0.7, label="raw")
ax[0].plot(t, filtered[channel], lw=1, label="filtered")
ax[0].set_xlim(start, start + 4)
ax[0].set_title(f"{CH[channel]} before and after the filter")
ax[0].set_xlabel("time (s)")
ax[0].set_ylabel("µV")
ax[0].legend()

f, p_raw = welch(raw, FS, nperseg=1024)
f, p_flt = welch(filtered[channel], FS, nperseg=1024)
ax[1].semilogy(f, p_raw, color="0.6", label="raw")
ax[1].semilogy(f, p_flt, label="filtered")
ax[1].set_xlim(0, min(FS / 2, 70))
ax[1].set_xlabel("frequency (Hz)")
ax[1].set_ylabel("power")
ax[1].legend()
plt.tight_layout()
plt.show()

high = f > 40
print(f"Strongest peak above 40 Hz in the raw signal: {f[high][np.argmax(p_raw[high])]:.1f} Hz (power line?)")
`,

  stack: (e) => `${head(e)}${filt(e)}
gap = 4 * np.median(np.std(filtered, axis=1))       # vertical space between channels
plt.figure(figsize=(10, 0.7 * len(CH) + 1.5))
for c in range(len(CH)):
    plt.plot(t, filtered[c] - c * gap, lw=0.6)
plt.yticks([-c * gap for c in range(len(CH))], CH)
plt.xlim(0, min(10, t[-1]))
plt.xlabel("time (s)")
plt.title("All channels after filtering")
plt.show()

noise = np.median(np.abs(filtered), axis=1)
order = np.argsort(noise)[::-1]
print("Noisiest channels:", [CH[i] for i in order[:2]])
`,

  heat: (e) => `${head(e)}${filt(e)}
limit = np.percentile(np.abs(filtered), 99)        # clip the colours at the 99th percentile

plt.figure(figsize=(10, 4.5))
plt.imshow(filtered, aspect="auto", cmap="viridis", vmin=-limit, vmax=limit,
           extent=[0, t[-1], len(CH) - 0.5, -0.5])
plt.yticks(range(len(CH)), CH)
plt.colorbar(label="µV")
plt.xlabel("time (s)")
plt.title("EEG heatmap")
plt.show()

c, s = np.unravel_index(np.argmax(np.abs(filtered[:, FS:-FS])), filtered[:, FS:-FS].shape)
print(f"Strongest event: {CH[c]} at {(s + FS) / FS:.1f} s")
`,

  land: (e) => `${head(e)}${filt(e)}
start, seconds = ${(e.t0 ?? 0).toFixed(1)}, 6
s0, s1 = int(start * FS), int((start + seconds) * FS)
step = 2                                           # plot every 2nd sample to keep it fast

fig = plt.figure(figsize=(9, 6))
ax = fig.add_subplot(111, projection="3d")
for c in range(len(CH)):
    z = filtered[c, s0:s1:step]
    ax.scatter(t[s0:s1:step], np.full(z.size, c), z, c=z, cmap="viridis", s=3)
ax.set_yticks(range(len(CH)))
ax.set_yticklabels(CH)
ax.set_xlabel("time (s)")
ax.set_zlabel("µV")
ax.view_init(elev=30, azim=-60)                    # change these angles to rotate
plt.title("3D landscape")
plt.show()
`,

  corr: (e) => `${head(e)}${filt(e)}
r = np.corrcoef(filtered)                          # correlation of every pair of channels

plt.figure(figsize=(6.5, 5.5))
plt.imshow(r, cmap="RdBu_r", vmin=-1, vmax=1)
plt.xticks(range(len(CH)), CH, rotation=45)
plt.yticks(range(len(CH)), CH)
for i in range(len(CH)):
    for j in range(len(CH)):
        plt.text(j, i, f"{r[i, j]:.2f}", ha="center", va="center", fontsize=7)
plt.colorbar(label="r")
plt.title("Correlation matrix")
plt.show()

off = r - 2 * np.eye(len(CH))
i, j = np.unravel_index(np.argmax(off), off.shape)
print(f"Most similar pair: {CH[i]} and {CH[j]}, r = {r[i, j]:.2f}")
`,

  topo: (e) => {
    const pos = e.ds.names.map((n) => [n, posOf(n)] as const).filter(([, p]) => p);
    const dict = pos.map(([n, p]) => `    "${n}": (${p![0]}, ${p![1]}),`).join("\n");
    return `${head(e)}${filt(e)}
from scipy.interpolate import griddata

# Electrode positions, top view (x: left -> right, y: back -> nose).
POS = {
${dict}
}
names = [n for n in CH if n in POS]
idx = [CH.index(n) for n in names]               # names must match the column order!
xy = np.array([POS[n] for n in names])
gx, gy = np.mgrid[-1:1:150j, -1:1:150j]
limit = np.percentile(np.abs(filtered), 98)
moments = [s for s in (0, 7, 14, 21) if s < t[-1]]

fig, axes = plt.subplots(1, len(moments), figsize=(3.2 * len(moments), 3.4))
for ax, sec in zip(np.atleast_1d(axes), moments):
    values = filtered[idx, int(sec * FS)]
    grid = griddata(xy, values, (gx, gy), method="cubic")
    near = griddata(xy, values, (gx, gy), method="nearest")
    grid = np.where(np.isnan(grid), near, grid)
    grid[gx ** 2 + gy ** 2 > 1] = np.nan          # keep only the head
    ax.imshow(grid.T, origin="lower", extent=(-1, 1, -1, 1), cmap="RdBu_r", vmin=-limit, vmax=limit)
    ax.add_patch(plt.Circle((0, 0), 1, fill=False, lw=1.5))
    ax.plot([-0.1, 0, 0.1], [0.99, 1.12, 0.99], "k", lw=1.5)   # nose
    ax.scatter(xy[:, 0], xy[:, 1], c="k", s=8)
    for n, (x, y) in zip(names, xy):
        ax.text(x, y + 0.07, n, ha="center", fontsize=7)
    ax.set_title(f"{sec} s")
    ax.set_xlim(-1.2, 1.2)
    ax.set_ylim(-1.2, 1.25)
    ax.axis("off")
plt.suptitle("Topomaps (the notebook draws these with MNE's plot_topomap)")
plt.show()
`;
  },
};

/** Small exercises under each script: change one thing, run, look. */
export const PY_TRY: Record<string, string[]> = {
  table: ["Print the last 5 rows with `print(data.tail())`.", "Print the duration in minutes instead of seconds."],
  units: ["Print the lowest and highest value of every channel with `uv.min()` and `uv.max()`.", "Plot `uv - uv.mean()` for one channel: the DC offset is gone."],
  plot: ["Set `channel` to the index of T3 (3 in the sample) to see the chewing channel.", "Zoom in: add `ax[1].set_xlim(15, 19)` before `plt.show()`."],
  filter: ["Change the low-pass in `bandpass` to 45 Hz and run: what appears near 50 Hz in the spectrum?", "Swap the high-pass `filtfilt` for `signal.lfilter` and compare the traces."],
  stack: ["Show seconds 15–20 with `plt.xlim(15, 20)`.", "Print the noise level of every channel, not only the top two."],
  heat: ["Try `cmap=\"RdBu_r\"`: red for up, blue for down.", "Clip at the 95th percentile instead of the 99th. What becomes visible?"],
  land: ["Rotate the view: change `azim=-60` to `azim=30`.", "Plot every sample with `step = 1`."],
  corr: ["Use the raw data instead: `r = np.corrcoef(uv.values.T)`. Why is it different?", "Print the most opposite pair with `np.argmin` instead of `np.argmax`."],
  topo: ["Draw the map at 16.5 s, during the biggest event: `moments = [16.5]`.", "Swap two names in `CH` and run again: that's the channel-order trap."],
};

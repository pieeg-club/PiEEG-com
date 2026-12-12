"""Brain -> focus & BCI: simulate 8 EEG channels, measure alpha, beta and mu
rhythms, and recognise what the person is doing.

Run:  pip install numpy scipy matplotlib
      python eeg_focus_bci.py
"""
import numpy as np
import matplotlib.pyplot as plt
from scipy.signal import welch

STATE = "open"           # open | closed | focus | blink | left | right
FS = 250
SECONDS = 8
CH = ["Fp1", "Fp2", "C3", "C4", "P3", "P4", "O1", "O2"]

# Rhythm sizes in microvolts for each channel (Fp1 ... O2).
ALPHA = {"open":   [2, 2, 3, 3, 4, 4, 6, 6],
         "closed": [4, 4, 7, 7, 14, 14, 24, 24],       # eyes closed: alpha at the back
         "focus":  [1.5, 1.5, 2, 2, 2.5, 2.5, 3, 3]}
BETA = {"open":    [4, 4, 3, 3, 2, 2, 2, 2],
        "focus":   [10, 10, 7, 7, 4, 4, 3, 3]}         # focus: beta at the front
MU = {"open": (8, 8), "left": (8, 1.5), "right": (1.5, 8)}   # (C3, C4) at 11 Hz

rng = np.random.default_rng(2)
t = np.arange(0, SECONDS, 1 / FS)
alpha = ALPHA.get(STATE, ALPHA["open"])
beta = BETA.get(STATE, BETA["open"])
mu = MU.get(STATE, MU["open"])

eeg = np.zeros((8, t.size))
for c in range(8):
    # background "pink" noise: many slow and fast waves, slower ones bigger
    for f in np.arange(1, 31):
        eeg[c] += 6 / f ** 0.9 * np.sin(2 * np.pi * f * t + rng.uniform(0, 2 * np.pi))
    wobble = 1 + 0.3 * np.sin(2 * np.pi * 0.3 * t + c)          # rhythms come and go
    eeg[c] += alpha[c] * wobble * np.sin(2 * np.pi * 10 * t + rng.uniform(0, 6))
    eeg[c] += beta[c] * wobble * np.sin(2 * np.pi * 20 * t + rng.uniform(0, 6))
    eeg[c] += 1.5 * rng.standard_normal(t.size)
eeg[2] += mu[0] * np.sin(2 * np.pi * 11 * t)                      # C3
eeg[3] += mu[1] * np.sin(2 * np.pi * 11 * t + 1)                  # C4

if STATE == "blink":                                              # eye blinks
    for bt in np.arange(0.8, SECONDS, 1.6):
        blink = 120 * np.exp(-0.5 * ((t - bt) / 0.08) ** 2)
        eeg[0] += blink
        eeg[1] += blink
        eeg[2] += 0.1 * blink
        eeg[3] += 0.1 * blink

# Band power (Welch) for every channel.
f, psd = welch(eeg, fs=FS, nperseg=2 * FS)
def band(lo, hi):
    return psd[:, (f >= lo) & (f <= hi)].mean(axis=1)
a, b, m = band(8, 12), band(18, 25), band(10.5, 11.5)

# Simple rules. The thresholds come from a short calibration with eyes open
# (alpha at O1/O2 about 4, frontal beta about 1.3); a real BCI learns them per person.
if np.abs(eeg[:2]).max() > 60:
    label = "Blink"
elif a[6:].mean() > 20:
    label = "Eyes closed: alpha rhythm"
elif b[:2].mean() > 4:
    label = "Focus: frontal beta"
elif m[3] < 0.3 * m[2]:
    label = "Imagine LEFT hand (C4 drops)"
elif m[2] < 0.3 * m[3]:
    label = "Imagine RIGHT hand (C3 drops)"
else:
    label = "Eyes open"
print("recognised:", label)

# Plot the channels and their spectra.
fig = plt.figure(figsize=(11, 7))
ax1 = fig.add_subplot(1, 2, 1)
for c in range(8):
    ax1.plot(t, eeg[c] - c * 60, lw=0.6, color="#0891b2")
ax1.set_yticks(-np.arange(8) * 60, CH)
ax1.set_xlim(0, 4)
ax1.set_xlabel("time (s)")
ax1.set_title("EEG, 60 µV between rows")
ax2 = fig.add_subplot(1, 2, 2)
for c, color in [(0, "#a855f7"), (2, "#22c55e"), (3, "#f59e0b"), (6, "#0891b2")]:
    ax2.semilogy(f, psd[c], label=CH[c], color=color)
ax2.axvspan(8, 12, color="#0891b2", alpha=0.08, label="alpha 8-12 Hz")
ax2.axvspan(18, 25, color="#a855f7", alpha=0.08, label="beta 18-25 Hz")
ax2.set_xlim(1, 35)
ax2.set_xlabel("frequency (Hz)")
ax2.set_ylabel("power (µV²/Hz)")
ax2.legend()
fig.suptitle(f"Brain -> focus & BCI  |  {STATE}  |  {label}")
plt.tight_layout()
plt.show()

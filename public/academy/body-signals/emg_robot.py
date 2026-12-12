"""Muscle -> robot: simulate an 8-electrode forearm band, measure each channel's
EMG strength (RMS envelope) and turn the pattern into a robot command.

Run:  pip install numpy scipy matplotlib
      python emg_robot.py
"""
import numpy as np
import matplotlib.pyplot as plt
from scipy.signal import butter, filtfilt

ACTION = "fist"          # rest | fist | up | down | pinch
FS = 1000                # EMG needs a fast sampling rate
SECONDS = 6

# How strongly each of the 8 electrodes fires for each movement (0..1).
PATTERNS = {
    "rest":  [0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00],
    "fist":  [0.90, 1.00, 0.85, 0.50, 0.35, 0.40, 0.60, 0.80],   # flexors, palm side
    "up":    [0.15, 0.10, 0.20, 0.70, 1.00, 0.90, 0.35, 0.20],   # extensors, back of arm
    "down":  [0.85, 0.70, 0.40, 0.15, 0.10, 0.15, 0.45, 0.90],
    "pinch": [0.25, 0.75, 0.40, 0.10, 0.15, 0.20, 0.10, 0.20],   # small, local
}
COMMAND = {"rest": "gripper open", "fist": "gripper CLOSE", "up": "arm UP",
           "down": "arm DOWN", "pinch": "fine grip"}

rng = np.random.default_rng(1)
t = np.arange(0, SECONDS, 1 / FS)

# 1) Hold the movement from 1.5 s to 4.5 s (smooth on and off).
hold = np.clip((t - 1.5) / 0.15, 0, 1) * np.clip((4.5 - t) / 0.15, 0, 1)

# 2) EMG is noise-like: random spikes whose SIZE follows the muscle effort.
weights = np.array(PATTERNS[ACTION])
raw = np.empty((8, t.size))
for ch in range(8):
    effort = weights[ch] * hold * (1 + 0.15 * np.sin(2 * np.pi * 0.7 * t + ch))
    raw[ch] = (0.015 + 0.6 * effort) * rng.standard_normal(t.size)       # mV

# 3) Band-pass 20-450 Hz, then RMS envelope over 150 ms windows.
b, a = butter(4, [20, 450], btype="band", fs=FS)
emg = filtfilt(b, a, raw, axis=1)
win = int(0.15 * FS)
envelope = np.sqrt(np.array([np.convolve(e ** 2, np.ones(win) / win, "same") for e in emg]))

# 4) Classify: compare the 8-channel pattern during the hold with each template.
during = envelope[:, (t > 2) & (t < 4)].mean(axis=1)
level = during.max()
if level < 0.05:
    guess = "rest"
else:
    unit = during / np.linalg.norm(during)
    scores = {k: unit @ (np.array(v) / np.linalg.norm(v))
              for k, v in PATTERNS.items() if k != "rest"}
    guess = max(scores, key=scores.get)
print(f"recognised: {guess} -> {COMMAND[guess]}")

# 5) Plot raw EMG, envelopes and the 8-channel pattern.
fig = plt.figure(figsize=(11, 7))
ax1 = fig.add_subplot(2, 2, (1, 3))
for ch in range(8):
    ax1.plot(t, 0.5 * emg[ch] + ch * 3, lw=0.4, color="#f59e0b")
    ax1.plot(t, 2 * envelope[ch] + ch * 3, lw=1.6, color="#b45309")
ax1.set_yticks(np.arange(8) * 3, [f"Ch{c + 1}" for c in range(8)])
ax1.set_xlabel("time (s)")
ax1.set_title("Raw EMG (thin, half size) and RMS envelope (thick, x2)")
ax2 = fig.add_subplot(2, 2, 2)
ax2.bar([f"Ch{c + 1}" for c in range(8)], during, color="#f59e0b")
ax2.set_title("Muscle pattern during the hold (RMS, mV)")
ax3 = fig.add_subplot(2, 2, 4)
ax3.axis("off")
ax3.text(0.5, 0.55, COMMAND[guess], ha="center", fontsize=22, weight="bold")
ax3.text(0.5, 0.3, f"recognised action: {guess}", ha="center", fontsize=12)
fig.suptitle(f"Muscle -> robot  |  {ACTION}")
plt.tight_layout()
plt.show()

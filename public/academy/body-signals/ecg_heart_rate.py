"""Heart -> BPM: simulate a 3-lead ECG, find the R-peaks and measure the heart rate.

Run:  pip install numpy scipy matplotlib
      python ecg_heart_rate.py
"""
import numpy as np
import matplotlib.pyplot as plt
from scipy.signal import butter, filtfilt, find_peaks

SCENARIO = "rest"        # rest | walk | sprint | breathe
FS = 250                 # samples per second
SECONDS = 10

BPM = {"rest": 62, "walk": 88, "sprint": 148, "breathe": 70}[SCENARIO]
rng = np.random.default_rng(0)
t = np.arange(0, SECONDS, 1 / FS)

# 1) When does the heart beat? Slow breathing speeds it up and slows it down (HRV).
beats, b = [], 0.3
while b < SECONDS:
    beats.append(b)
    rr = 60 / BPM
    if SCENARIO == "breathe":
        rr *= 1 - 0.12 * np.sin(2 * np.pi * 0.1 * b)       # 6 breaths per minute
    b += rr * (1 + 0.02 * rng.standard_normal())

# 2) One heartbeat = P wave + QRS complex + T wave (a sum of Gaussian bumps).
def bump(x, width):
    return np.exp(-0.5 * (x / width) ** 2)

def heartbeat(dt, rr):
    s = np.sqrt(rr)
    return (0.15 * bump(dt + 0.20 * s, 0.025)                        # P
            - 0.12 * bump(dt + 0.03, 0.010) + 1.20 * bump(dt, 0.012)  # Q, R
            - 0.25 * bump(dt - 0.03, 0.012)                           # S
            + 0.30 * bump(dt - 0.28 * s, 0.05 * s))                   # T

heart = np.zeros_like(t)
for i, bt in enumerate(beats):
    rr = beats[i + 1] - bt if i + 1 < len(beats) else 60 / BPM
    heart += heartbeat(t - bt, rr)

# 3) Three electrodes (RA, LA, LL) give three leads that see the same heart.
leads = {"Lead I": 0.65 * heart, "Lead II": 1.0 * heart, "Lead III": 0.40 * heart}

# 4) Moving adds baseline wander (steps) and muscle noise.
wander = {"rest": 0.02, "walk": 0.15, "sprint": 0.30, "breathe": 0.06}[SCENARIO]
rate = {"rest": 0.2, "walk": 1.8, "sprint": 2.7, "breathe": 0.1}[SCENARIO]
muscle = 0.05 if SCENARIO == "sprint" else 0.01
for name in leads:
    leads[name] = (leads[name]
                   + wander * np.sin(2 * np.pi * rate * t + rng.uniform(0, 6))
                   + muscle * rng.standard_normal(t.size))

# 5) Clean Lead II with a 5-25 Hz band-pass, then find the R-peaks.
b_, a_ = butter(2, [5, 25], btype="band", fs=FS)
clean = filtfilt(b_, a_, leads["Lead II"])
peaks, _ = find_peaks(clean, height=0.4 * clean.max(), distance=int(0.25 * FS))
rr_s = np.diff(peaks) / FS                     # time between beats, seconds
bpm = 60 / rr_s.mean()
print(f"{SCENARIO}: {bpm:.0f} bpm, beat-to-beat variation {1000 * rr_s.std():.0f} ms")

# 6) Plot the three leads and the heart rate, beat by beat.
fig, axes = plt.subplots(4, 1, figsize=(10, 7), sharex=True)
for ax, (name, y) in zip(axes, leads.items()):
    ax.plot(t, y, lw=0.9, color="#ef4444")
    ax.set_ylabel(f"{name}\nmV")
axes[1].plot(t[peaks], leads["Lead II"][peaks], "v", color="black", ms=6, label="R-peak")
axes[1].legend(loc="upper right")
axes[3].step(t[peaks[1:]], 60 / rr_s, where="post", color="#7c3aed", lw=2)
axes[3].set_ylabel("BPM")
axes[3].set_xlabel("time (s)")
fig.suptitle(f"Heart -> BPM  |  {SCENARIO}  |  measured {bpm:.0f} bpm")
plt.tight_layout()
plt.show()

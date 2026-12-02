---
title: "Aura Calibration-Free EMG Challenge Closes Kaggle Phase with 930 Entrants; Live Device Testing Next"
date: "2026-12-01"
category: "Community"
excerpt: "PiEEG's inaugural Kaggle competition wrapped up with 930 entrants, 458 teams, and 5,560 submissions. Next, final rankings will be decided by testing submitted models live on the real Aura device."
image: "/news-images/aura-kaggle-challenge.jpg"
featured: true
tags: ["Kaggle", "Competition", "EMG", "Machine Learning", "Aura", "Wearables", "Hugging Face"]
---

Our inaugural Kaggle machine learning competition, the **[Aura: Calibration-Free EMG Challenge](https://www.kaggle.com/competitions/vr-calibration-free-emg-challenge-pieeg)**, has closed its Kaggle submission phase with a massive turnout from the global ML and biosignal community:

- **930 Entrants**
- **474 Participants**
- **458 Competing Teams**
- **5,560 Submissions**

Over the past month, teams worked with 8-channel, 250 Hz forearm surface-EMG and IMU recordings from **[Aura](https://aura.pieeg.com)** to classify six hand gestures (`rest`, `fist`, `open`, `pinch`, `point`, and `thumb-up`) on unseen participants with zero per-user calibration.

## Why the Leaderboard Is Not the Final Result

As announced in our competition updates, the Kaggle leaderboard is **not** the final ranking. Real surface-EMG signals from new users are inherently noisy, gestures like `point` and `pinch` share overlapping muscle activation, and physiology varies across individuals. Rather than relying solely on offline test scores, the **final ranking will be decided by testing models live on the real Aura device with new users**.


- **Competition Updates & Discussion:** [Kaggle Discussion Thread](https://www.kaggle.com/competitions/vr-calibration-free-emg-challenge-pieeg/discussion/763586)
- **Baseline Model:** [AuraNet on Hugging Face](https://huggingface.co/pieeg/Aura_Net)
- **Hardware Platform:** [Aura by PiEEG](https://aura.pieeg.com)


# PiEEG XR landing page

Static site, no build step.

## Run locally
    cd pieeg-xr-site
    python3 -m http.server 8000
Open http://localhost:8000

(or `npx serve .`, or VS Code "Live Server")

## Files
    index.html              page content
    assets/css/style.css    all styles
    assets/js/main.js       "Where to use it" interactive demo (simulated signals)
    assets/img/*.webp       compressed images

## Notes
- The 3D model, Kickstarter GIFs, YouTube thumbnails and PDF links load from
  pieeg.com / kickstarter.com / youtube.com, so an internet connection is needed.
- Edit expressions, channel weights and use cases at the top of assets/js/main.js
  (EX, RX, DESC, AV, UC).

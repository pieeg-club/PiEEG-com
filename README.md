# PiEEG Academy  /  v9

**Extract the entire ZIP, then open [START.html](START.html) in a current desktop browser.** Keep the `public` folder beside it. The preview runs without a development server or a PiEEG device.

## Choose a course

| Course | Work | Estimated time |
| --- | --- | --- |
| EEG signal processing | Analyse an eight-channel IronBCI recording in 12 lessons, from samples and units to filtering, correlation and scalp maps. | 44 min |
| ECG, EMG & EEG | Compare 15 simulated conditions across heart, muscle and brain signals. Inspect the Python example and compare its output with the live model. | 15 min |

In the EEG course, switch between **Raw** and **Filtered** in the first lesson. The original lecture opens beside each lesson on wide screens, and above the exercise on smaller screens. Select **Full lecture** to jump between chapters.

- Open **Lab notes** to record observations. **Export report** downloads a Markdown file with your notes, the current recording, filter settings, key measurements and completed lessons.
- Progress, notes and submitted assessments use browser storage when available. Opening a different copy or using private browsing can start a separate session. Imported recordings are held in memory. Reopen a recording before exporting its measurements.
- The recording, slides within the video, simulations, reference plots, quizzes and suggested answers are included locally. **Run** needs internet access to load the Python runtime and scientific packages on first use. The initial download is substantial. The notebook also includes saved results.
- The preview includes lesson-specific questions with prepared answers. Open-ended chat uses the main PiEEG site's existing chat service and is available in the integrated course.
- The simulation diagrams show electrode layouts. On the main site the module can also display the existing body artwork. Live traces and Python examples generate signals independently, so individual samples and estimates can differ.

## Work with the data

The [notebook](public/academy/signal-processing/Chapter_0-Visualisation.ipynb), [CSV](public/academy/signal-processing/ironbci-8ch-sample.csv) and [Excel workbook](public/academy/signal-processing/ironbci-8ch-sample.xlsx) are together in `public/academy/signal-processing`. Open Jupyter in that folder and run the notebook in order. For Colab, upload the notebook and add either recording to the runtime's working directory. The updated notebook replaces the personal drive paths in the original lecture.

The 250 Hz recording has 7,120 samples per channel in the order Fz, Cz, Pz, T3, C3, Fp1, C4, T4. The course uses 4,500,000 / 16,777,215 µV per count for this particular recording. For your own file, verify the channel order, sample rate, reference, encoding and gain. Convert to microvolts before importing if your device uses a different scale.

With the default filters, the largest absolute deflection outside the one-second edge margins is on Cz at 18.616 s, approximately −116.74 µV. The strongest pairwise correlation is between C3 and C4 at r ≈ 0.833. These are useful reproducibility checks. A waveform alone cannot establish the source of an event.

Each EEG coding lesson offers a Python script. For local use, also download **dataset.csv** from the line below the editor. Keep both files together. The three simulation scripts generate their own data and can be found in `public/academy/body-signals`.

## Integrate into the existing PiEEG site

This package follows the v8 Next.js App Router layout. The source is a module for the existing website. The preview above is independent of that website.

1. Merge `src/app/academy`, `src/components/academy` and `public/academy` into the matching folders in the existing project. Keep the `@/` alias pointing at `src/`. The module uses React, Next.js, lucide-react and react-markdown.
2. The supplied `src/components/Navbar.tsx` and `src/app/sitemap.ts` are unchanged from v8. If the site already links to the Academy, keep its current versions. Otherwise merge the Academy entries into your current files. These shared files depend on other modules in the main site.
3. Run the site's normal production build and check the four routes below. Check live chat with the site's backend. The browser preview and its build files stay outside the main site.

| Route | Page |
| --- | --- |
| `/academy` | Course catalogue |
| `/academy/signal-processing` | Syllabus, downloads and full lecture |
| `/academy/signal-processing/chapter-0` | EEG lessons. Append `?lesson=filter` for the filter designer. |
| `/academy/body-signals` | ECG, EMG and EEG simulations |

The site version sends typed questions and lesson context to `POST /api/chat` using the existing `question` field. It expects `answer` and optional `sources` with `title` and `url`. The server implementation is external to the Academy module. Set `NEXT_PUBLIC_ACADEMY_PREVIEW=true` at build time for built-in questions and schematic diagrams only. The default site version looks for `/home/body-figure.png` and `/home/body-shirt.png` and falls back to the diagrams if either image is unavailable.

By default the Python runner uses Pyodide 0.26.4 from jsDelivr. To serve the distribution yourself, point `NEXT_PUBLIC_PYODIDE_URL` to the full matching distribution and package files, including a trailing slash.

### Rebuild the standalone preview after editing

Use a recent Node.js and npm installation. From the extracted folder run the following commands.

```sh
cd preview-source
npm ci
npm run build
```

This recreates `START.html` and `Preview-Licenses.txt`. The preview shares the Academy components and local assets. If editing simulation code, keep the Python files, embedded copies in `src/components/academy/body/scripts.ts` and reference plots in sync.

## Sources and credits

- Ildar Rakhmatulin and PiEEG supplied the lecture, IronBCI recording and original course materials. The lecture and both data files are unchanged.
- The three cortical views are rendered from the FreeSurfer [fsaverage](https://surfer.nmr.mgh.harvard.edu/fswiki/FsAverage) template using the fsaverage5 pial surfaces distributed with [Nilearn](https://nilearn.github.io/stable/modules/generated/nilearn.datasets.load_fsaverage.html). The template is an anatomical illustration, independent of the EEG recording.
- Cover EEG traces show samples 4,000–4,939 of the supplied recording with the course filters and a separate scale for each row. The lesson plots use labelled units. ECG, EMG and EEG examples in the second course are synthetic.
- Methods include [SciPy forward–backward filtering](https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.filtfilt.html), [MNE units](https://mne.tools/stable/documentation/implementation.html#internal-representation-units) and [MNE artefact analysis](https://mne.tools/stable/auto_tutorials/preprocessing/10_preprocessing_overview.html).
- Inter and IBM Plex Mono are included with their licences in `public/academy/atlas`. See [Preview-Licenses.txt](Preview-Licenses.txt) for the bundled preview software.

For education and signal analysis. The examples do not provide clinical interpretation.

## Direct Store Stripe Checkout (`IronBCI-32`, `PiEEG-16`)

`IronBCI-32` (`/store/ironbci-32`) and `PiEEG-16` (`/store/pieeg-16`) include express direct checkout powered by `PiEEG-rest-backend` (`/v1/stripe/*`) alongside the official Elecrow partner listings:

- **Zero Secrets on Frontend (Vercel)**: `pieeg-com` holds no Stripe keys. All shipping quotes, Stripe Checkout session creation, order verification, and webhook handling run on `PiEEG-rest-backend` (`NEXT_PUBLIC_API_URL`, defaulting to `https://pieeg-cloud.fly.dev`).
- **Single-Source-of-Truth Catalog**: `src/lib/direct-checkout.ts` derives its direct catalog and companion add-ons automatically from `STORE_PRODUCTS` in `src/lib/store-catalog.ts`. To enable Buy Direct for another product:
  1. Add `directCheckout: true`, `directPrice`, `weightGrams`, and optional `directCompanions` on the product in `src/lib/store-catalog.ts` (and `weightGrams` on its companions).
  2. Add the matching SKU/price/weight entry in `DIRECT_STORE_CATALOG` in `PiEEG-rest-backend/src/services/stripe.service.ts`.
- **Express Checkout Drawer**: Supports `IronBCI-32` (`100g`, SKU `PIA24025P`, companions: `IronBCI-32 Enclosure` `500g`, `32-Channel Wet EEG Cap Kit` `350g`) and `PiEEG-16` (`100g`, SKU `CQA240229G16`, companions: `PiEEG Pi 5 Enclosure` `500g`, `16-Channel EEG Cap` `250g`), quoting live Elecrow `dropshipping=1` pass-through carrier rates.
- **Client-Side Session Caching**: Shipping quotes (keyed by country and parcel weight), store config (`/v1/stripe/config`), and selected shipping details (country, carrier, PO reference) are cached in memory and `sessionStorage` with TTL, in-flight request deduplication, and 250 ms debouncing on uncached cart changes to avoid repeated backend calls within a session.
- **Demo Mode (No Keys Needed)**: Until `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are added to `PiEEG-rest-backend`, checkout runs in interactive Demo Mode (`/store/checkout/demo` -> `/store/checkout/success`).
- **Conversion Tracking (GA4 + Google Ads)**: Live Stripe sessions emit GA4 `view_cart`, `begin_checkout`, and deduplicated `purchase` events plus a Google Ads `conversion` event on `/store/checkout/success` (Demo Mode orders are excluded). Set `NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_SEND_TO` to use a dedicated Google Ads conversion label for Stripe purchases; otherwise it defaults to `AW-18467963184/NK-nCKfm5oIdELCCm-ZE`.


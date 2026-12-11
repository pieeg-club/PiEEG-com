/**
 * Aura EMG preliminary documentation panel: third column of the store hero (/store/aura-emg).
 * PDFs and the ZIP are plain files in public/docs/aura-emg/.
 * To update a document, replace the file there and adjust its size / pages below.
 */

import Link from "next/link";
import "../octopus16-store/octopus16-docs.css";

const DIR = "/docs/aura-emg";

const DOCS = [
  { file: "AURA-DS-001_Aura-EMG_Preliminary_Product_Datasheet.pdf", name: "Aura EMG Preliminary Datasheet", size: "1.06 MB", pages: 3, code: "AURA-DS-001" },
  { file: "AURA-BLE-002_Aura-EMG_BLE_Protocol_and_Data_Format.pdf", name: "Aura EMG BLE Protocol & Data Format", size: "186.28 kB", pages: 2, code: "AURA-BLE-002" },
  { file: "AURA-QS-003_Aura-EMG_Block_Schematic_and_Quick_Start.pdf", name: "Aura EMG Block Schematic & Quick Start", size: "893.12 kB", pages: 2, code: "AURA-QS-003" },
];

const ZIP = { file: "Aura-EMG_Preliminary_Documentation_Set.zip", size: "1.94 MB" };

// "Request information" opens an email to PiEEG with the subject and a short template filled in.
const REQUEST_MAILTO = `mailto:pieeg@pieeg.com?subject=${encodeURIComponent("Aura EMG information request")}&body=${encodeURIComponent(
  "Hi PiEEG team,\n\nI would like more information about Aura EMG.\n\nName:\nUniversity / company:\nCountry:\nPlanned use (VR, sports, research...):\nPlanned quantity:\nMy question:\n"
)}`;

function DownloadIcon({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

function PdfIcon() {
  return (
    <svg className="ib-pdf" viewBox="0 0 24 28" aria-hidden="true">
      <path d="M3 1h12l6 6v19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" fill="#fff" stroke="#c9c4d6" />
      <path d="M15 1v6h6" fill="#ece8f3" stroke="#c9c4d6" />
      <rect x="0" y="14" width="17" height="8" rx="1.5" fill="#d93025" />
      <text x="8.5" y="20.2" textAnchor="middle" fontSize="5.6" fontWeight="700" fill="#fff" fontFamily="Arial,sans-serif">
        PDF
      </text>
    </svg>
  );
}

function DocLink({ file, name, meta }: { file: string; name: string; meta: string }) {
  return (
    <a className="ib-doc" href={`${DIR}/${file}`} download target="_blank" rel="noopener">
      <PdfIcon />
      <span className="ib-doc-t">
        <span className="ib-doc-name">{name}</span>
        <span className="ib-doc-meta">{meta}</span>
      </span>
    </a>
  );
}

export default function AuraEMGDocs() {
  const ds = DOCS[0];
  return (
    <aside className="ib-docs" aria-label="Aura EMG preliminary documentation">
      <div className="ib-card">
        <div className="ib-bar">
          <span className="ib-bar-ic">
            <DownloadIcon />
          </span>
          <span className="ib-bar-t">Featured Download</span>
        </div>
        <div className="ib-body ib-featured">
          <DocLink file={ds.file} name="Aura EMG Preliminary Datasheet" meta={`PDF | ${ds.size}`} />
        </div>
      </div>

      <div className="ib-card ib-card-docs">
        <div className="ib-bar">
          <span className="ib-bar-ic">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" />
              <path d="M14 3v5h5" />
              <path d="M8.5 13h7M8.5 17h5" />
            </svg>
          </span>
          <span className="ib-bar-t">Preliminary Documentation</span>
        </div>
        <div className="ib-body">
          <ul className="ib-list">
            {DOCS.map((d) => (
              <li key={d.code}>
                <DocLink file={d.file} name={d.name} meta={`PDF | ${d.size} · ${d.pages} pages · ${d.code}`} />
              </li>
            ))}
          </ul>
          <a className="ib-zip" href={`${DIR}/${ZIP.file}`} download>
            <DownloadIcon size={16} />
            <span>Download all {DOCS.length} documents</span>
            <span className="ib-zip-s">ZIP · {ZIP.size}</span>
          </a>
          <p className="ib-note">Rev. P1 (preliminary) · December 2026 · Specifications may change</p>
        </div>
      </div>

      <div className="ib-learn">
        <h3>Learn More</h3>
        <p>
          Aura EMG is in development. Subscribe for launch news, see the schematic and setup steps below, or explore the
          firmware and SDK on GitHub.
        </p>
        <a className="ib-btn" href="#subscribe">
          Notify me about Aura EMG
        </a>
        <p className="ib-mail">
          <a href={REQUEST_MAILTO}>Request information</a> · <a href="https://github.com/pieeg-club/Aura" target="_blank" rel="noopener noreferrer">GitHub</a> ·{" "}
          <a href="mailto:pieeg@pieeg.com">pieeg@pieeg.com</a>
        </p>
        <Link className="ib-link" href="/store/ironbci">
          Available now: IronBCI-8, the board inside →
        </Link>
      </div>
    </aside>
  );
}

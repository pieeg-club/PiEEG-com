/**
 * Neuroscience Education Kit documentation panel: third column of the store hero (/store/neuroscience-kit).
 * Kit PDFs and the ZIP are plain files in public/docs/neuroscience-kit/; the EasyEXG board documents
 * are reused from public/docs/easyexg/. Styles come from the EasyEXG panel (easyexg-docs.css).
 */

import "@/components/easyexg-store/easyexg-docs.css";

const DIR = "/docs/neuroscience-kit";
const EXG_DIR = "/docs/easyexg";

const DOCS = [
  { file: "NEK-DS-001_Neuroscience_Kit_Datasheet_Contents.pdf", name: "Kit Datasheet & Contents", size: "2.80 MB", pages: 2, code: "NEK-DS-001" },
  { file: "NEK-QSG-002_Neuroscience_Kit_Quick_Start_Safety.pdf", name: "Quick Start & Classroom Safety", size: "900 kB", pages: 3, code: "NEK-QSG-002" },
  { file: "NEK-TG-003_Neuroscience_Kit_Teachers_Guide.pdf", name: "Teacher's Guide: Four Lessons", size: "469 kB", pages: 3, code: "NEK-TG-003" },
  { file: "NEK-WR-004_Neuroscience_Kit_Wiring_Software_Guide.pdf", name: "Wiring & Software Guide", size: "1.57 MB", pages: 3, code: "NEK-WR-004" },
];

const EXG_DOCS = [
  { file: "EXG-DS-001_EasyEXG_Product_Datasheet.pdf", name: "EasyEXG Product Datasheet", code: "EXG-DS-001" },
  { file: "EXG-PIN-004_EasyEXG_Connections_Electrode_Guide.pdf", name: "EasyEXG Connections & Electrode Guide", code: "EXG-PIN-004" },
  { file: "EXG-SW-006_EasyEXG_Software_Guide.pdf", name: "EasyEXG Software Guide", code: "EXG-SW-006" },
];

const ZIP = { file: "Neuroscience_Kit_Documentation_Set.zip", size: "5.39 MB" };

const REQUEST_MAILTO = `mailto:pieeg@pieeg.com?subject=${encodeURIComponent("Neuroscience Education Kit information request")}&body=${encodeURIComponent(
  "Hi PiEEG team,\n\nI would like more information about the Neuroscience Education Kit.\n\nName:\nSchool / university / company:\nCountry:\nNumber of kits:\nMy question:\n"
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

function DocLink({ href, name, meta }: { href: string; name: string; meta: string }) {
  return (
    <a className="ib-doc" href={href} download target="_blank" rel="noopener">
      <PdfIcon />
      <span className="ib-doc-t">
        <span className="ib-doc-name">{name}</span>
        <span className="ib-doc-meta">{meta}</span>
      </span>
    </a>
  );
}

function DocsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" />
      <path d="M14 3v5h5" />
      <path d="M8.5 13h7M8.5 17h5" />
    </svg>
  );
}

export default function NeuroscienceKitDocs() {
  const ds = DOCS[0];
  return (
    <aside className="ib-docs" aria-label="Neuroscience Education Kit documentation">
      <div className="ib-card">
        <div className="ib-bar">
          <span className="ib-bar-ic">
            <DownloadIcon />
          </span>
          <span className="ib-bar-t">Featured Download</span>
        </div>
        <div className="ib-body ib-featured">
          <DocLink href={`${DIR}/${ds.file}`} name="Kit Datasheet & Contents" meta={`PDF | ${ds.size}`} />
        </div>
      </div>

      <div className="ib-card ib-card-docs">
        <div className="ib-bar">
          <span className="ib-bar-ic">
            <DocsIcon />
          </span>
          <span className="ib-bar-t">Kit Documentation</span>
        </div>
        <div className="ib-body">
          <ul className="ib-list">
            {DOCS.map((d) => (
              <li key={d.code}>
                <DocLink href={`${DIR}/${d.file}`} name={d.name} meta={`PDF | ${d.size} · ${d.pages} pages · ${d.code}`} />
              </li>
            ))}
          </ul>
          <a className="ib-zip" href={`${DIR}/${ZIP.file}`} download>
            <DownloadIcon size={16} />
            <span>Download all {DOCS.length} documents</span>
            <span className="ib-zip-s">ZIP · {ZIP.size}</span>
          </a>
          <p className="ib-note">Rev. A · December 2026 · Free download, no sign-up</p>
        </div>
      </div>

      <div className="ib-card">
        <div className="ib-bar">
          <span className="ib-bar-ic">
            <DocsIcon />
          </span>
          <span className="ib-bar-t">EasyEXG Board Documents</span>
        </div>
        <div className="ib-body">
          <ul className="ib-list">
            {EXG_DOCS.map((d) => (
              <li key={d.code}>
                <DocLink href={`${EXG_DIR}/${d.file}`} name={d.name} meta={`PDF · ${d.code}`} />
              </li>
            ))}
          </ul>
          <a className="ib-link" href="/store/easyexg" style={{ display: "inline-block", marginTop: 8 }}>
            All 6 EasyEXG documents →
          </a>
        </div>
      </div>

      <div className="ib-learn">
        <h3>Learn More</h3>
        <p>Planning a class set, a school order or a workshop? Ask us about quantities and teaching material.</p>
        <a className="ib-btn" href={REQUEST_MAILTO}>
          Request Information
        </a>
        <p className="ib-mail">
          or write to <a href="mailto:pieeg@pieeg.com">pieeg@pieeg.com</a> · <a href="/contact">Contact page</a>
        </p>
        <a className="ib-link" href="https://docs.pieeg.com/hardware/devices/easy_exg/" target="_blank" rel="noopener">
          Online docs · docs.pieeg.com →
        </a>
        <a className="ib-link" href="https://github.com/pieeg-club/EasyEXG" target="_blank" rel="noopener">
          Sketches, Python viewer & design files · GitHub →
        </a>
      </div>
    </aside>
  );
}

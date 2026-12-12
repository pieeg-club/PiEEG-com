import { createRoot } from "react-dom/client";
import { useState } from "react";
import Link from "./Link";
import Home from "../src/app/academy/page";
import Overview from "../src/app/academy/signal-processing/page";
import EEG from "../src/app/academy/signal-processing/chapter-0/page";
import Body from "../src/app/academy/body-signals/page";
import { Moon, Sun, ArrowUpRight } from "lucide-react";
const routes = { "body-signals": Body, "signal-processing": Overview, "signal-processing/chapter-0": EEG };
const page = new URLSearchParams(location.search).get("page");
const Page = Object.hasOwn(routes, page) ? routes[page] : Home;
document.title =
  ({
    "body-signals": "ECG, EMG & EEG",
    "signal-processing": "EEG signal processing",
    "signal-processing/chapter-0": "Chapter 0 · EEG visualisation",
  }[page] || "Courses") + " | PiEEG Academy";
const theme = (val) => {
  document.documentElement.classList.toggle("dark", val);
  try {
    localStorage.setItem("preview-dark", val ? "1" : "0");
  } catch {}
};
let initial = false;
try {
  initial = localStorage.getItem("preview-dark") === "1";
} catch {}
theme(initial);
function Shell() {
  const [dark, setDark] = useState(initial);
  return (
    <>
      <header className="prev-bar">
        <div>
          <Link href="/academy" className="prev-word">
            <svg viewBox="0 0 34 32" width="32" height="30" fill="none">
              <path
                d="M2 16H6L10 6L14 26L19 3L23 21L26 12L29 16H33"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            PiEEG<span>Academy</span>
          </Link>
          <nav>
            <Link href="/academy" aria-current={!page ? "page" : undefined}>
              Courses
            </Link>
            <Link href="/academy/signal-processing" aria-current={page?.startsWith("signal") ? "page" : undefined}>
              EEG processing
            </Link>
            <Link href="/academy/body-signals" aria-current={page === "body-signals" ? "page" : undefined}>
              Body signals
            </Link>
          </nav>
          <button
            type="button"
            aria-label={dark ? "Use light theme" : "Use dark theme"}
            onClick={() => {
              theme(!dark);
              setDark(!dark);
            }}
          >
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <a href="https://pieeg.com" target="_blank" rel="noopener noreferrer">
            PiEEG.com <ArrowUpRight size={15} />
          </a>
        </div>
      </header>
      <Page />
    </>
  );
}
createRoot(document.getElementById("root")).render(<Shell />);

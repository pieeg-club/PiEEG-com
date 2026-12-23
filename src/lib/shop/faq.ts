import { FLAGSHIPS } from "./flagships";
import type { FlagshipSlug } from "./routes";

const COMMON: [string, string][] = [
  [
    "Is the software free?",
    "Yes. The SDKs are open source under the MIT licence and the browser app is included. There is no subscription.",
  ],
  [
    "Can my university pay by purchase order?",
    "Yes. Ask for a quote and we send a pro-forma invoice and the vendor forms (W-8BEN-E). More than 10 boards are 5% off, more than 35 are 10% off, more than 60 are 15% off. You can enter a VAT or tax ID at checkout.",
  ],
  ["Do I need to know how to code?", "No. The browser app shows and records your signals. Code is there when you want it."],
  [
    "Is it safe to use on people?",
    "It is for research, education and engineering, and is not a medical device. It has no patient isolation, so run everything on battery and keep it all unplugged from the wall while someone is wearing electrodes. It is never for diagnosis or treatment. Stop if the skin gets irritated. Do not use it with a pacemaker or another implant without a doctor’s approval.",
  ],
];

/** The same questions on the page and in its structured data. The last one, on safety, is open on the page. */
export const flagshipFaq = (slug: FlagshipSlug): [string, string][] => [...FLAGSHIPS[slug].faqStart, ...COMMON];

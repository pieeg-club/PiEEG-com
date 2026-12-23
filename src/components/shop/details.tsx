/* The lower part of every product page: specifications, documents, questions. */
import { BTN, DownloadIcon } from "./ui";

export const SECTION = "mx-auto w-full max-w-[1376px] scroll-mt-4 px-4 pt-9 lg:px-8 lg:pt-24";
export const TEXT_LINK = "font-semibold underline underline-offset-2";

function Rows({ rows, className = "" }: { rows: string[][]; className?: string }) {
  return (
    <table className={`w-full table-fixed text-left text-base leading-[23px] ${className}`}>
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name} className="border-b border-shop-line align-top">
            <th scope="row" className="w-[38%] py-[13px] pr-4 font-medium text-shop-soft">
              {name}
            </th>
            <td className="py-[13px] wrap-anywhere">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** All rows on a wide screen. A phone shows the first ones, and the rest behind "All specifications". */
export function Specs({ rows, first }: { rows: string[][]; first: number }) {
  const rest = rows.slice(first);
  return (
    <>
      <Rows rows={rows.slice(0, first)} className="mt-4" />
      {rest.length > 0 && (
        <>
          <div className="hidden lg:block">
            <Rows rows={rest} />
          </div>
          <details className="lg:hidden">
            <summary className="flex min-h-12 items-center font-semibold underline underline-offset-2">All specifications</summary>
            <Rows rows={rest} />
          </details>
        </>
      )}
    </>
  );
}

export function DocumentList({ documents }: { documents: { url: string; title: string; meta: string }[] }) {
  return (
    <ul className="mt-3 grid gap-x-16 md:grid-cols-2 lg:mt-[18px]">
      {documents.map((doc) => (
        <li key={doc.url} className="min-w-0 border-b border-shop-line">
          <a href={doc.url} target="_blank" rel="noopener" className="flex min-h-[60px] items-center gap-3.5 py-1 hover:bg-shop-surface">
            <span className="min-w-0 flex-1 text-[17px] leading-[23px] font-medium">
              {doc.title}
              <span className="block text-sm leading-5 font-normal text-shop-soft">{doc.meta}</span>
            </span>
            <DownloadIcon />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Question({ question, open, children }: { question: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group border-b border-shop-line">
      <summary className="flex items-center justify-between gap-4 py-4 text-[17px] leading-[26px] font-semibold lg:text-lg">
        {question}
        <span aria-hidden="true" className="shrink-0 text-2xl leading-none font-normal group-open:hidden">
          +
        </span>
        <span aria-hidden="true" className="hidden shrink-0 text-2xl leading-none font-normal group-open:inline">
          &minus;
        </span>
      </summary>
      <div className="mb-[18px] max-w-[680px] text-shop-body">{children}</div>
    </details>
  );
}

export function AskTheTeam({ name }: { name: string }) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-x-12 gap-y-5 rounded-2xl bg-shop-surface p-6 lg:mt-16 lg:p-10">
      <div className="min-w-0 flex-1 basis-[260px] lg:basis-[480px]">
        <h2 className="mb-2 text-2xl leading-[30px] font-semibold tracking-[-0.02em] lg:text-[32px] lg:leading-[38px]">A question about your study?</h2>
        <p className="text-[17px] leading-[26px] text-shop-body">
          Tell us what you want to record. We help you choose the cap and electrodes, or prepare a quote.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <a href={`mailto:pieeg@pieeg.com?subject=${encodeURIComponent(`A question about ${name}`)}`} className={`${BTN.ink} min-h-[46px] px-6 text-base`}>
          Ask the team
        </a>
        <a href="mailto:pieeg@pieeg.com" className="flex min-h-11 items-center underline underline-offset-2">
          pieeg@pieeg.com
        </a>
      </div>
    </div>
  );
}

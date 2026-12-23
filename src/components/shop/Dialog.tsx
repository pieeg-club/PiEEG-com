"use client";

import { useLayoutEffect, useRef } from "react";
import { CloseIcon } from "./ui";

/** The browser's own modal dialog: it keeps the focus inside, closes with Escape and gives the focus back. */
export function Dialog({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // A layout effect: its clean-up runs while the dialog is still in the page, so the focus can go back
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement;
    if (!dialog.open) dialog.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      dialog.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={`shop w-[calc(100%-32px)] ${wide ? "max-w-[960px]" : "max-w-[560px]"} m-auto rounded-2xl bg-white p-0 text-shop-ink backdrop:bg-black/50`}
    >
      <div className="flex max-h-[calc(100dvh-32px)] flex-col">
        <div className="flex items-center justify-between gap-4 pt-3 pr-3 pl-5 md:pl-7">
          <h2 className="text-[22px] leading-7 font-semibold tracking-[-0.02em]">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-11 shrink-0 items-center justify-center">
            <CloseIcon />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto px-5 pt-2 pb-5 md:px-7 md:pb-7">{children}</div>
      </div>
    </dialog>
  );
}

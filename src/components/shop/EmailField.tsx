"use client";

import { useState } from "react";
import { subscribe } from "@/lib/shop/newsletter";
import { BTN } from "./ui";

/** A button that opens an email field: "tell me when I can buy this here". */
export function EmailField({
  product,
  label,
  soft,
  className = "",
}: {
  product: string;
  label: string;
  /** Full grey button instead of a small underlined one. */
  soft?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  if (state === "done") {
    return (
      <p role="status" className={`flex min-h-11 items-center justify-center text-center text-sm leading-5 ${className}`}>
        Thank you. We will email you.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        aria-label={`${product}: ${label}, notify me`}
        onClick={() => setOpen(true)}
        className={
          soft
            ? `${BTN.soon} min-h-[46px] w-full px-2 text-[15px] leading-5 ${className}`
            : `block min-h-11 w-full text-sm text-shop-ink underline underline-offset-2 ${className}`
        }
      >
        {label}
      </button>
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    const problem = await subscribe(new FormData(event.currentTarget), product);
    setError(problem ?? "");
    setState(problem ? "idle" : "done");
  }

  return (
    <form noValidate onSubmit={submit} className={soft ? className : `mt-2 mb-3 ${className}`}>
      <span className="flex h-[46px] overflow-hidden rounded-lg border border-shop-ink bg-white has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-shop-ink">
        <input
          type="email"
          name="email"
          autoFocus
          autoComplete="email"
          aria-label={`Email me when ${product} is on sale here`}
          aria-invalid={Boolean(error)}
          placeholder="Your email"
          className="min-w-0 flex-1 bg-transparent px-3 text-base text-shop-ink outline-none placeholder:text-shop-soft"
        />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button type="submit" aria-label="Notify me" disabled={state === "sending"} className="min-w-[46px] shrink-0 bg-shop-ink px-3 text-[15px] font-semibold text-white">
          {state === "sending" ? "…" : "OK"}
        </button>
      </span>
      {error && (
        <span role="alert" className="mt-1 block text-sm leading-5 text-shop-error">
          {error}
        </span>
      )}
    </form>
  );
}

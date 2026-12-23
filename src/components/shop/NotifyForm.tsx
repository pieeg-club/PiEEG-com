"use client";

import { useId, useState } from "react";
import { subscribe } from "@/lib/shop/newsletter";
import { BTN } from "./ui";

/** Always open, on the product page: one email when the product can be bought here. */
export function NotifyForm({ product, label }: { product: string; label: string }) {
  const id = useId();
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  if (state === "done") {
    return (
      <p role="status" className="rounded-[10px] bg-shop-signal p-4 text-[17px] leading-[25px] font-semibold">
        Done. We will write to you when {product} is ready.
      </p>
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setState("sending");
    const problem = await subscribe(new FormData(form), product);
    setError(problem ?? "");
    setState(problem ? "idle" : "done");
    if (problem) form.querySelector("input")?.focus();
  }

  return (
    <form noValidate onSubmit={submit}>
      <label htmlFor={id} className="block leading-[23px] font-semibold">
        {label}
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id={id}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Your email"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-[52px] min-w-0 flex-1 rounded-lg border-[1.5px] bg-white px-3.5 text-[17px] placeholder:text-shop-soft ${error ? "border-shop-error" : "border-shop-field"}`}
        />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button type="submit" disabled={state === "sending"} className={`${BTN.ink} h-[52px] shrink-0 px-5 text-base`}>
          {state === "sending" ? "Sending" : "Email me"}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm leading-5 text-shop-error">
          {error}
        </p>
      )}
      <p className="mt-2 text-sm leading-5 text-shop-soft">
        One email when it is ready. By sending it you agree to hear from PiEEG about {product}. Unsubscribe any time.
      </p>
    </form>
  );
}

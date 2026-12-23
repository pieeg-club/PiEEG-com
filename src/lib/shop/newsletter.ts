/** Sendy list of the store. */
export const SENDY_STORE_LIST_ID = "jsw5exWDIC1KbuAgvAoliQ";

/** Sends the fields "email" and "website" (a trap for robots). Returns what to tell the visitor when it fails. */
export async function subscribe(form: FormData, product: string): Promise<string | null> {
  const email = String(form.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter your email, for example name@university.edu";
  try {
    const response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, product, list: SENDY_STORE_LIST_ID, hp: String(form.get("website") ?? "") }),
    });
    return response.ok ? null : "That did not work. Please try again.";
  } catch {
    return "That did not work. Please try again.";
  }
}

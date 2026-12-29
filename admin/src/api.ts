const base = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

/** Forgets everything on screen and shows the sign-in page. */
export function signedOut() {
  for (const key of Object.keys(lastSeen)) delete lastSeen[key];
  window.dispatchEvent(new Event("signed-out"));
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** Calls the backend. A signed-out reply sends the person back to the sign-in page. */
export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  const isFile = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${base}/api/admin${path}`, {
      method,
      credentials: "include",
      headers: { "X-Admin-Request": "1", ...(body && !isFile ? { "Content-Type": "application/json" } : {}) },
      body: isFile ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Could not reach the server. Check that the backend is running.", 0);
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && path !== "/login") signedOut();
    throw new ApiError(json?.error ?? "Could not reach the backend. Check that it is running.", res.status, json?.fields);
  }
  return json as T;
}

/** The last lists shown, so coming back to a page is instant while fresh data loads. */
export const lastSeen: Record<string, unknown> = {};

/** Address of an uploaded file, or of a private screenshot. */
export const fileUrl = (path: string) => `${base}${path}`;

export const message = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

export const rupees = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export const causes: Record<string, string> = { ann: "Ann Daan", vastra: "Kapda Daan", gau: "Gau Sewa" };

export const website = (import.meta.env.VITE_WEBSITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Today's date in India, as 2026-12-29. */
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

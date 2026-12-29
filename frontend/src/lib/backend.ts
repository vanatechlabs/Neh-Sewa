import "server-only";
import type { NextRequest } from "next/server";
import { reply, sameOrigin } from "@/lib/api";

export const backendUrl = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/$/, "");

function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}

/** Largest form we pass on: a 3 MB screenshot plus the text fields. */
const MAX_BYTES = 3 * 1024 * 1024 + 256 * 1024;

/**
 * Passes a website form to the backend, which checks and stores it. When the backend cannot be
 * reached the form shows its WhatsApp fallback.
 */
export async function forwardForm(request: NextRequest, name: "contact" | "volunteer" | "donation") {
  if (!sameOrigin(request)) return reply({ ok: false, error: "spam" }, 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) {
    return reply({ ok: false, error: "file", fields: { screenshot: "fileSize" } }, 413);
  }
  try {
    const res = await fetch(`${backendUrl}/api/forms/${name}`, {
      method: "POST",
      headers: {
        "Content-Type": request.headers.get("content-type") ?? "application/json",
        "X-Internal-Key": process.env.INTERNAL_API_KEY ?? "",
        "X-Client-Ip": clientIp(request.headers),
      },
      body: await request.arrayBuffer(),
      signal: AbortSignal.timeout(20_000),
    });
    return reply(await res.json(), res.status);
  } catch (err) {
    console.error(`[forms] Could not reach the backend for "${name}":`, err);
    return reply({ ok: false, error: "server" }, 502);
  }
}

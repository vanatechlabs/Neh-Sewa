import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content";

/** The backend calls this when the admin changes something, so pages update at once. */
export function POST(request: Request) {
  const expected = Buffer.from(process.env.INTERNAL_API_KEY ?? "");
  const given = Buffer.from(request.headers.get("x-internal-key") ?? "");
  const open = expected.length === 0 && process.env.NODE_ENV !== "production";
  if (!open && !(expected.length > 0 && given.length === expected.length && timingSafeEqual(given, expected))) {
    return Response.json({ ok: false }, { status: 403 });
  }
  revalidateTag(CONTENT_TAG, { expire: 0 });
  return Response.json({ ok: true });
}

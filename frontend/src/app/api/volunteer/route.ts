import type { NextRequest } from "next/server";
import { forwardForm } from "@/lib/backend";

export function POST(request: NextRequest) {
  return forwardForm(request, "volunteer");
}

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Neh Seva: Small gifts. Real warmth.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The full logo (a PNG copy of /public/logo.webp). Read once at module scope.
const logoData = await readFile(join(process.cwd(), "public/brand/logo-full.png"), "base64");
const logoSrc = `data:image/png;base64,${logoData}`;

// Latin-only text below the logo, so no Devanagari font has to be bundled.
export default async function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
        background: "#FFFFFF",
        borderBottom: "14px solid #E8761E",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain <img> */}
      <img src={logoSrc} width={960} height={445} alt="" />
      <div style={{ fontSize: 44, fontWeight: 800, color: "#8C2F1B", letterSpacing: -1 }}>
        Small gifts. Real warmth.
      </div>
      <div style={{ fontSize: 22, color: "#5E4A3B" }}>
        A private seva initiative · Open accounts · Direct UPI
      </div>
    </div>,
    size,
  );
}

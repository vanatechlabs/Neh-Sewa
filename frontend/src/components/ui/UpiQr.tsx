"use client";

import { QRCodeSVG } from "qrcode.react";

/** A UPI QR code that opens any UPI app on the payee, with no amount filled in. */
export function UpiQr({ value, className }: { value: string; className?: string }) {
  return <QRCodeSVG value={value} size={96} level="M" marginSize={1} className={className} />;
}

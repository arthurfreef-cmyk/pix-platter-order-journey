import qrcode from "./vendor/qrcode.mjs";

/** Render a Pix copia e cola code as a QR image entirely in the browser. */
export function pixQrDataUrl(pixCode) {
  if (typeof pixCode !== "string" || !pixCode.trim()) return null;

  try {
  const qr = qrcode(0, "M");
  qr.addData(pixCode, "Byte");
  qr.make();

  // The QR library emits only SVG shapes, not the Pix text itself. A quiet
  // margin is required so payment apps can detect the edge of the symbol.
  const svg = qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  } catch {
    // An image failure must never prevent displaying the copyable payment code.
    return null;
  }
}

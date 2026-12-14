import qrcode from "./vendor/qrcode.mjs";

// Code 128 symbol widths (ISO/IEC 15417), indices 0–106. Code Set B
// uses printable ASCII; each symbol alternates bars and spaces.
const patterns = "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" ");

export function makeAssetReference(id, existing) {
  // Existing register creates a UUID before prepare(). Retain old codes on edit.
  const hex = id.replaceAll("-", "").toUpperCase();
  if (!/^[0-9A-F]{32}$/.test(hex)) throw new Error("Expected a UUID for a new asset.");
  const used = new Set(existing.map(value => String(value || "").toUpperCase()));
  for (let i = 0; i <= 20; i++) {
    const candidate = "MET-AST-" + hex.slice(i, i + 12);
    if (!used.has(candidate)) return candidate;
  }
  throw new Error("Could not allocate an unused asset reference.");
}

export function labelProblem(code) {
  if (typeof code !== "string" || !/^[\x20-\x7E]{1,24}$/.test(code) || code.trim() !== code)
    return "Reference must be 1–24 printable ASCII characters, without outer spaces.";
  return null;
}

export function code128Symbols(code) {
  const error = labelProblem(code);
  if (error) throw new Error(error);
  const values = Array.from(code, char => char.charCodeAt(0) - 32);
  const checksum = (104 + values.reduce((sum, value, index) => sum + value * (index + 1), 0)) % 103;
  return [104, ...values, checksum, 106];
}

export function barcodeShape(code) {
  let x = 10; // Code 128 requires a quiet zone of at least ten modules.
  const segments = [];
  for (const symbol of code128Symbols(code)) {
    Array.from(patterns[symbol], Number).forEach((width, index) => {
      if (index % 2 === 0) segments.push("M" + x + " 0h" + width + "v40h-" + width + "z");
      x += width;
    });
  }
  return { width: x + 10, path: segments.join("") };
}

export function qrShape(code) {
  const error = labelProblem(code);
  if (error) throw new Error(error);
  const qr = qrcode(0, "M");
  qr.addData(code, "Byte");
  qr.make();
  const count = qr.getModuleCount();
  const segments = [];
  for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) {
    if (qr.isDark(y, x)) segments.push("M" + (x + 4) + " " + (y + 4) + "h1v1h-1z");
  }
  return { width: count + 8, path: segments.join("") };
}

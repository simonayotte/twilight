export type Hex = `#${string}`;
type Rgb = [number, number, number];

const channels = (hex: Hex): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

const luminance = (hex: Hex) => {
  const [r, g, b] = channels(hex).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const wcag = (a: Hex, b: Hex) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// APCA 0.0.98G, returned as absolute Lc (0–108).
export const apca = (text: Hex, bg: Hex) => {
  const y = (hex: Hex) => {
    const [r, g, b] = channels(hex).map((c) => c ** 2.4);
    const v = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
    return v < 0.022 ? v + (0.022 - v) ** 1.414 : v;
  };
  const [t, b] = [y(text), y(bg)];
  const s = b > t ? (b ** 0.56 - t ** 0.57) * 1.14 : (b ** 0.65 - t ** 0.62) * 1.14;
  return Math.abs(s) < 0.1 ? 0 : (Math.abs(s) - 0.027) * 100;
};

const toOklab = ([r, g, b]: Rgb): Rgb => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827617615 * m - 0.808675766 * s,
  ];
};

export const oklab = (hex: Hex) => toOklab(channels(hex).map(linear) as Rgb);

export type Vision = "normal" | "deutan" | "protan";

// Machado et al. 2009, severity 1.0, applied in linear sRGB.
const cvd: Record<Exclude<Vision, "normal">, Rgb[]> = {
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
};

const seen = (hex: Hex, vision: Vision): Rgb => {
  const rgb = channels(hex).map(linear) as Rgb;
  if (vision === "normal") return toOklab(rgb);
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  return toOklab(cvd[vision].map(([x, y, z]) => clamp(x * rgb[0] + y * rgb[1] + z * rgb[2])) as Rgb);
};

// OKLab ΔE scaled ×100, so 1 ≈ just noticeable and 10 ≈ clearly different hues.
export const deltaE = (a: Hex, b: Hex, vision: Vision = "normal") => {
  const [x, y] = [seen(a, vision), seen(b, vision)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100;
};

export const oklch = (l: number, c: number, h: number): Hex => {
  const [a, b] = [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
  const lc = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mc = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const sc = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707854066 * sc,
  ].map((v) => {
    const s = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, s)) * 255).toString(16).padStart(2, "0");
  });
  return `#${rgb.join("")}`;
};

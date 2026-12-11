import { writeFileSync } from "node:fs";
import { oklch, wcag, type Hex } from "../src/color.ts";

const order = ["red", "green", "yellow", "blue", "magenta", "cyan"] as const;
type Accent = (typeof order)[number];

// Dark: [hue, chroma, lightness offset from the variant's base].
const dark: Record<Accent, [number, number, number]> = {
  red: [10, 0.14, -0.04],
  yellow: [62, 0.12, 0.04],
  green: [200, 0.07, -0.02],
  cyan: [248, 0.09, 0.06],
  blue: [262, 0.14, -0.04],
  magenta: [318, 0.13, 0.08],
};

// Light: [hue, chroma, minimum WCAG on the cream background]. Each accent is as light as that contrast allows.
const light: Record<Accent, [number, number, number]> = {
  red: [12, 0.158, 4.6],
  yellow: [50, 0.128, 4.6],
  green: [204, 0.08, 4.6],
  cyan: [250, 0.12, 6],
  blue: [264, 0.172, 4.6],
  magenta: [311, 0.17, 4.6],
};

const cream: Hex = "#f9f8f4";
const lightest = (h: number, c: number, min: number) => {
  let l = 0.75;
  while (wcag(oklch(l, c, h), cream) < min) l -= 0.002;
  return l;
};

type Variant = { bg: Hex; fg: Hex; dim: Hex; black: Hex; white: Hex; sel: Hex; accent: (n: Accent, lift: number) => Hex };

const darkAccent = (base: number) => (n: Accent, lift: number) => {
  const [h, c, o] = dark[n];
  return oklch(base + o + lift, c, h);
};
// Light brights repeat the normal accents: darkening them only muddies the palette.
const lightAccent = (n: Accent) => {
  const [h, c, min] = light[n];
  return oklch(lightest(h, c, min), c, h);
};

const variants: Record<string, Variant> = {
  "Twilight Night": { bg: oklch(0.205, 0.028, 274), fg: oklch(0.86, 0.045, 275), dim: oklch(0.55, 0.06, 274), black: oklch(0.33, 0.045, 274), white: oklch(0.67, 0.055, 275), sel: oklch(0.32, 0.05, 270), accent: darkAccent(0.74) },
  "Twilight":       { bg: oklch(0.261, 0.034, 274), fg: oklch(0.86, 0.045, 275), dim: oklch(0.58, 0.06, 274), black: oklch(0.38, 0.05, 274), white: oklch(0.67, 0.055, 275), sel: oklch(0.37, 0.055, 270), accent: darkAccent(0.75) },
  "Twilight Light": { bg: cream, fg: "#3b4261", dim: "#6b7394", black: "#3b4261", white: "#a9b1d6", sel: "#dcdad3", accent: lightAccent },
  "Twilight Paper": { bg: "#ffffff", fg: "#3b4261", dim: "#6b7394", black: "#3b4261", white: "#a9b1d6", sel: "#dcdad3", accent: lightAccent },
};

for (const [name, v] of Object.entries(variants)) {
  const accents = (lift: number) => order.map((n) => v.accent(n, lift));
  const pal = [v.black, ...accents(0), v.white, v.dim, ...accents(0.06), v.fg];
  writeFileSync(`rex/${name}`, [
    `# ${name}`,
    ...pal.map((c, i) => `palette = ${i}=${c}`),
    `background = ${v.bg}`, `foreground = ${v.fg}`, `cursor-color = ${v.fg}`, `cursor-text = ${v.bg}`,
    `selection-background = ${v.sel}`, `selection-foreground = ${v.fg}`, "",
  ].join("\n"));
}

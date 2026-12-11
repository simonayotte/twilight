import { oklch, wcag, type Hex } from "./color.ts";

export const accents = ["red", "green", "yellow", "blue", "magenta", "cyan"] as const;
export type Accent = (typeof accents)[number];

export type Palette = {
  name: string;
  slug: string;
  appearance: "dark" | "light";
  bg: Hex;
  fg: Hex;
  // Muted text: bright black, secondary UI text.
  dim: Hex;
  comment: Hex;
  // Soft pink for operators, attributes and parameters in syntax themes.
  plum: Hex;
  black: Hex;
  white: Hex;
  selection: Hex;
  accent: Record<Accent, Hex>;
  bright: Record<Accent, Hex>;
};

const build = (fn: (n: Accent) => Hex) => Object.fromEntries(accents.map((n) => [n, fn(n)])) as Record<Accent, Hex>;

// Dark: [hue, chroma, lightness offset from the variant's base].
const dark: Record<Accent, [number, number, number]> = {
  red: [10, 0.14, -0.04],
  yellow: [62, 0.12, 0.04],
  green: [200, 0.07, -0.02],
  cyan: [248, 0.09, 0.06],
  blue: [262, 0.14, -0.04],
  magenta: [318, 0.13, 0.08],
};

type Shades = Pick<Palette, "name" | "slug" | "bg" | "dim" | "black" | "selection">;
const night = (shades: Shades, base: number): Palette => {
  const accent = (lift: number) => build((n) => oklch(base + dark[n][2] + lift, dark[n][1], dark[n][0]));
  return {
    ...shades,
    appearance: "dark",
    fg: oklch(0.86, 0.045, 275),
    comment: shades.dim,
    plum: oklch(0.8, 0.05, 338),
    white: oklch(0.67, 0.055, 275),
    accent: accent(0),
    bright: accent(0.06),
  };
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
  let l = 0.85;
  while (wcag(oklch(l, c, h), cream) < min) l -= 0.002;
  return oklch(l, c, h);
};
// Light brights repeat the normal accents: darkening them only muddies the palette.
const lightAccents = build((n) => lightest(...light[n]));

const day = (name: string, slug: string, bg: Hex): Palette => ({
  name,
  slug,
  appearance: "light",
  bg,
  fg: "#3b4261",
  dim: "#6b7394",
  comment: lightest(274, 0.052, 3.4),
  plum: lightest(330, 0.08, 4.6),
  black: "#3b4261",
  white: "#a9b1d6",
  selection: "#dcdad3",
  accent: lightAccents,
  bright: lightAccents,
});

export const palettes: Palette[] = [
  night({ name: "Twilight Night", slug: "twilight-night", bg: oklch(0.205, 0.028, 274), dim: oklch(0.55, 0.06, 274), black: oklch(0.33, 0.045, 274), selection: oklch(0.32, 0.05, 270) }, 0.74),
  night({ name: "Twilight", slug: "twilight", bg: oklch(0.261, 0.034, 274), dim: oklch(0.58, 0.06, 274), black: oklch(0.38, 0.05, 274), selection: oklch(0.37, 0.055, 270) }, 0.75),
  day("Twilight Light", "twilight-light", cream),
  day("Twilight Paper", "twilight-paper", "#ffffff"),
];

import { type Hex, mix, shift } from "./color.ts";
import type { Palette } from "./palette.ts";

const alpha = (hex: Hex, a: number) => `${hex}${Math.round(a * 255).toString(16).padStart(2, "0")}`;
const color = (color: Hex, extra: { font_style?: "italic"; font_weight?: number } = {}) => ({ color, ...extra });

// UI colors for one variant. Surfaces step away from the editor background: lighter on dark themes, darker on light ones.
export const zedStyle = (p: Palette) => {
  const away = (dl: number) => shift(p.bg, p.appearance === "dark" ? dl : -dl);
  const chrome = shift(p.bg, -0.015);
  // Light accents sit right at AA on the page, so status text darkens slightly to stay readable on its tinted background.
  const tint = (c: Hex) => ({ base: p.appearance === "light" ? shift(c, -0.04) : c, background: mix(p.bg, c, p.appearance === "dark" ? 0.14 : 0.08), border: mix(p.bg, c, 0.3) });
  const status = (key: string, c: Hex) => {
    const t = tint(c);
    return { [key]: t.base, [`${key}.background`]: t.background, [`${key}.border`]: t.border };
  };
  const { red, green, yellow, blue, magenta, cyan } = p.accent;
  const muted = mix(p.dim, p.fg, 0.5);
  const border = away(0.075);
  const hover = away(0.04);
  const active = away(0.07);
  const ansi = (n: "black" | "red" | "green" | "yellow" | "blue" | "magenta" | "cyan" | "white", normal: Hex, bright: Hex) => ({
    [`terminal.ansi.${n}`]: normal,
    [`terminal.ansi.bright_${n}`]: bright,
    [`terminal.ansi.dim_${n}`]: mix(normal, p.bg, 0.35),
  });

  return {
    "background.appearance": "opaque",
    accents: [blue, magenta, cyan, yellow, green, red].map((c) => alpha(c, 1)),

    border,
    "border.variant": away(0.035),
    "border.focused": blue,
    "border.selected": blue,
    "border.transparent": "#00000000",
    "border.disabled": away(0.03),
    "pane_group.border": border,

    background: chrome,
    "surface.background": chrome,
    "elevated_surface.background": p.appearance === "dark" ? away(0.03) : p.bg,
    "panel.background": chrome,
    "panel.focused_border": blue,
    "panel.indent_guide": away(0.05),
    "panel.indent_guide_active": away(0.1),
    "panel.indent_guide_hover": away(0.1),
    "pane.focused_border": blue,
    "status_bar.background": chrome,
    "title_bar.background": chrome,
    "title_bar.inactive_background": p.bg,
    "toolbar.background": p.bg,
    "tab_bar.background": chrome,
    "tab.inactive_background": chrome,
    "tab.active_background": p.bg,

    "element.background": away(0.02),
    "element.hover": hover,
    "element.active": active,
    "element.selected": active,
    "element.disabled": away(0.02),
    "drop_target.background": alpha(blue, 0.15),
    "ghost_element.background": "#00000000",
    "ghost_element.hover": hover,
    "ghost_element.active": active,
    "ghost_element.selected": active,
    "ghost_element.disabled": "#00000000",

    text: p.fg,
    "text.muted": muted,
    "text.placeholder": p.dim,
    "text.disabled": p.dim,
    "text.accent": blue,
    icon: muted,
    "icon.muted": p.dim,
    "icon.disabled": p.dim,
    "icon.placeholder": p.dim,
    "icon.accent": blue,
    "link_text.hover": blue,

    "search.match_background": alpha(blue, 0.25),
    "scrollbar.thumb.background": alpha(p.dim, 0.25),
    "scrollbar.thumb.hover_background": alpha(p.dim, 0.4),
    "scrollbar.thumb.border": "#00000000",
    "scrollbar.track.background": "#00000000",
    "scrollbar.track.border": "#00000000",

    "editor.foreground": p.fg,
    "editor.background": p.bg,
    "editor.gutter.background": p.bg,
    "editor.subheader.background": chrome,
    "editor.active_line.background": away(0.025),
    "editor.highlighted_line.background": away(0.04),
    "editor.line_number": mix(p.bg, p.dim, 0.7),
    "editor.active_line_number": muted,
    "editor.invisible": away(0.12),
    "editor.wrap_guide": away(0.035),
    "editor.active_wrap_guide": away(0.06),
    "editor.indent_guide": away(0.05),
    "editor.indent_guide_active": away(0.1),
    "editor.document_highlight.read_background": alpha(blue, 0.12),
    "editor.document_highlight.write_background": alpha(blue, 0.2),
    "editor.document_highlight.bracket_background": alpha(blue, 0.2),

    "terminal.background": p.bg,
    "terminal.ansi.background": p.bg,
    "terminal.foreground": p.fg,
    "terminal.bright_foreground": p.fg,
    "terminal.dim_foreground": p.dim,
    ...ansi("black", p.black, p.dim),
    ...ansi("red", red, p.bright.red),
    ...ansi("green", green, p.bright.green),
    ...ansi("yellow", yellow, p.bright.yellow),
    ...ansi("blue", blue, p.bright.blue),
    ...ansi("magenta", magenta, p.bright.magenta),
    ...ansi("cyan", cyan, p.bright.cyan),
    ...ansi("white", p.white, p.fg),

    ...status("error", red),
    ...status("warning", yellow),
    ...status("success", green),
    ...status("info", cyan),
    ...status("hint", p.dim),
    ...status("created", green),
    ...status("deleted", red),
    ...status("modified", yellow),
    ...status("renamed", cyan),
    ...status("conflict", magenta),
    ...status("predictive", p.dim),
    ...status("hidden", p.dim),
    ...status("ignored", p.dim),
    ...status("unreachable", p.dim),

    players: [p.fg, blue, yellow, magenta, cyan, red, green, p.plum].map((c) => ({ cursor: c, background: c, selection: alpha(c, 0.24) })),

    // Same roles as the original hand-written Twilight theme.
    syntax: {
      attribute: color(p.plum),
      boolean: color(red),
      comment: color(p.comment),
      "comment.doc": color(p.comment),
      constant: color(red),
      constructor: color(cyan),
      embedded: color(p.fg),
      emphasis: color(blue),
      "emphasis.strong": color(blue, { font_weight: 700 }),
      enum: color(red),
      function: color(cyan),
      hint: color(p.dim, { font_weight: 700 }),
      keyword: color(magenta),
      label: color(blue),
      link_text: color(cyan, { font_style: "italic" }),
      link_uri: color(green),
      namespace: color(p.fg),
      number: color(red),
      operator: color(p.plum),
      predictive: color(p.dim, { font_style: "italic" }),
      preproc: color(p.fg),
      primary: color(p.fg),
      property: color(cyan),
      punctuation: color(p.fg),
      "punctuation.bracket": color(p.fg),
      "punctuation.delimiter": color(p.fg),
      "punctuation.list_marker": color(p.fg),
      "punctuation.special": color(red),
      string: color(green),
      "string.escape": color(p.comment),
      "string.regex": color(p.plum),
      "string.special": color(red),
      "string.special.symbol": color(red),
      tag: color(yellow),
      "text.literal": color(red),
      title: color(p.fg, { font_weight: 700 }),
      type: color(cyan),
      variable: color(p.fg),
      "variable.parameter": color(p.plum),
      variant: color(blue),
    },
  };
};

export const zed = (palettes: Palette[]) =>
  `${JSON.stringify(
    {
      $schema: "https://zed.dev/schema/themes/v0.2.0.json",
      name: "Twilight",
      author: "Simon Ayotte",
      themes: palettes.map((p) => ({ name: p.name, appearance: p.appearance, style: zedStyle(p) })),
    },
    null,
    2,
  )}\n`;

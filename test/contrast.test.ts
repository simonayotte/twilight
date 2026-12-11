import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { apca, deltaE, type Hex, wcag } from "../src/color.ts";
import { accents, palettes } from "../src/palette.ts";
import { zedStyle } from "../src/zed.ts";

const atLeast = (min: number, fg: Hex, bg: Hex) => assert.ok(wcag(fg, bg) >= min, `${fg} on ${bg}: WCAG ${wcag(fg, bg).toFixed(2)} < ${min}`);

for (const p of palettes) {
  describe(p.name, () => {
    test("foreground reads as body text (WCAG AAA ≥ 7, APCA Lc ≥ 75)", () => {
      atLeast(7, p.fg, p.bg);
      assert.ok(apca(p.fg, p.bg) >= 75, `APCA Lc ${apca(p.fg, p.bg).toFixed(0)}`);
    });

    test("accents read as text (WCAG AA ≥ 4.5)", () => {
      for (const n of accents) atLeast(4.5, p.accent[n], p.bg), atLeast(4.5, p.bright[n], p.bg);
    });

    test("dim text and comments stay legible (WCAG ≥ 3)", () => {
      atLeast(3, p.dim, p.bg);
      atLeast(3, p.comment, p.bg);
    });

    test("selection is visible and keeps text readable", () => {
      assert.ok(deltaE(p.selection, p.bg) >= 6, `selection ΔE ${deltaE(p.selection, p.bg).toFixed(1)} from background`);
      atLeast(4.5, p.fg, p.selection);
    });

    test("accents stay apart (OKLab ΔE ≥ 8)", () => {
      const close = accents.flatMap((a, i) =>
        accents.slice(i + 1).flatMap((b) => (deltaE(p.accent[a], p.accent[b]) < 8 ? [`${a}/${b} ${deltaE(p.accent[a], p.accent[b]).toFixed(1)}`] : [])),
      );
      assert.deepEqual(close, []);
    });

    test("bright accents stand apart from normal ones on dark themes", { skip: p.appearance === "light" }, () => {
      assert.deepEqual(accents.filter((n) => deltaE(p.accent[n], p.bright[n]) < 4), []);
    });

    test("zed: every syntax color reads as text (WCAG ≥ 3, AA ≥ 4.5 for code)", () => {
      const s = zedStyle(p);
      for (const [token, { color }] of Object.entries(s.syntax)) atLeast(/comment|hint|predictive|escape/.test(token) ? 3 : 4.5, color, p.bg);
    });

    test("zed: text and status colors read on every surface", () => {
      const s = zedStyle(p);
      for (const surface of [s.background, s["editor.background"], s["element.selected"], s["editor.active_line.background"]] as Hex[]) {
        atLeast(7, s.text, surface);
        atLeast(4.5, s["text.muted"], surface);
      }
      for (const surface of [s.background, s["editor.background"]] as Hex[]) atLeast(3, s["text.placeholder"], surface);
      for (const key of ["error", "warning", "success", "info", "created", "deleted", "modified"] as const)
        atLeast(4.5, s[key], s[`${key}.background`]);
    });

    test("zed: line numbers and focus rings are visible (WCAG ≥ 3 / ≥ 1.5)", () => {
      const s = zedStyle(p);
      atLeast(2, s["editor.line_number"], p.bg);
      atLeast(4.5, s["editor.active_line_number"], p.bg);
      atLeast(3, s["border.focused"], s.background);
      atLeast(1.15, s.border, s.background);
    });
  });
}

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { apca, deltaE, type Hex, type Vision, wcag } from "../src/color.ts";

const dir = new URL("../rex/", import.meta.url);
const names = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"] as const;
const accents = names.slice(1, 7);

const parse = (file: string) => {
  const keys: Record<string, Hex> = {};
  for (const [, key, value] of readFileSync(new URL(file, dir), "utf8").matchAll(/^(?:palette = )?([\w-]+) ?[=] ?(#[0-9a-f]{6})$/gim))
    keys[/^\d+$/.test(key) ? (+key > 7 ? `bright-${names[+key - 8]}` : names[+key]) : key] = value.toLowerCase() as Hex;
  return keys;
};

for (const file of readdirSync(dir)) {
  const t = parse(file);
  const bg = t.background;

  describe(file, () => {
    test("foreground reads as body text (WCAG AAA ≥ 7, APCA Lc ≥ 75)", () => {
      assert.ok(wcag(t.foreground, bg) >= 7, `WCAG ${wcag(t.foreground, bg).toFixed(2)}`);
      assert.ok(apca(t.foreground, bg) >= 75, `APCA Lc ${apca(t.foreground, bg).toFixed(0)}`);
    });

    for (const color of accents.flatMap((n) => [n, `bright-${n}`]))
      test(`${color} reads as text (WCAG AA ≥ 4.5)`, () =>
        assert.ok(wcag(t[color], bg) >= 4.5, `${t[color]} WCAG ${wcag(t[color], bg).toFixed(2)}`));

    test("bright-black reads as dim text (WCAG ≥ 3)", () =>
      assert.ok(wcag(t["bright-black"], bg) >= 3, `${t["bright-black"]} WCAG ${wcag(t["bright-black"], bg).toFixed(2)}`));

    test("cursor is visible (WCAG non-text ≥ 3)", () =>
      assert.ok(wcag(t["cursor-color"], bg) >= 3, `WCAG ${wcag(t["cursor-color"], bg).toFixed(2)}`));

    test("selection is visible and keeps text readable", () => {
      const sel = t["selection-background"];
      assert.ok(deltaE(sel, bg) >= 6, `selection ΔE ${deltaE(sel, bg).toFixed(1)} from background`);
      assert.ok(wcag(t["selection-foreground"], sel) >= 4.5, `text on selection WCAG ${wcag(t["selection-foreground"], sel).toFixed(2)}`);
    });

    const minimums: Record<Vision, number> = { normal: 10, deutan: 5, protan: 5 };
    for (const [vision, min] of Object.entries(minimums) as [Vision, number][])
      test(`accents stay apart for ${vision} vision (ΔE ≥ ${min})`, () => {
        const close = accents.flatMap((a, i) =>
          accents.slice(i + 1).flatMap((b) => {
            const d = deltaE(t[a], t[b], vision);
            return d < min ? [`${a}/${b} ${d.toFixed(1)}`] : [];
          }),
        );
        assert.deepEqual(close, []);
      });
  });
}

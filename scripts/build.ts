import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { ghostty } from "../src/ghostty.ts";
import { palettes } from "../src/palette.ts";
import { zed } from "../src/zed.ts";

rmSync("themes", { recursive: true, force: true });
mkdirSync("themes/ghostty", { recursive: true });
mkdirSync("themes/zed", { recursive: true });
for (const p of palettes) writeFileSync(`themes/ghostty/${p.name}`, ghostty(p));
writeFileSync("themes/zed/twilight.json", zed(palettes));

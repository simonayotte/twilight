# Twilight

Calm, blue-grey themes for terminals and editors, in four variants:

![Twilight](assets/twilight.png)

![Twilight Paper](assets/twilight-paper.png)

| Variant | Appearance | Background |
|---|---|---|
| Twilight Night | dark, deeper | `#131624` |
| Twilight | dark | `#1f2335` |
| Twilight Light | light, warm cream | `#f9f8f4` |
| Twilight Paper | light, white | `#ffffff` |

Body text meets WCAG AAA on every variant, and every accent meets WCAG AA. The tests in `test/` check this, along with the Zed UI and syntax colors.

## Install

### Ghostty

Copy the files in `themes/ghostty/` to `~/.config/ghostty/themes/`, then in your config:

```
theme = dark:Twilight,light:Twilight Light
```

### Rex

Rex reads the same files as Ghostty:

```sh
rex do client.theme.import path="$PWD/themes/ghostty/Twilight Night"
```

### Zed

Copy `themes/zed/twilight.json` to `~/.config/zed/themes/`, then in `settings.json`:

```json
"theme": {
  "mode": "system",
  "dark": "Twilight",
  "light": "Twilight Light"
}
```

## Development

The palette lives in `src/palette.ts`, defined in OKLCH. Each app's theme is generated from it.

```sh
npm run build   # regenerate themes/
npm test        # contrast and palette checks
```

Needs Node 23.6 or newer, which runs TypeScript directly.

## License

MIT

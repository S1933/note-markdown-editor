# Note Markdown Editor

A simple markdown note-taking extension in the Firefox sidebar, with **Obsidian-style live preview**: syntax markers are hidden and the rendered output is shown inline. The raw syntax reappears on the line being edited.

## Features

- Live preview markdown editing (inline rendering, markers hidden except on the active line).
- Powered by [CodeMirror 6](https://codemirror.net/) (same engine as Obsidian) + a custom decoration plugin.
- Single persistent note saved to `browser.storage.local` (400 ms debounce).
- Cross-window sync via `storage.onChanged`.
- Light theme (forced).
- Formatting toolbar: bold, strikethrough, highlight, link, bullet list, checkbox.
- Keyboard shortcuts: `Ctrl+B` (bold), `Ctrl+H` (highlight), `Ctrl+K` (link), `Ctrl+L` (bullet list), `Ctrl+Shift+X` (strikethrough), `Ctrl+Shift+C` (checkbox).
- Built with [esbuild](https://esbuild.github.io/): `src/` -> `sidebar/editor.bundle.js` (IIFE, MV3 CSP-safe).

## Prerequisites

- Node.js 18+
- Firefox (default path: `/Applications/Firefox.app`)
- `npm install` (installs `web-ext`, `esbuild`, and CodeMirror 6 packages)

## Development

```bash
npm install
npm run build:js      # initial editor build
npm run dev           # watch esbuild + web-ext run (launches Firefox, auto-reload)
```

Alternatively, in two terminals:

```bash
npm run watch:js      # terminal 1: auto-rebuild editor.bundle.js
npm run run           # terminal 2: launch Firefox with the extension
```

To open the panel: **View > Sidebar > Note Markdown Editor**.

Editing a `src/*.js` file -> esbuild rebuilds -> `web-ext` detects the change in `sidebar/editor.bundle.js` -> reloads the extension. Editing `sidebar/sidebar.{html,css,js}` -> direct reload.

## Scripts

| Script | Purpose |
|---|---|
| `npm run build:js` | esbuild `src/editor.js` -> `sidebar/editor.bundle.js` |
| `npm run watch:js` | esbuild watch (incremental rebuild) |
| `npm run run` | Launch Firefox with the extension + auto-reload |
| `npm run dev` | `watch:js` + `run` in parallel |
| `npm run lint` | Validate manifest and AMO best practices |
| `npm run build` | Build JS + produce the `.zip` for addons.mozilla.org |

## Structure

```
.
├── manifest.json          # Manifest V3 (Firefox sidebar_action)
├── sidebar/
│   ├── sidebar.html       # UI: toolbar + #editor mount
│   ├── sidebar.css        # Light theme, .md-* styles (inline rendering)
│   ├── sidebar.js         # Storage local + editor init + toolbar wiring
│   └── editor.bundle.js   # Build output (IIFE) - loaded by sidebar.html
├── src/                   # Editor source (ESM, bundled by esbuild)
│   ├── editor.js          # createEditor(): CM6 + extensions + keymap
│   ├── live-preview.js    # Decoration plugin (hides markers, inline rendering)
│   ├── theme.js           # CM6 theme (light)
│   ├── commands.js        # Toolbar commands (bold, link, list, checkbox, etc.)
│   └── highlight-extension.js  # Lezer extension for ==highlight== syntax
├── build.mjs              # esbuild config
├── icons/                 # Placeholder PNG (16/32/48)
├── tools/gen-icons.js     # Icon generator (pure Node)
└── package.json
```

## Markdown elements rendered in live preview

- Headings `#` to `######`
- **bold** `**...**`, *italic* `*...*`, ~~strikethrough~~ `~~...~~`
- ==highlight== `==...==`
- `inline code` `` `...` ``
- Fenced code blocks
- Lists `-` / `1.`
- Checkboxes `- [ ]` / `- [x]` (rendered as clickable checkboxes)
- Blockquotes `>`
- Links `[text](url)` (rendered as clickable links)
- Horizontal rules `---`

On the line containing the cursor, the raw syntax remains visible (Obsidian behavior).

## Regenerate icons

```bash
node tools/gen-icons.js
```

## Publishing

```bash
npm run build
```

The `.zip` is produced in `web-ext-artifacts/`. Upload to <https://addons.mozilla.org/developers/>.

## Current limitations

- Single note (no list/tabs).
- No file export/import.
- Syntax highlighting inside fenced code blocks: disabled by default (can be added via `@codemirror/language-data`).
- Placeholder icons (to be replaced).

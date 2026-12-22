# Antigravity File Cards

[![Built with Google Antigravity](https://img.shields.io/badge/Built%20with-Google%20Antigravity-4285F4?logo=google&logoColor=white)](https://antigravity.google/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) | [简体中文](./README.zh-CN.md)

An **MCP App** plugin for **Google Antigravity** that renders interactive file cards inline in chat results — giving you one-click buttons to **reveal files directly in Windows File Explorer / macOS Finder / Linux file manager** or **open preview**, instead of being forced into Antigravity's built-in diff view every time.

## Why?

When Antigravity creates or modifies files (Markdown reports, docs, scripts, source files), clicking normal file links opens Antigravity's built-in diff/code preview. Often you just want to jump straight to the file in **Windows File Explorer** or **macOS Finder** to send it, inspect it externally, or open its folder.

**File Cards** solves this natively using Antigravity's **MCP Apps** (`text/html;profile=mcp-app`) + a lightweight bundled global rule:

- **Inline Interactive File Cards**: Renders sleek, theme-aware (light & dark) file cards right inside the conversation.
- **One-Click Reveal in File Explorer / Finder**:
  - **Windows**: `explorer.exe /select,"<file>"` (highlights the exact file)
  - **macOS**: `open -R "<file>"`
  - **Linux**: `xdg-open "<parent-dir>"`
- **One-Click Open Preview**: Opens the file in Antigravity's side pane (`com.google.antigravity/toggle-aux-pane`), with automatic fallback to the OS default app when needed.
- **Zero-Dependency Install**: Pre-bundled `dist/server.mjs` and `dist/app.html` — just clone and use, no `npm install` required (only requires Node.js 18+).
- **Automatic Trigger via Bundled Rule**: Includes `rules/AGENTS.md` so Antigravity automatically displays file cards whenever it creates or edits key deliverable files.

## Requirements

- [Google Antigravity](https://antigravity.google/) (Desktop App / IDE / CLI)
- [Node.js](https://nodejs.org/) v18+

## Installation (Zero-Dependency)

Clone this repository directly into your Antigravity global plugins directory:

### Windows (PowerShell)

```powershell
git clone https://github.com/lishi-J/antigravity-file-cards.git "$env:USERPROFILE\.gemini\config\plugins\file-cards"
```

### macOS / Linux

```bash
git clone https://github.com/lishi-J/antigravity-file-cards.git ~/.gemini/config/plugins/file-cards
```

Antigravity discovers new plugins automatically on the next turn (restart the Antigravity desktop app if you also want it to appear immediately in the **Plugins → Installed** UI list).

## Usage

Once installed, the plugin works automatically:

1. Ask Antigravity to create, edit, or generate any report, document, script, or code file.
2. When Antigravity finishes, it automatically calls `show_file_cards` and renders interactive cards inline in the response.
3. Click:
   - **打开所在文件夹 (Reveal in Folder)** to highlight the file in Windows File Explorer / Finder.
   - **打开预览 (Open Preview)** to open the file in Antigravity's side pane preview.

You can also ask manually at any time:
- *"Show file cards for README.md and package.json"*
- *"List the files we just modified as file cards"*

## Project Structure

```text
file-cards/
├── plugin.json          # Antigravity plugin manifest
├── mcp_config.json      # MCP server entry pointing to dist/server.mjs
├── rules/
│   └── AGENTS.md        # Global rule instructing Antigravity when to show cards
├── assets/
│   └── logo.svg         # Plugin icon
├── dist/
│   ├── server.mjs       # Pre-bundled zero-dependency MCP server
│   └── app.html         # Pre-bundled single-file MCP App UI
├── server.mjs           # MCP server source
├── ui-src/
│   ├── app.js           # MCP App frontend logic (@modelcontextprotocol/ext-apps)
│   └── template.html    # HTML & theme-aware CSS template
└── build-ui.mjs         # esbuild bundler for both UI and server
```

## Development / Customizing

If you want to customize button labels, styles, or behavior:

```bash
npm install
npm run build:ui
```

`npm run build:ui` rebuilds both `dist/app.html` and `dist/server.mjs`.

## License

[MIT](./LICENSE) © 2026 lishi-J

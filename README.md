<div align="center">

<img src="assets/logo.svg" width="96" height="96" alt="Antigravity File Cards Logo">

# Antigravity File Cards

**An MCP App plugin for Google Antigravity that renders inline interactive file cards with one-click Reveal in Explorer / Finder and Open Preview.**

[![Google Antigravity](https://img.shields.io/badge/Google%20Antigravity-Plugin-4285F4?style=flat-square&logo=google&logoColor=white)](https://antigravity.google)
[![AGY MCP App](https://img.shields.io/badge/AGY-MCP%20App%20%2B%20Rule-818cf8?style=flat-square)](https://antigravity.google/docs/plugins)
[![License: MIT](https://img.shields.io/badge/License-MIT-34d399?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Install](https://img.shields.io/badge/Install-Zero%20Dependencies-ec4899?style=flat-square)](#installation)
[![Version](https://img.shields.io/badge/Version-1.0.0-6366f1?style=flat-square)](plugin.json)

**English** · [简体中文](README.zh-CN.md)

</div>

---

## Overview

When **Google Antigravity** creates or modifies deliverables (Markdown reports, scripts, documents, source files), clicking regular file links opens Antigravity's built-in diff or code viewer. Often you simply want to jump straight to the file in **Windows File Explorer**, **macOS Finder**, or your **Linux file manager** to send, inspect, or open its folder.

**Antigravity File Cards** (`file-cards`) solves this natively using Antigravity's **MCP Apps** (`text/html;profile=mcp-app`) and a bundled global rule (`rules/AGENTS.md`) — rendering sleek, theme-aware interactive cards right inside chat responses.

## Features

- **Inline Interactive File Cards**: Renders clean, light/dark theme-aware file cards directly in Antigravity chat results via `show_file_cards`.
- **One-Click Reveal in File Explorer / Finder**: Highlights the exact file in your native OS file manager.
- **One-Click Open Preview**: Opens the file in Antigravity's side pane (`com.google.antigravity/toggle-aux-pane`), with automatic fallback to the OS default app when needed.
- **Automatic Trigger via Bundled Rule**: Ships with `rules/AGENTS.md` so Antigravity automatically displays file cards whenever key deliverable files are created, modified, or located.
- **Zero-Dependency Install**: Pre-bundled `dist/server.mjs` and single-file `dist/app.html` — install and use immediately without running `npm install`.

## Cross-Platform Behavior

| Platform | Reveal in Folder Action | Preview Action |
| :--- | :--- | :--- |
| **Windows** | `explorer.exe /select,"<file>"` (highlights exact file) | Antigravity side pane preview (fallback: OS default app) |
| **macOS** | `open -R "<file>"` (reveals exact file in Finder) | Antigravity side pane preview (fallback: OS default app) |
| **Linux** | `xdg-open "<parent-dir>"` (opens containing folder) | Antigravity side pane preview (fallback: OS default app) |

## Installation

> Requires **Google Antigravity** (Desktop App / IDE / CLI) and **Node.js >= 18**.

### Option 1: Antigravity CLI (Recommended)

```bash
agy plugin install https://github.com/lishi-J/antigravity-file-cards
```

### Option 2: Manual Git Clone (Zero-Dependency)

**Windows (PowerShell):**

```powershell
git clone https://github.com/lishi-J/antigravity-file-cards.git "$env:USERPROFILE\.gemini\config\plugins\file-cards"
```

**macOS / Linux:**

```bash
git clone https://github.com/lishi-J/antigravity-file-cards.git ~/.gemini/config/plugins/file-cards
```

Antigravity discovers newly installed plugins automatically on the next turn. Restart the desktop app if you want it to appear immediately under **Customizations → Plugins**.

## Usage

Once installed, **File Cards** works automatically:

1. Ask Antigravity to create, edit, or generate any report, document, script, or source file.
2. At the end of the task, Antigravity automatically invokes `show_file_cards` to render inline file cards.
3. Click:
   - **Reveal in Folder（打开所在文件夹）** — jump straight to the file in File Explorer / Finder.
   - **Open Preview（打开预览）** — open the file in Antigravity's side pane preview.

You can also trigger it manually at any time:

- *"Show file cards for `README.md` and `package.json`"*
- *"List the files we just modified as clickable file cards"*

## Project Structure

```text
file-cards/
├── plugin.json          # Antigravity plugin manifest
├── mcp_config.json      # MCP server entry pointing to dist/server.mjs
├── rules/
│   └── AGENTS.md        # Bundled rule instructing Antigravity when to show cards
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

## Development & Customizing

If you want to tweak button labels, card styles, or server behavior:

```bash
npm install
npm run build:ui
```

`npm run build:ui` rebuilds both `dist/app.html` and `dist/server.mjs`.

## Uninstall

```bash
agy plugin disable file-cards
agy plugin uninstall file-cards
```

## License

This project is licensed under the **[MIT License](LICENSE)** — see the [LICENSE](LICENSE) file for details.

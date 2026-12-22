<div align="center">
  <img src="assets/logo.svg" width="96" height="96" alt="Antigravity File Cards Logo" />
  <h1>Antigravity File Cards</h1>
  <p><strong>Inline interactive file cards for Google Antigravity — one-click Reveal in File Explorer / Finder and Preview.</strong></p>

  <p>
    <a href="https://antigravity.google/"><img src="https://img.shields.io/badge/Google%20Antigravity-Plugin-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google Antigravity Plugin" /></a>
    <img src="https://img.shields.io/badge/AGY-MCP%20App-6366F1?style=flat-square" alt="AGY MCP App" />
    <img src="https://img.shields.io/badge/Version-1.1.0-0EA5E9?style=flat-square" alt="Version 1.1.0" />
    <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 18+" />
    <img src="https://img.shields.io/badge/Dependencies-Zero-F59E0B?style=flat-square" alt="Zero Dependencies" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="License: MIT" /></a>
  </p>

  <p><strong>English</strong> · <a href="README.zh-CN.md">简体中文</a></p>
</div>

## Overview

When Google Antigravity creates or modifies files (reports, docs, scripts, source files), clicking normal file links opens Antigravity's built-in diff/code preview. **Antigravity File Cards** is a lightweight **MCP App** plugin that renders clean, single-row interactive file cards directly in chat results so you can jump straight to your OS file manager or open a preview in one click.

## Features

- **Clean Single-Row Inline Cards**: Automatically matches Antigravity's light and dark themes with zero clutter and no pop-up toasts.
- **Auto Bilingual UI (`zh` / `en`)**: Automatically follows Antigravity's host locale (`打开所在文件夹 / 打开预览` in Chinese, `Reveal in Folder / Preview` in English).
- **One-Click Reveal in File Manager**: Highlights the exact file in Windows File Explorer (`explorer.exe /select`), macOS Finder (`open -R`), or Linux file manager (`xdg-open`).
- **Quick Filename & Copy Actions**: Click the filename directly to open preview, or hover to reveal a subtle one-click copy-path icon.
- **Missing File Handling**: Detects moved or deleted files in older chats, shows a subtle `Moved` badge, and falls back to opening the parent folder.
- **Zero-Dependency Install**: Pre-bundled `dist/server.mjs` and `dist/app.html` — just clone and use with Node.js 18+, no `npm install` needed.
- **Automatic Trigger via Bundled Rule**: Includes `rules/AGENTS.md` so Antigravity renders file cards automatically whenever key deliverable files are created or modified.

## Platform Support

| Platform | Reveal in Folder | Open Preview | Requirements |
| :--- | :--- | :--- | :--- |
| **Windows** | `explorer.exe /select,"<file>"` | Antigravity side pane (fallback: default app) | Node.js 18+ |
| **macOS** | `open -R "<file>"` | Antigravity side pane (fallback: default app) | Node.js 18+ |
| **Linux** | `xdg-open "<parent-dir>"` | Antigravity side pane (fallback: default app) | Node.js 18+ |

## Installation & Quick Start

Clone directly into your Antigravity global plugins directory:

### Windows (PowerShell)

```powershell
git clone https://github.com/lishi-J/antigravity-file-cards.git "$env:USERPROFILE\.gemini\config\plugins\file-cards"
```

### macOS / Linux

```bash
git clone https://github.com/lishi-J/antigravity-file-cards.git ~/.gemini/config/plugins/file-cards
```

Antigravity automatically discovers and loads the plugin on the next turn (restart the desktop app if you want it to appear immediately in **Plugins → Installed**).

### Quick Usage

- Normal workflow: ask Antigravity to generate or modify any report, doc, script, or code file — interactive file cards appear automatically at the end of the reply.
- Manual trigger: ask *"Show file cards for README.md and package.json"* at any time.

### Development / Customizing

```bash
npm install
npm run build:ui
```

`npm run build:ui` rebuilds both `dist/app.html` and `dist/server.mjs`.

## Project Structure

```text
file-cards/
├── plugin.json          # Antigravity plugin manifest
├── mcp_config.json      # MCP server entry (dist/server.mjs)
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

## Uninstall

Disable or uninstall from Antigravity's **Plugins → Installed** page, or remove the plugin folder directly:

```powershell
# Windows (PowerShell)
Remove-Item -Recurse -Force "$env:USERPROFILE\.gemini\config\plugins\file-cards"
```

```bash
# macOS / Linux
rm -rf ~/.gemini/config/plugins/file-cards
```

## License

[MIT](LICENSE) © 2026 lishi-J

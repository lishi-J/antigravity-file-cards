<div align="center">
  <img src="assets/logo.svg" width="96" height="96" alt="Antigravity File Cards Logo" />
  <h1>Antigravity File Cards（文件快捷卡片插件）</h1>
  <p><strong>在 Google Antigravity 对话结果中内嵌交互式文件卡片，一键打开文件资源管理器或预览。</strong></p>

  <p>
    <a href="https://antigravity.google/"><img src="https://img.shields.io/badge/Google%20Antigravity-Plugin-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google Antigravity Plugin" /></a>
    <img src="https://img.shields.io/badge/AGY-MCP%20App-6366F1?style=flat-square" alt="AGY MCP App" />
    <img src="https://img.shields.io/badge/Version-1.1.0-0EA5E9?style=flat-square" alt="Version 1.1.0" />
    <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 18+" />
    <img src="https://img.shields.io/badge/Dependencies-Zero-F59E0B?style=flat-square" alt="Zero Dependencies" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="License: MIT" /></a>
  </p>

  <p><a href="README.md">English</a> · <strong>简体中文</strong></p>
</div>

## 简介

平时用 Google Antigravity 生成报告、文档、脚本或修改代码后，点击回复里的普通文件链接默认会进入内置 Diff 对比视图。**Antigravity File Cards** 是一个轻量级 **MCP App** 插件，直接在对话结果中渲染简洁的单行文件卡片，让你一键在 Windows 文件资源管理器 / macOS Finder 中定位目标文件，或打开侧边栏预览。

## 核心功能

- **极简单行内嵌卡片**：自动跟随 Antigravity 深色 / 浅色主题，无冗余副标题与多余点击弹窗。
- **中英文界面自动适配**：读取宿主语言环境（`hostContext.locale`），中文环境显示「打开所在文件夹 / 打开预览」，英文环境自动切换为「Reveal in Folder / Preview」。
- **一键定位到文件管理器**：Windows 下调用 `explorer.exe /select` 直接高亮选中文件，macOS 下调用 `open -R`，Linux 下调用 `xdg-open`。
- **文件名直点与快捷复制**：点击左侧文件名直接打开预览；鼠标悬停时显示极轻的复制路径图标，一键复制绝对路径。
- **失效文件感知**：回看旧对话时，若文件已被移动或删除，会柔和标出「已移动」并支持点击按钮打开其父目录。
- **零依赖即插即用**：仓库已预打包 `dist/server.mjs` 和 `dist/app.html`，克隆后**无需运行 `npm install`**（只需本机已安装 Node.js 18+）。
- **全局自动触发**：内置 `rules/AGENTS.md`，每次 Antigravity 创建、修改或生成关键交付文件并汇报结果时自动渲染卡片。

## 平台支持

| 系统平台 | 打开所在文件夹 | 打开预览 | 环境要求 |
| :--- | :--- | :--- | :--- |
| **Windows** | `explorer.exe /select,"<文件路径>"` | Antigravity 侧边栏（回退：系统默认程序） | Node.js 18+ |
| **macOS** | `open -R "<文件路径>"` | Antigravity 侧边栏（回退：系统默认程序） | Node.js 18+ |
| **Linux** | `xdg-open "<所在目录>"` | Antigravity 侧边栏（回退：系统默认程序） | Node.js 18+ |

## 安装与快速上手

直接将仓库克隆到 Antigravity 的全局插件目录即可：

### Windows（PowerShell）

```powershell
git clone https://github.com/lishi-J/antigravity-file-cards.git "$env:USERPROFILE\.gemini\config\plugins\file-cards"
```

### macOS / Linux

```bash
git clone https://github.com/lishi-J/antigravity-file-cards.git ~/.gemini/config/plugins/file-cards
```

克隆完成后，Antigravity 在下一轮对话会自动加载插件（如需在桌面端 **Plugins → Installed** 列表立即看到，重启一次 Antigravity 即可）。

### 使用方法

- **自动触发**：正常让 Antigravity 生成文档、脚本或修改代码，最终回复时会自动展示交互式文件卡片。
- **手动呼出**：随时对 Antigravity 说「用文件卡片展示一下 README.md」即可。

### 二次开发 / 自定义

```bash
npm install
npm run build:ui
```

运行 `npm run build:ui` 会同时重新打包 `dist/app.html` 和 `dist/server.mjs`。

## 项目结构

```text
file-cards/
├── plugin.json          # Antigravity 插件清单
├── mcp_config.json      # MCP 服务入口（指向零依赖的 dist/server.mjs）
├── rules/
│   └── AGENTS.md        # 全局触发规则
├── assets/
│   └── logo.svg         # 插件图标
├── dist/
│   ├── server.mjs       # 预打包的零依赖 MCP 服务端
│   └── app.html         # 预打包的单文件 MCP App 前端页面
├── server.mjs           # MCP 服务端源码
├── ui-src/
│   ├── app.js           # MCP App 前端交互源码
│   └── template.html    # HTML 与自适应主题样式模板
└── build-ui.mjs         # esbuild 打包脚本（同时构建前端与服务端）
```

## 卸载方式

在 Antigravity 的 **Plugins → Installed** 页面关闭或卸载，或直接删除插件目录：

```powershell
# Windows（PowerShell）
Remove-Item -Recurse -Force "$env:USERPROFILE\.gemini\config\plugins\file-cards"
```

```bash
# macOS / Linux
rm -rf ~/.gemini/config/plugins/file-cards
```

## 开源协议

本项目基于 [MIT](LICENSE) 协议开源 © 2026 lishi-J。

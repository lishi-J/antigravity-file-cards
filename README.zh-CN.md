# Antigravity File Cards（文件快捷卡片插件）

[![Built with Google Antigravity](https://img.shields.io/badge/Built%20with-Google%20Antigravity-4285F4?logo=google&logoColor=white)](https://antigravity.google/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) | [简体中文](./README.zh-CN.md)

一个为 **Google Antigravity** 打造的 **MCP App** 插件：在 agy 输出结果时，直接在对话中内嵌渲染美观的**交互式文件卡片**，右侧提供 **「📁 打开所在文件夹」** 和 **「打开预览」** 快捷按钮，让你一键直达 Windows 文件资源管理器 / macOS Finder，无需每次都被迫跳进内置 Diff 对比视图。

## 为什么做这个插件？

平时用 Antigravity 生成报告、文档、脚本或修改代码后，点击回复里的普通文件链接默认会打开内置的 Diff/预览界面；如果你想直接去 Windows 文件资源管理器里把文件发给别人、或用外部软件打开，非常麻烦。

**File Cards** 利用 Antigravity 原生支持的 **MCP Apps**（`text/html;profile=mcp-app`）+ 内置全局规则完美解决了这个问题：

- **对话内嵌文件卡片**：自动跟随 Antigravity 深色 / 浅色主题，点击静默生效无多余弹窗干扰。
- **一键定位到文件管理器**：
  - **Windows**：调用 `explorer.exe /select,"<文件路径>"`，直接弹出资源管理器并高亮选中目标文件
  - **macOS**：调用 `open -R "<文件路径>"`，在 Finder 中高亮定位
  - **Linux**：调用 `xdg-open "<所在目录>"`
- **一键打开预览**：调用 Antigravity 侧边栏文件预览（`com.google.antigravity/toggle-aux-pane`），若当前视图不支持侧边栏预览则自动回退使用系统默认程序打开。
- **零依赖即插即用**：仓库已预打包 `dist/server.mjs` 和 `dist/app.html`，克隆后**无需运行 `npm install`**（只需本机已安装 Node.js 18+）。
- **全局自动触发**：插件内置 `rules/AGENTS.md`，每次 agy 创建、修改或生成关键交付文件并汇报结果时，会自动展示文件卡片。

## 环境要求

- [Google Antigravity](https://antigravity.google/)（桌面端 / IDE / CLI）
- [Node.js](https://nodejs.org/) v18 及以上

## 安装方式（零依赖）

直接将仓库克隆到 Antigravity 的全局插件目录即可：

### Windows（PowerShell）

```powershell
git clone https://github.com/lishi-J/antigravity-file-cards.git "$env:USERPROFILE\.gemini\config\plugins\file-cards"
```

### macOS / Linux

```bash
git clone https://github.com/lishi-J/antigravity-file-cards.git ~/.gemini/config/plugins/file-cards
```

克隆完成后，Antigravity 在下一轮对话会自动加载插件（如需在桌面端 **Plugins → Installed** 页面立即看到，重启一次 Antigravity 即可）。

## 使用方法

安装后全自动生效，无需额外配置：

1. 正常让 Antigravity 帮你生成文档、报告、脚本或修改代码。
2. 任务完成输出最终结果时，会自动在对话中渲染出文件卡片。
3. 点击卡片右侧按钮：
   - **📁 打开所在文件夹**：直接在系统文件管理器中定位并选中该文件。
   - **打开预览**：在 Antigravity 侧边栏打开文件预览。

也可以随时手动呼出，例如对 agy 说：
- 「用文件卡片展示一下 README.md」
- 「把刚才改过的几个文件用卡片列出来」

## 目录结构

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

## 二次开发 / 自定义

如果你想修改按钮文案、样式或增减按钮：

```bash
npm install
npm run build:ui
```

运行 `npm run build:ui` 会重新打包 `dist/app.html` 和 `dist/server.mjs`。

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源 © 2026 lishi-J。

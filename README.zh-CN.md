<div align="center">

<img src="assets/logo.svg" width="96" height="96" alt="Antigravity File Cards Logo">

# Antigravity 文件卡片（File Cards）

**一款用于 Google Antigravity 的 MCP App 插件：在对话回复中直接渲染交互式文件卡片，支持一键定位资源管理器 / Finder 与打开预览。**

[![Google Antigravity](https://img.shields.io/badge/Google%20Antigravity-Plugin-4285F4?style=flat-square&logo=google&logoColor=white)](https://antigravity.google)
[![AGY MCP App](https://img.shields.io/badge/AGY-MCP%20App%20%2B%20Rule-818cf8?style=flat-square)](https://antigravity.google/docs/plugins)
[![License: MIT](https://img.shields.io/badge/License-MIT-34d399?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Install](https://img.shields.io/badge/Install-Zero%20Dependencies-ec4899?style=flat-square)](#安装方式)
[![Version](https://img.shields.io/badge/Version-1.0.0-6366f1?style=flat-square)](plugin.json)

[English](README.md) · **简体中文**

</div>

---

## 简介

当 **Google Antigravity** 帮你创建或修改文件（Markdown 报告、文档、脚本、源码等）时，点击普通文件链接默认会跳转到内置的代码 / Diff 视图。但很多时候，你只想直接跳到 **Windows 资源管理器** 或 **macOS Finder** 里选中这个文件，方便发送、外部分析或打开所在目录。

**Antigravity File Cards**（`file-cards`）基于 Antigravity 原生 **MCP Apps**（`text/html;profile=mcp-app`）与内置全局规则（`rules/AGENTS.md`）实现，在聊天回复底部直接渲染适配深浅色主题的交互式文件卡片。

## 核心功能

- **对话内嵌交互式文件卡片**：通过 `show_file_cards` 工具在对话中直接渲染自适应深色 / 浅色主题的文件卡片。
- **一键打开所在文件夹并选中文件**：直接调用系统原生文件管理器高亮定位目标文件。
- **一键打开预览**：优先在 Antigravity 侧边栏打开文件预览（`com.google.antigravity/toggle-aux-pane`），不支持时自动回退到系统默认应用打开。
- **内置规则自动触发**：自带 `rules/AGENTS.md`，每当 Antigravity 创建、修改或定位关键交付文件时自动附带文件卡片，无需每次手动提醒。
- **零依赖开箱即用**：仓库已预打包 `dist/server.mjs` 和单文件 `dist/app.html`，克隆即用，无需执行 `npm install`。

## 跨平台支持

| 操作系统 | 打开所在文件夹行为 | 打开预览行为 |
| :--- | :--- | :--- |
| **Windows** | `explorer.exe /select,"<file>"`（直接高亮选中该文件） | Antigravity 侧边栏预览（回退：系统默认应用） |
| **macOS** | `open -R "<file>"`（在 Finder 中高亮显示该文件） | Antigravity 侧边栏预览（回退：系统默认应用） |
| **Linux** | `xdg-open "<parent-dir>"`（打开文件所在目录） | Antigravity 侧边栏预览（回退：系统默认应用） |

## 安装方式

> 需要 **Google Antigravity**（桌面端 / IDE / CLI）及 **Node.js >= 18**。

### 方式一：通过 Antigravity CLI 一键安装（推荐）

```bash
agy plugin install https://github.com/lishi-J/antigravity-file-cards
```

### 方式二：手动克隆（零依赖）

**Windows（PowerShell）：**

```powershell
git clone https://github.com/lishi-J/antigravity-file-cards.git "$env:USERPROFILE\.gemini\config\plugins\file-cards"
```

**macOS / Linux：**

```bash
git clone https://github.com/lishi-J/antigravity-file-cards.git ~/.gemini/config/plugins/file-cards
```

安装完成后，Antigravity 会在下一轮对话自动加载插件；如果想立刻在 **Customizations → Plugins** 列表中看到它，重启一次桌面端即可。

## 使用方法

装好后插件会**自动生效**：

1. 让 Antigravity 创建、编辑或生成任意报告、文档、脚本或源码文件；
2. 任务结束时，Antigravity 会自动调用 `show_file_cards` 在回复中渲染文件卡片；
3. 点击卡片上的按钮：
   - **打开所在文件夹（Reveal in Folder）**：在资源管理器 / Finder 中直接定位该文件；
   - **打开预览（Open Preview）**：在 Antigravity 侧边栏直接预览文件。

你也可以随时手动要求它展示卡片：

- *“把 `README.md` 和 `package.json` 用文件卡片列出来”*
- *“把刚才修改过的几个文件做成可点击的文件卡片”*

## 项目结构

```text
file-cards/
├── plugin.json          # Antigravity 插件清单
├── mcp_config.json      # 指向 dist/server.mjs 的 MCP 服务配置
├── rules/
│   └── AGENTS.md        # 内置规则：指导 Agent 何时展示文件卡片
├── assets/
│   └── logo.svg         # 插件图标
├── dist/
│   ├── server.mjs       # 预打包的零依赖 MCP 服务端
│   └── app.html         # 预打包的单文件 MCP App 前端页面
├── server.mjs           # MCP 服务端源码
├── ui-src/
│   ├── app.js           # MCP App 前端逻辑（@modelcontextprotocol/ext-apps）
│   └── template.html    # HTML 与自适应主题 CSS 模板
└── build-ui.mjs         # UI 与服务端 esbuild 构建脚本
```

## 二次开发与自定义

如果你想修改按钮文案、卡片样式或交互逻辑：

```bash
npm install
npm run build:ui
```

执行 `npm run build:ui` 会重新打包生成 `dist/app.html` 和 `dist/server.mjs`。

## 卸载方式

```bash
agy plugin disable file-cards
agy plugin uninstall file-cards
```

## 开源协议

本项目基于 **[MIT License](LICENSE)** 协议开源，详见 [LICENSE](LICENSE) 文件。

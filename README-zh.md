# Domour Copilot

[English](./README.md)

---

Domour Copilot 是一款为您量身定制的 AI 编程助手，旨在提升开发效率，让编程变得更加轻松。它集成了最先进的 AI 模型，能够深入理解您的代码上下文，提供智能建议、自动化重复任务并加速您的开发流程。

### 核心特性

*   **智能代码补全**：基于上下文提供精准的代码建议。
*   **多语言支持**：支持主流编程语言和开发框架。
*   **跨平台安装**：支持 Windows, macOS 和 Linux。
*   **极致体验**：简洁、优雅的 Fluent Design 界面。

### 快速安装

#### 命令行安装 (推荐)

**Windows (PowerShell):**
```powershell
powershell -ExecutionPolicy ByPass -c "irm https://domour.space/install.ps1 | iex"
```

**macOS / Linux (curl):**
```bash
curl -fsSL https://domour.space/install.sh | sh
```

#### 手动下载

您可以前往我们的 [官方网站](https://domour.space) 下载对应平台的安装包 (`.exe`, `.dmg`, `.deb`/`.rpm`)。

### 贡献插件与技能（`registry` 分支）

`main` 分支仅存放官网源码。社区插件与 Agent Skills 元数据请提交至独立的 [`registry` 分支](https://github.com/qtopie/domour-copilot/tree/registry)：

1. Fork 本仓库并基于 `registry` 分支创建修改（请勿直接上传二进制压缩包，将构建产物托管在 GitHub Releases 或 CDN，仅提交元数据）。
2. 新增或更新 `plugins/packages/<plugin-id>/manifest.json`（或 `skills/` 目录）。
3. 将 Pull Request 目标分支设为 **`registry`**；GitHub Actions 会自动校验 JSON 结构、远端 `sha256` 校验和及压缩包安全性。
4. 商店索引 CDN 地址：`https://cdn.jsdelivr.net/gh/qtopie/domour-copilot@registry/plugins/index.json`

### 开发与预览

本项目前端页面基于 Vite + React + TypeScript + Fluent UI v9 构建。

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

---

© 2024 Domour Copilot. All rights reserved.

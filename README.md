# Domour Copilot

[简体中文](./README-zh.md)

---

Domour Copilot is your personalized AI-powered coding assistant, designed to enhance development efficiency and make programming more intuitive. Integrated with state-of-the-art AI models, it deeply understands your code context to provide smart suggestions, automate repetitive tasks, and accelerate your workflow.

### Key Features

*   **Intelligent Code Completion**: Precise code suggestions based on your current context.
*   **Multi-language Support**: Supports major programming languages and frameworks.
*   **Cross-platform**: Seamless installation for Windows, macOS, and Linux.
*   **Elegant UI**: Clean and sophisticated interface based on Fluent Design.

### Quick Start

#### Terminal Installation (Recommended)

**Windows (PowerShell):**
```powershell
powershell -ExecutionPolicy ByPass -c "irm https://domour.space/install.ps1 | iex"
```

**macOS / Linux (curl):**
```bash
curl -fsSL https://domour.space/install.sh | sh
```

#### Manual Download

Visit our [official website](https://domour.space) to download the specific installer for your platform (`.exe`, `.dmg`, `.deb`/`.rpm`).

### Contributing Plugins & Skills (`registry` branch)

`main` is the default branch for the website source code. Community plugin and skill submissions belong on the dedicated [`registry` branch](https://github.com/qtopie/domour-copilot/tree/registry):

1. Fork this repository and base your changes on `registry` (do not commit binary archives—host releases externally and submit metadata only).
2. Add or update `plugins/packages/<plugin-id>/manifest.json` (or under `skills/`).
3. Open a Pull Request targeting **`registry`**; GitHub Actions will validate the schema, remote `sha256` checksums, and archive safety before merge.
4. Registry CDN endpoint: `https://cdn.jsdelivr.net/gh/qtopie/domour-copilot@registry/plugins/index.json`

### Development

The landing page is built with Vite, React, TypeScript, and Fluent UI v9.

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

© 2024 Domour Copilot. All rights reserved.

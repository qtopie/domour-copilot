# Domour Copilot Ecosystem Registry

This `registry` branch hosts metadata for **Cosmos / Domour Copilot** plugins, agent skills, and future extensions, separated at the root into **`vendor/`** (author-maintained) and **`community/`** (contributor-submitted).

## Directory Layout

```text
vendor/
  plugins/<plugin-id>/manifest.json   # Official / author-maintained plugins
  skills/<skill-name>/SKILL.md        # Official / author-maintained agent skills
community/
  plugins/<plugin-id>/manifest.json   # Community-contributed plugins
  skills/<skill-name>/SKILL.md        # Community-contributed agent skills
plugins.json                          # Auto-generated unified plugin catalog
skills.json                           # Agent skills catalog
scripts/
  validate_and_build.py               # Schema, SHA-256, and index generator
.github/workflows/
  validate-registry.yml               # Automated PR checks & catalog build
```

## Contributing a Plugin or Skill

1. Fork this repository and base your branch on `registry`.
2. **Plugins**: Host compiled archives (`.tar.gz` / `.zip`) externally (e.g., GitHub Releases or CDN) and add `community/plugins/<plugin-id>/manifest.json` (do not commit binary archives). Include `locales` for multi-language metadata (`en` and `zh-CN`):
   ```json
   "locales": {
     "en": { "name": "My Plugin", "description": "English summary." },
     "zh-CN": { "name": "我的插件", "description": "中文简介。" }
   }
   ```
3. **Agent Skills**: Add `community/skills/<skill-name>/SKILL.md` (with YAML frontmatter `name` and `description`) plus any lightweight supporting references/scripts.
4. Open a Pull Request targeting **`registry`**.
   - GitHub Actions automatically validates manifest schemas, checks for duplicate IDs across `vendor` and `community`, verifies remote `sha256` checksums, and scans archives for path-traversal issues.
   - Once merged, `plugins.json` is regenerated automatically.

## Registry Endpoints

- **Plugins Index (jsDelivr CDN):** `https://cdn.jsdelivr.net/gh/qtopie/domour-copilot@registry/plugins.json`
- **Skills Index (jsDelivr CDN):** `https://cdn.jsdelivr.net/gh/qtopie/domour-copilot@registry/skills.json`

## APT PPA (Ubuntu / Debian)

Domour's unified APT repository is hosted at **`https://domour.space/apt`** (aggregating `domour-copilot` and `vproxy` / `vproxy-gui`). Users can install via:

```bash
curl -fsSL https://domour.space/apt/install-apt.sh | sudo sh
sudo apt install -y domour-copilot vproxy-gui
```

Or manually:

```bash
curl -fsSL https://domour.space/apt/domour.gpg | sudo tee /usr/share/keyrings/domour.gpg >/dev/null
echo "deb [signed-by=/usr/share/keyrings/domour.gpg] https://domour.space/apt/ stable main" | sudo tee /etc/apt/sources.list.d/domour.list
sudo apt update && sudo apt install -y domour-copilot vproxy-gui
```

> APT repository indexing and GPG signing are automated via Domour Flow (`domour-apt`).

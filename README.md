# Domour Copilot Ecosystem Registry

This `registry` branch hosts community-contributable metadata for **Cosmos / Domour Copilot** plugins, agent skills, and future extensions.

## Directory Layout

```text
plugins/
  index.json                        # Auto-generated slim plugin catalog
  packages/
    <plugin-id>/
      manifest.json                 # Per-plugin metadata & download URLs
skills/
  index.json                        # Agent skills catalog
scripts/
  validate_and_build.py             # Schema, SHA-256, and index generator
.github/workflows/
  validate-registry.yml             # Automated PR checks & catalog build
```

## Contributing a Plugin

1. Fork this repo and base your branch on `registry`.
2. Host your compiled plugin archives (`.tar.gz` / `.zip`) on your own GitHub Releases or CDN — **do not commit binary archives to Git**.
3. Create or update `plugins/packages/<plugin-id>/manifest.json` with:
   - `id` (must match the folder name `<plugin-id>`)
   - `name`, `version`, `type`, `category`, `description`
   - `downloads.<os/arch>.url` (HTTPS) and `sha256` (64-char hex)
4. Open a Pull Request targeting the `registry` branch.
   - GitHub Actions will automatically validate the JSON schema, verify remote `sha256` checksums, and scan archives for path-traversal issues.
   - Once merged, `plugins/index.json` is regenerated automatically.

## Registry Endpoints

- **jsDelivr CDN (recommended):** `https://cdn.jsdelivr.net/gh/qtopie/domour-copilot@registry/plugins/index.json`
- **Skills Index:** `https://cdn.jsdelivr.net/gh/qtopie/domour-copilot@registry/skills/index.json`

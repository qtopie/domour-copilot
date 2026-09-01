#!/usr/bin/env bash
set -euo pipefail

# ═══════════════════════════════════════════════
#  Domour Copilot - Deploy Script
#  Build site + sync to AWS server
# ═══════════════════════════════════════════════

# ── Config ────────────────────────────────────
SSH_HOST="${1:-cloudcone}"          # SSH host alias from ~/.ssh/config (defaults to cloudcone)
REMOTE_PATH="/var/www/html/qtopie.space/"
REPO_DIR="$(cd "$(dirname "$0")" && pwd)"
COSMOS_DIR="${REPO_DIR}/../cosmos-assistant"
APP_NAME="Domour Copilot"

# ── Colors ────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; NC='\033[0m'
info()  { echo -e "${CYAN}[INFO]${NC} $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}   $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
err()   { echo -e "${RED}[ERR]${NC}  $1"; }

# ── 1. Build website ──────────────────────────
info "Building website..."
cd "$REPO_DIR"

if [ ! -d "node_modules" ]; then
  npm install --quiet
fi
npm run build --quiet
ok "Website built → dist/"

# ── 2. Copy DMG & binaries ───────────────────
info "Preparing download artifacts..."
mkdir -p dist/downloads

# macOS DMG
DMG_PATH="${COSMOS_DIR}/build/bin/${APP_NAME}_arm64.dmg"
DMG_FALLBACK=$(find "${COSMOS_DIR}/build/bin" -name "*.dmg" 2>/dev/null | head -1)

if [ -f "$DMG_PATH" ]; then
  cp "$DMG_PATH" dist/downloads/
  ok "DMG copied"
elif [ -n "$DMG_FALLBACK" ]; then
  cp "$DMG_FALLBACK" dist/downloads/
  ok "DMG copied (fallback)"
else
  warn "No DMG found at ${COSMOS_DIR}/build/bin/"
  warn "Run 'task build' in ${COSMOS_DIR} first, or continue without DMG"
fi

# macOS .app (zip archive)
APP_BUNDLE="${COSMOS_DIR}/build/bin/${APP_NAME}.app"
if [ -d "$APP_BUNDLE" ]; then
  (cd "${COSMOS_DIR}/build/bin" && zip -r -q "${REPO_DIR}/dist/downloads/${APP_NAME}.app.zip" "${APP_NAME}.app")
  ok "macOS .app.zip created"
fi

# ── 3. Install script ───────────────────────
info "Generating install.sh..."
cat > dist/install.sh << 'INSTALL_SCRIPT'
#!/usr/bin/env bash
set -euo pipefail

# ═══════════════════════════════════════════════
#  Domour Copilot - Installer
#  Usage: curl -fsSL https://domour.space/install.sh | sh
# ═══════════════════════════════════════════════

BASE_URL="https://domour.space"
APP_NAME="Domour Copilot"

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; NC='\033[0m'
info()  { echo -e "${CYAN}[INFO]${NC} $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}   $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
err()   { echo -e "${RED}[ERR]${NC}  $1"; }

# ── Detect OS ──────────────────────────────────
OS="$(uname -s)"
ARCH="$(uname -m)"

case "$OS" in
  Darwin)
    PLATFORM="macos"
    ;;
  Linux)
    PLATFORM="linux"
    ;;
  *)
    err "Unsupported OS: $OS"
    exit 1
    ;;
esac

# ── Install ────────────────────────────────────
install_macos() {
  # URL-encode the app name (handles spaces, special chars)
  local encoded_name
  encoded_name="$(python3 -c 'import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1]))' "${APP_NAME}")"
  local dmg_url="${BASE_URL}/downloads/${encoded_name}_${ARCH}.dmg"
  local tmp_dir
  tmp_dir="$(mktemp -d)"
  local dmg_path="${tmp_dir}/${APP_NAME}.dmg"

  info "Downloading ${APP_NAME} for macOS (${ARCH})..."
  if ! curl -fsSL "$dmg_url" -o "$dmg_path"; then
    # fallback to arm64 DMG
    dmg_url="${BASE_URL}/downloads/${encoded_name}_arm64.dmg"
    info "Trying fallback: ${dmg_url}"
    curl -fsSL "$dmg_url" -o "$dmg_path"
  fi

  info "Mounting DMG..."
  local mount_point
  mount_point="$(hdiutil attach "$dmg_path" -nobrowse | tail -1 | awk '{print $NF}')"

  info "Installing to /Applications..."
  cp -R "${mount_point}/${APP_NAME}.app" /Applications/

  info "Removing macOS quarantine attribute..."
  xattr -cr "/Applications/${APP_NAME}.app" 2>/dev/null || true

  info "Ejecting DMG..."
  hdiutil detach "$mount_point" -quiet

  rm -rf "$tmp_dir"
  ok "${APP_NAME} installed to /Applications/${APP_NAME}.app"
  info "You can now run ${APP_NAME} from your Applications folder."
}

install_linux() {
  local bin_url="${BASE_URL}/downloads/${APP_NAME}_linux_${ARCH}"
  local bin_path="/usr/local/bin/domour-copilot"

  info "Downloading ${APP_NAME} for Linux (${ARCH})..."
  sudo curl -fsSL "$bin_url" -o "$bin_path"
  sudo chmod +x "$bin_path"
  ok "${APP_NAME} installed to ${bin_path}"
  info "Run 'domour-copilot' to start."
}

case "$PLATFORM" in
  macos) install_macos ;;
  linux) install_linux ;;
esac
INSTALL_SCRIPT
chmod +x dist/install.sh
ok "install.sh generated"

# ── 4. Sync to server via rsync ──────────────
info "Deploying to ${SSH_HOST}:${REMOTE_PATH}..."

ssh "$SSH_HOST" "mkdir -p \"${REMOTE_PATH}\""
rsync -avz --delete \
  --exclude='.DS_Store' \
  --exclude='exampilot' \
  --exclude='releases' \
  "${REPO_DIR}/dist/" \
  "${SSH_HOST}:${REMOTE_PATH}"
ok "Deploy complete: https://domour.space"

# ── 5. Verify ─────────────────────────────────
info "Verifying deployment..."
status_code=$(curl -s -o /dev/null -w "%{http_code}" "https://domour.space" 2>/dev/null || echo "000")
if [ "$status_code" = "200" ] || [ "$status_code" = "000" ]; then
  if [ "$status_code" = "200" ]; then
    ok "Site is live! https://domour.space"
  else
    warn "Could not verify (curl may not support https). Check: https://domour.space"
  fi
else
  warn "Site returned HTTP ${status_code}"
fi

echo ""
echo -e "${GREEN}══════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Deploy complete!${NC}"
echo -e "${GREEN}  Web:  https://domour.space${NC}"
echo -e "${GREEN}  SSH:  ${SSH_HOST}:${REMOTE_PATH}${NC}"
echo -e "${GREEN}══════════════════════════════════════════════${NC}"

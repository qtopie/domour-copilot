#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <deb_dir> <out_dir>" >&2
  exit 1
fi

DEB_DIR="$1"
OUT_DIR="$2"
PAGES_URL="${APT_PAGES_URL:-https://domour.space/apt}"
PKG_NAME="${APT_PACKAGE_NAME:-domour-copilot vproxy-gui}"

rm -rf "$OUT_DIR"
mkdir -p "${OUT_DIR}/pool/main"

shopt -s nullglob
DEBS=("${DEB_DIR}"/*.deb)
if [[ ${#DEBS[@]} -eq 0 ]]; then
  echo "No .deb files found in ${DEB_DIR}" >&2
  exit 1
fi

for deb in "${DEBS[@]}"; do
  cp "$deb" "${OUT_DIR}/pool/main/"
done

# Collect unique architectures present in pool/main
ARCHES=()
for deb in "${OUT_DIR}/pool/main/"*.deb; do
  arch="$(dpkg-deb -f "$deb" Architecture)"
  found=0
  for existing in "${ARCHES[@]+"${ARCHES[@]}"}"; do
    if [[ "$existing" == "$arch" ]]; then
      found=1
      break
    fi
  done
  if [[ $found -eq 0 ]]; then
    ARCHES+=("$arch")
  fi
done

pushd "$OUT_DIR" >/dev/null
for arch in "${ARCHES[@]}"; do
  BIN_DIR="dists/stable/main/binary-${arch}"
  mkdir -p "$BIN_DIR"
  dpkg-scanpackages --arch "$arch" pool/main > "${BIN_DIR}/Packages"
  gzip -9c "${BIN_DIR}/Packages" > "${BIN_DIR}/Packages.gz"
done

{
  echo "Origin: qtopie/domour-copilot"
  echo "Label: domour-copilot"
  echo "Suite: stable"
  echo "Codename: stable"
  echo "Architectures: ${ARCHES[*]}"
  echo "Components: main"
  echo "Description: Unified APT repository for Domour Copilot (domour-copilot) and vproxy / vproxy-gui"
  echo "Date: $(LC_ALL=C date -Ru)"
  if command -v apt-ftparchive >/dev/null 2>&1; then
    apt-ftparchive release dists/stable | grep -E '^(MD5Sum|SHA1|SHA256):|^ [0-9a-f]' || true
  fi
} > dists/stable/Release

if [[ -n "${APT_GPG_PRIVATE_KEY:-}" ]]; then
  GPG_HOME="$(mktemp -d)"
  chmod 700 "$GPG_HOME"
  printf '%s\n' "$APT_GPG_PRIVATE_KEY" | gpg --homedir "$GPG_HOME" --batch --import 2>/dev/null
  KEY_ID="$(gpg --homedir "$GPG_HOME" --list-secret-keys --with-colons | awk -F: '/^sec/{print $5; exit}')"
  gpg --homedir "$GPG_HOME" --batch --yes --armor --export "$KEY_ID" > domour.asc
  gpg --homedir "$GPG_HOME" --batch --yes --export "$KEY_ID" > domour.gpg
  cp domour.asc key.gpg
  gpg --homedir "$GPG_HOME" --batch --yes --armor --detach-sign -o dists/stable/Release.gpg dists/stable/Release
  gpg --homedir "$GPG_HOME" --batch --yes --clearsign -o dists/stable/InRelease dists/stable/Release
  rm -rf "$GPG_HOME"
fi

if [[ -f domour.gpg ]]; then
  INSTALL_CMD="curl -fsSL ${PAGES_URL}/domour.gpg | sudo tee /usr/share/keyrings/domour.gpg >/dev/null
echo \"deb [signed-by=/usr/share/keyrings/domour.gpg] ${PAGES_URL}/ stable main\" | sudo tee /etc/apt/sources.list.d/domour.list
sudo apt update && sudo apt install -y ${PKG_NAME}"
else
  INSTALL_CMD="echo \"deb [trusted=yes] ${PAGES_URL} stable main\" | sudo tee /etc/apt/sources.list.d/domour-copilot.list
sudo apt update && sudo apt install -y ${PKG_NAME}"
fi

cat > index.html <<EOF
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Domour Copilot APT Repository</title></head>
<body style="font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;">
  <h1>Domour Copilot APT Repository</h1>
  <p>Install <code>domour-copilot</code>, <code>vproxy</code>, and <code>vproxy-gui</code> on Ubuntu / Debian:</p>
  <pre style="background:#f4f4f4;padding:16px;border-radius:6px;overflow-x:auto;">${INSTALL_CMD}</pre>
</body>
</html>
EOF
popd >/dev/null

echo "Generated APT repository in ${OUT_DIR}"

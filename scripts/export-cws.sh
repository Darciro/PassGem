#!/usr/bin/env bash
set -euo pipefail

# PassGem — Chrome Web Store Export Script
# Packages ONLY the runtime files required by Chrome, excluding marketing/,
# promotional images/videos, docs, scripts, unused source assets, and git files.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"

cd "$ROOT_DIR"

# 1. Validate manifest.json & _locales/*/messages.json and extract version
VERSION="$(python3 - <<'EOF'
import glob, json, sys

with open("manifest.json", encoding="utf-8") as f:
    manifest = json.load(f)

version = manifest.get("version")
if not version:
    sys.exit("Error: 'version' missing in manifest.json")

if "default_locale" in manifest:
    locales = glob.glob("_locales/*/messages.json")
    if not locales:
        sys.exit("Error: default_locale is set but no _locales/*/messages.json found")
    for path in sorted(locales):
        with open(path, encoding="utf-8") as lf:
            json.load(lf)

print(version)
EOF
)"

OUT_ZIP="$DIST_DIR/passgem-v${VERSION}-chrome-web-store.zip"
mkdir -p "$DIST_DIR"
rm -f "$OUT_ZIP"

# 2. Strict allowlist of runtime files only
FILES=(
  "manifest.json"
  "popup.html"
  "_locales"
  "assets/css"
  "assets/js"
  "assets/images/passgem-icon-16.png"
  "assets/images/passgem-icon-32.png"
  "assets/images/passgem-icon-48.png"
  "assets/images/passgem-icon-64.png"
  "assets/images/passgem-icon-128.png"
)

zip -r -q "$OUT_ZIP" "${FILES[@]}" -x "*.DS_Store" "*__MACOSX*"

echo "Exported Chrome Web Store package:"
echo "  File: $OUT_ZIP"
echo "  Size: $(du -h "$OUT_ZIP" | awk '{print $1}')"
echo ""
echo "Package contents:"
unzip -l "$OUT_ZIP"

#!/bin/sh
# Builds public/ali-aziz-resume.pdf from scripts/resume/resume.html with headless Chrome.
set -e
cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --user-data-dir="$(mktemp -d)" \
  --print-to-pdf="public/ali-aziz-resume.pdf" "file://$PWD/scripts/resume/resume.html" 2>/dev/null
echo "Wrote public/ali-aziz-resume.pdf"

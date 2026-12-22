#!/bin/sh
# Stamps a new version into the app + service worker, commits and pushes to GitHub Pages.
set -e
cd "$(dirname "$0")"
V=$(date +%Y%m%d-%H%M)
sed -i '' "s/^const VERSION = '.*';/const VERSION = '$V';/" sw.js
echo "export const VERSION = '$V';" > js/version.js
deno test tests/ >/dev/null
git add -A
git commit -q -m "${1:-Update} ($V)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git pull -q --rebase
git push -q
echo "deployed $V"

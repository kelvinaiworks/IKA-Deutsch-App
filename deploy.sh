#!/bin/sh
# Stamps a new version into the app + service worker, commits and pushes to GitHub Pages.
set -e
cd "$(dirname "$0")"
V=$(date +%Y%m%d-%H%M)
sed -i '' "s/^const VERSION = '.*';/const VERSION = '$V';/" sw.js
echo "export const VERSION = '$V';" > js/version.js
deno test tests/ >/dev/null
# The tests never load app.js. Deno cannot run it (no page), but it reads it first: a typo or a missing
# export would reach every phone by itself as a blank page. So it stops here.
if deno run --no-prompt js/app.js 2>&1 | grep -A3 SyntaxError; then echo "nicht veröffentlicht"; exit 1; fi
git add -A
git commit -q -m "${1:-Update} ($V)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git pull -q --rebase
git push -q
echo "deployed $V"

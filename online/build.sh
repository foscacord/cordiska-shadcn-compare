#!/usr/bin/env bash
# Builds the look-only site in a throwaway copy of the committed files, then puts it in <out>/site.
# Usage: online/build.sh <empty folder> <picture of the frame.png>
set -eu
root=$(git rev-parse --show-toplevel)
out=$1
picture=$(realpath "$2")
link="https://www.figma.com/design/VV23InZM4PItwq5Le9hqyy/shadcn-ui-kit-community-edition--Community-?node-id=4015-33339"
mkdir -p "$out/src"
git -C "$root" checkout-index -a --prefix="$out/src/"
# the code to show is the one generated on this computer
cp "$root"/src/mockup/* "$out/src/src/mockup/"
cd "$out/src"
mkdir -p public
cp "$picture" public/demo-frame.png
node -e 'import("./server/theme.js").then(({ themeFromDesign }) => { const fs = require("fs"); const md = fs.readFileSync("designs/cordiska.md", "utf8"); fs.writeFileSync("src/design-theme.css", themeFromDesign(md)); })'
npm ci --no-fund --loglevel=error
VITE_DEMO_LINK="$link" npx vite build
sed -i 's#<meta charset="utf-8" />#<meta charset="utf-8" />\n    <meta name="robots" content="noindex, nofollow" />#' dist/index.html dist/preview.html
cp online/_headers online/robots.txt dist/
cp -r dist ../site
cp online/wrangler.jsonc ..

#!/bin/bash
# Mette il pilota nella copia di prova del gioco (mai in dist né nel repository).
set -euo pipefail
cp coordination/iphone/gioco.mjs coordination/iphone/pilota.mjs "$1/"
node -e 'const fs = require("fs"), f = process.argv[1] + "/index.html"; fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace("<head>", "<head><script type=\"module\" src=\"./pilota.mjs\"></script>"));' "$1"
grep -c pilota.mjs "$1/index.html"

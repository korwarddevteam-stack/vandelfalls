#!/bin/bash
# Costruisce l'app iOS di prova per il simulatore, con lo stesso gioco del sito. La cartella ios/ resta sul runner.
set -euo pipefail
xcodebuild -version
npx vite build
npm i --no-save "@capacitor/ios@$(node -p "require('@capacitor/core/package.json').version")"
npx cap add ios
bash coordination/iphone/aggiungi-pilota.sh ios/App/App/public
cp -r dist out-sito && bash coordination/iphone/aggiungi-pilota.sh out-sito
# solo per questa prova: il pilota dentro la pagina parla col Mac su localhost
/usr/libexec/PlistBuddy -c 'Add :NSAppTransportSecurity dict' -c 'Add :NSAppTransportSecurity:NSAllowsLocalNetworking bool true' -c 'Add :NSAppTransportSecurity:NSAllowsArbitraryLoads bool true' ios/App/App/Info.plist
ls ios/App
(cd ios/App && set -o pipefail && xcodebuild -project App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath build CODE_SIGNING_ALLOWED=NO build > ../../xcode.log 2>&1) || { grep -E 'error|warning: unable' xcode.log | head -40; tail -30 xcode.log; exit 1; }
mkdir -p out; tar -C ios/App/build/Build/Products/Debug-iphonesimulator -cf out/app.tar App.app; ls -la out

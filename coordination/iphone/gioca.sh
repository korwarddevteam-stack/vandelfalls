#!/bin/bash
set -euo pipefail
tar -C out -xf out/app.tar
xcrun simctl list runtimes | grep iOS
export UDID=$(xcrun simctl list devices available -j | node -e '
const d = JSON.parse(require("fs").readFileSync(0)).devices, v = (k) => k.split("iOS-")[1]?.split("-").map(Number) ?? [];
const c = Object.entries(d).filter(([k]) => v(k)[0] === Number(process.env.IOS)).sort(([a], [b]) => v(b)[1] - v(a)[1]).flatMap(([k, x]) => x.filter((y) => y.name === process.env.TELEFONO).map((y) => [k, y.udid]));
console.error(c[0]); console.log(c[0][1]);')
STRUMENTI="$RUNNER_TEMP/appium"; mkdir -p "$STRUMENTI"; export APPIUM_HOME="$STRUMENTI/casa"
(cd "$STRUMENTI" && npm init -y > /dev/null && npm i appium@4.2.0 > /dev/null && npx appium driver install xcuitest)
xcrun simctl boot "$UDID"; xcrun simctl bootstatus "$UDID" -b | tail -1
xcrun simctl spawn "$UDID" defaults write -g AppleLanguages -array it-IT
(cd "$STRUMENTI" && npx appium driver run xcuitest download-wda -- --kind=sim --platform=iOS --outdir="$STRUMENTI/wda" 2>&1 | tail -3) || true
export WDA=$(find "$STRUMENTI/wda" -maxdepth 3 -name '*.app' 2>/dev/null | head -1); echo "WDA già pronto: ${WDA:-no}"
# Due foto senza Appium, così l'apertura si vede anche se lui non parte
mkdir -p out/foto; xcrun simctl install "$UDID" out/App.app; xcrun simctl launch "$UDID" com.korward.vandelfalls; sleep 60; xcrun simctl io "$UDID" screenshot out/foto/0-app-aperta.png || true
xcrun simctl terminate "$UDID" com.korward.vandelfalls || true; date
(cd "$STRUMENTI" && nohup npx appium --log-no-colors --log-timestamp --port 4723 --log-level info:info > "$GITHUB_WORKSPACE/out/appium.log" 2>&1 &)
for k in $(seq 60); do curl -sf --noproxy 127.0.0.1 http://127.0.0.1:4723/status > /dev/null && break; sleep 1; done
esito=0; node coordination/iphone/prova-iphone.mjs || esito=$?
if [ "$esito" != 0 ]; then grep -vE 'execute/sync|Executing command' out/appium.log | cut -c1-400 | tail -120; fi
exit $esito

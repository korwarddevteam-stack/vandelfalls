// PO-195: l'APK e l'AAB contengono lo stesso gioco in 3D del sito. Prima si costruivano da «dist» (mappa piatta) e nessuna catena lo vedeva.
// Uso: node tools/pacchetto-android.mjs <file.apk|file.aab> [dist-3d]   (job «apk» e «aab» di .github/workflows/catene.yml)
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { crc32 } from 'node:zlib';

const RADICE = /^(?:base\/)?assets\/public\//; // AAB: base/assets/public, APK: assets/public
const DI_CAPACITOR = ['cordova.js', 'cordova_plugins.js']; // li aggiunge «cap sync»

/** «unzip -v» → { percorso dentro assets/public: crc } */
export function fileDelPacchetto(elenco) {
  const file = {};
  for (const riga of elenco.split('\n')) {
    const m = /\s([0-9a-f]{8})\s+(\S.*)$/.exec(riga);
    if (m && RADICE.test(m[2]) && !m[2].endsWith('/')) file[m[2].replace(RADICE, '')] = m[1];
  }
  return file;
}

/** Nome e crc di ogni file di una build. */
export function fileDellaBuild(cartella) {
  const tutti = readdirSync(cartella, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => join(d.parentPath, d.name));
  return Object.fromEntries(tutti.map((p) => [p.slice(join(cartella).length + 1).replaceAll('\\', '/'), crc32(readFileSync(p)).toString(16).padStart(8, '0')]));
}

export function controllaPacchetto(pacchetto, build) {
  const problemi = [];
  if (!Object.keys(pacchetto).some((f) => /^assets\/Mappa3D-.*\.js$/.test(f))) problemi.push('pacchetto: manca il 3D (Mappa3D), l\'app avrebbe la mappa piatta');
  for (const [f, crc] of Object.entries(build)) if (pacchetto[f] !== crc) problemi.push(`pacchetto: «${f}» ${pacchetto[f] ? 'diverso dalla' : 'manca, c\'è nella'} build del sito`);
  for (const f of Object.keys(pacchetto)) if (!(f in build) && !DI_CAPACITOR.includes(f)) problemi.push(`pacchetto: «${f}» non è nella build del sito`);
  return problemi;
}

/** Da dove si costruisce l'app: la cartella del sito e il comando unico, nella configurazione e nella CI. */
export function controllaSorgente(capacitor, ci) {
  const problemi = [], webDir = JSON.parse(capacitor).webDir;
  if (webDir !== 'dist-3d') problemi.push(`capacitor.config.json: webDir «${webDir}», atteso «dist-3d» (la build del sito)`);
  for (const job of ['apk', 'aab']) {
    const testo = new RegExp(`^  ${job}:\\n((?:(?:    .*)?\\n)+)`, 'm').exec(ci)?.[1] ?? '';
    if (!testo.includes('npm run android') || /vite build/.test(testo)) problemi.push(`catene.yml, job «${job}»: l'app si prepara solo con «npm run android»`);
    if (!testo.includes('tools/pacchetto-android.mjs')) problemi.push(`catene.yml, job «${job}»: manca il controllo del pacchetto`);
  }
  return problemi;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [file, cartella = 'dist-3d'] = process.argv.slice(2);
  const problemi = !file || !existsSync(file) ? [`pacchetto assente: ${file}`]
    : controllaPacchetto(fileDelPacchetto(execFileSync('unzip', ['-v', file], { encoding: 'utf8' })), fileDellaBuild(cartella));
  for (const p of problemi) console.log(`✘ ${p}`);
  console.log(problemi.length ? `${problemi.length} problemi` : `✔ ${file}: stesso gioco in 3D del sito (${Object.keys(fileDellaBuild(cartella)).length} file uguali)`);
  process.exit(problemi.length ? 1 : 0);
}

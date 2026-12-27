// Passi della catena «grafica». Ognuno restituisce l'elenco dei problemi. PO-196 (D-321): il gioco è uno solo, in 3D, e «dist» è la build
// che si pubblica: tutti i passi dopo «build» guardano quella.
import { execFile, execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { rifaiSeFermo } from './attese.mjs';
import { giraCaratteri } from './caratteri.mjs';
import { controllaEmail, controllaSolo3d, controllaToken } from './controlli-grafica.mjs';
import { controllaNome } from './nome-d244.mjs';
import { giraOffline } from './offline.mjs';
import { giraPartita, partitaCiechi } from './partita-3d.mjs';
import { giraStemmi } from './stemmi.mjs';

// PO-128: in CI la grafica gira una larghezza per job
const larghezzeGiro = () => (process.env.VALMORA_LARGHEZZE ?? '360,375,412').split(',').map(Number);
const leggiTutti = (ps) => Object.fromEntries(ps.filter((p) => existsSync(p)).map((p) => [p, readFileSync(p, 'utf8')]));
const fileDi = (dove) => execSync(`git ls-files --cached --others --exclude-standard ${dove}`, { encoding: 'utf8' }).split('\n').filter(Boolean);
const costruiti = () => leggiTutti(['dist/index.html', 'dist/manifest.webmanifest', 'dist/sw.js', 'dist/privacy/index.html', ...readdirSync('dist/assets').filter((x) => /\.(js|css|html)$/.test(x)).map((x) => `dist/assets/${x}`)]);
const misura = (...a) => promisify(execFile)('node', ['tools/misura-3d.mjs', ...a]).then((r) => [true, r.stdout], (e) => [false, `${e.stdout}${e.stderr}`]);

export const PASSI_GRAFICA = {
  token: () => controllaToken(leggiTutti(fileDi('src/resa'))),
  // PO-196: niente 2D che torna, nel codice, nella configurazione e nella build
  'solo-3d': () => {
    const f = costruiti(), guai = controllaSolo3d({ ...leggiTutti([...fileDi('src .github'), 'package.json', 'vite.config.ts', 'capacitor.config.json']), ...f });
    if (Object.keys(f).filter((p) => p.includes('Mappa3D')).length !== 1) guai.push('solo-3d: nella build manca la scena 3D, o ce n\'è più di una');
    return guai;
  },
  // D-244: nel bundle costruito il nome vecchio non compare (anche manifest, service worker e pagina della privacy)
  email: () => { const f = costruiti(); return [...controllaEmail(f), ...controllaNome(f)]; },
  // C62, C57, C22-06: simbolo di ogni club presente e leggibile
  stemmi: () => giraStemmi(larghezzeGiro()),
  // S-22 (C14-01): il gioco installato funziona offline (service worker), su http://localhost
  offline: () => giraOffline('dist'),
  // D-257: caratteri inclusi, anche su una macchina senza Inter; resa senza hinting (tools/caratteri.mjs)
  caratteri: () => giraCaratteri('dist'),
  // PO-196: e01 vinto e perso fino in fondo, riprese, archivio, home, e l'avviso dove il 3D non parte (tools/partita-3d.mjs)
  partita: async () => { const guai = []; for (const larghezza of larghezzeGiro()) guai.push(...await giraPartita({ larghezza })); return guai; },
  // PO-173 (D-293): ogni schermata di e01 con la guida e la città, anche da computer (1575, PO-175); poi obiettivi, carriera e serata a
  // sorpresa (PO-178 C)
  'tre-d': async () => {
    const guai = [], [bene, testo] = await misura('--episodio', 'e01', '--larghezze', [...larghezzeGiro(), 1575].join(',')); if (!bene) guai.push(`tre-d: ${testo.slice(0, 1500)}`);
    const [serata, detto] = await misura('--episodio', 'e02', '--serata', 'si', '--larghezze', '360,1575'); if (!serata) guai.push(`tre-d/serata: ${detto.slice(0, 1500)}`);
    for (const rosso of ['tocco', 'cartelli', 'leggibile', 'vuota', 'scorre', 'largo', 'evidenza']) if (!(await misura('--larghezze', String(rosso === 'largo' ? 1575 : larghezzeGiro()[0]), '--rosso', rosso, '--fino', rosso === 'evidenza' ? 'chiamata' : 'schieramento', ...(rosso === 'vuota' ? ['--episodio', 'e02'] : [])))[0]) guai.push(`tre-d/${rosso} è cieco`); // «vuota» su e02: dalla 0.78.0 e01 comincia senza la scheda «Stasera» (C181I01)
    return guai;
  },
  'bracci-rossi-grafica': async () => {
    const ciechi = [];
    // Uno alla volta: ogni pagina disegna il 3D col processore, insieme si fermano a vicenda
    for (const r of ['C14O01', 'C14O02', 'C14O03', 'C28W01']) await rifaiSeFermo(async () => { if (!(await giraOffline('dist', [r])).some((x) => /O[1235] /.test(x))) ciechi.push(`offline/${r} è cieco`); });
    // D-257: senza i file di Inter (C254F01) il guardiano è rosso; con l'hinting acceso (C257H01, com'era la CI) cambia la larghezza del campione
    if (!(await giraCaratteri('dist', ['C254F01'])).length) ciechi.push('caratteri/C254F01 è cieco');
    if (!(await giraCaratteri('dist', ['C257H01'])).some((e) => e.includes('larghezza campione'))) ciechi.push('caratteri/C257H01 è cieco');
    for (const r of ['C62S01', 'C57S01']) if (!(await giraStemmi([360], r)).length) ciechi.push(`stemmi/${r} è cieco`);
    ciechi.push(...await partitaCiechi());
    for (const [nome, f] of [['libreria', { 'package.json': '"pixi.js": "8"' }], ['build', { 'vite.config.ts': 'process.env.VALMORA_3D' }], ['mappa', { 'src/resa/mappa/Mappa.tsx': '' }], ['stili', { 'src/a.css': '.mai-vista { color: red; }', 'src/A.tsx': 'className="vista"' }]])
      if (!controllaSolo3d(f).length) ciechi.push(`solo-3d/${nome} è cieco`);
    if (!controllaToken({ 'src/resa/x.css': '.a { color: #fff; }' }).length) ciechi.push('token/colore è cieco');
    if (!controllaToken({ 'src/resa/x.css': '.a { margin: 3px; }' }).length) ciechi.push('token/misura è cieco');
    if (!controllaToken({ 'src/resa/X.tsx': '<div style={{ color: "red" }} />' }).length) ciechi.push('token/stile in linea è cieco');
    if (!controllaEmail({ 'dist/x.js': 'const a="prova@esempio.it"' }).length) ciechi.push('email è cieco');
    if (!controllaNome({ 'dist/index.html': '<title>Valmora – Cortina di fumo</title>' }).length || !controllaNome({ 'dist/index.html': '<title>Varcalda – Cortina di fumo</title>' }).length) ciechi.push('nome/D-244, D-249 è cieco'); // rossi C244N01, C249N01
    return ciechi;
  },
};

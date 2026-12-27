// Controlli puri della catena «grafica».

const senzaCommenti = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const VIETATI = [
  [/#[0-9a-fA-F]{3,8}\b/, 'colore esadecimale'],
  [/\b(rgb|rgba|hsl|hsla)\(/, 'colore scritto a mano'],
  [/\b\d+(\.\d+)?(px|rem|em|vh|vw)\b/, 'misura scritta a mano'],
  [/\bstyle=\{/, 'stile in linea'],
];

// Colori, raggi e spaziature solo da src/resa/token.css (ISTRUZIONI_PO §8).
export function controllaToken(file) {
  const p = [];
  for (const [percorso, testo] of Object.entries(file)) {
    if (!percorso.startsWith('src/resa/') || percorso === 'src/resa/token.css' || !/\.(css|tsx|ts)$/.test(percorso)) continue;
    senzaCommenti(testo).split('\n').forEach((riga, i) => {
      for (const [re, cosa] of VIETATI) if (re.test(riga)) p.push(`${percorso}:${i + 1}: ${cosa} fuori dai token («${riga.trim().slice(0, 60)}»)`);
    });
  }
  return p;
}

// Misure raccolte dal browser per una larghezza: { larghezza, errori[], scorrimento[], passi[] }
export function controllaGiro(g) {
  const p = [];
  for (const e of g.errori) p.push(`${g.larghezza}px: errore di console: ${e}`);
  for (const s of g.scorrimento) p.push(`${g.larghezza}px: scorrimento orizzontale su «${s.schermata}» (${s.contenuto} > ${s.finestra})`);
  for (const x of g.attesi) if (!x.ok) p.push(`${g.larghezza}px: ${x.cosa}`);
  return p;
}

// PO-050: nessun indirizzo email in chiaro nel gioco pubblicato (dist/): si ricompone solo al tocco (src/resa/collegamenti.ts).
const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
export function controllaEmail(file) {
  return Object.entries(file).filter(([, t]) => EMAIL.test(t)).map(([p, t]) => `${p}: indirizzo email in chiaro («${t.match(EMAIL)[0]}»)`);
}


/** PO-196 (D-321): il gioco è uno solo, in 3D. `f`: percorso → testo di src, configurazione, CI e build. Niente mappa piatta, niente libreria
 *  2D, niente seconda build; e nessuna classe di stile che nessuna schermata usa (così gli stili di una versione tolta non restano). */
export function controllaSolo3d(f) {
  const guai = [], voci = Object.entries(f), VIETATI = [[/pixi/i, 'la libreria della mappa piatta'], [/VALMORA_3D|PROVA_3D/, 'la scelta fra due build'], [/dist-3d/, 'una seconda build'], [/Mappa di prima/i, 'il pulsante della mappa piatta']];
  for (const [p, t] of voci) {
    if (/^src\/resa\/(mappa|vignette)\//.test(p)) guai.push(`${p}: file della versione 2D`);
    if (p !== 'src/versione.ts') for (const [re, cosa] of VIETATI) if (re.test(t)) guai.push(`${p}: ${cosa} («${t.match(re)[0]}»)`);
  }
  const css = voci.filter(([p]) => /^src\/.*\.css$/.test(p)), codice = voci.filter(([p]) => /^src\/.*\.tsx?$/.test(p) && p !== 'src/versione.ts').map(([, t]) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '')).join('\n');
  const usate = new Set(codice.match(/[\w-]+/g)), composte = [...codice.matchAll(/([a-z][\w-]*-)\$\{/g)].map((x) => x[1]);
  const morte = new Set(css.flatMap(([, t]) => [...t.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.([a-zA-Z][\w-]*)(?=[^{}]*\{)/g)].map((x) => x[1])).filter((c) => !usate.has(c) && !composte.some((x) => c.startsWith(x))));
  if (css.length && codice && morte.size) guai.push(`classi di stile che nessuna schermata usa: ${[...morte].join(', ')}`);
  return guai;
}

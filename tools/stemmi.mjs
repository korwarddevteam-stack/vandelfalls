// D-125 (PO-109, passo S di docs/proposte/13-club.md §8.2): i 16 stemmi (13 club di Valmora + 3 di fuori città),
// disegnati da src/resa/stemma.tsx col server di vite (SSR) e misurati in Chromium alla misura vera (--avatar).
// Guardiano: per ogni club col simbolo nei dati (o nel piano, finché la principale non crea il file) il simbolo c'è
// (niente iniziali), sta dentro la forma (punti del simbolo campionati con isPointInFill/isPointInStroke), col lato
// maggiore almeno il 40% di quello dello stemma e ha il contrasto di C22-06. Rosso VALMORA_ROSSI=C62S01: i 12 simboli nuovi mancano.
// Uso: node tools/stemmi.mjs [cartella foto]   (senza cartella: solo il controllo)
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { apriBrowser } from './partite.mjs';

/** Il piano (13-club.md §2.2-2.4, §3): forma, simbolo e colori. I file in data/club/ vincono, quando ci sono. */
export const PIANO = {
  cinderwick_united: ['scudo', 'ciminiera', '#ff6a13', '#1a1a1a'], larkspire_athletic: ['tondo', 'collina', '#2fa7ff', '#ffffff'],
  calderholt_rovers: ['scudo', 'fontana', '#1e7b4a', '#f2c230'], mossgarth_town: ['tondo', 'arco', '#546e7a', '#c0ca33'],
  ollerbrook_town: ['rombo', 'ciak', '#00897b', '#cfd8dc'], quillhaven_albion: ['rombo', 'albero_cortile', '#1b2a6b', '#d62839'],
  saltmere_wanderers: ['scudo', 'pietra_miliare', '#5d4037', '#e9c46a'], pinegrove_rangers: ['tondo', 'pigna', '#6a1b9a', '#ffc107'],
  belltower_harriers: ['scudo', 'campanile', '#ec407a', '#263238'], waterline_city: ['rombo', 'onde', '#f5f5f5', '#0d47a1'],
  lookout_fc: ['scudo', 'torre_vedetta', '#c62828', '#f5f5f5'], domepark_villa: ['tondo', 'cupola', '#121212', '#f5f5f5'],
  tramway_borough: ['rombo', 'tram', '#fbc02d', '#1565c0'], railhead_county: ['scudo', 'fine_linea', '#b39ddb', '#311b92'],
  southwind_town: ['rombo', 'ancora', '#64dd17', '#ffffff'], wallgate_rovers: ['scudo', 'porta_mura', '#ffab91', '#37474f'],
};

const D128_CLUB = ['calderholt_rovers', 'quillhaven_albion', 'pinegrove_rangers', 'belltower_harriers'];

export function clubDaProvare() {
  const dati = Object.fromEntries(readdirSync('data/club').map((f) => JSON.parse(readFileSync(`data/club/${f}`, 'utf8'))).map((c) => [c.id, c]));
  return Object.entries(PIANO).map(([id, [forma, simbolo, primario, secondario]]) => {
    const d = dati[id];
    return { id, nome: `club.${id}`, colori: d?.colori ?? { primario, secondario }, stemma: d?.stemma ?? { forma, simbolo } };
  });
}

/** C22-06: in ogni stemma visibile il simbolo (o le iniziali) sta a ≥3:1 sulla forma; se no ha un contorno che sta a
 *  ≥3:1 sia sulla forma sia sul simbolo (WCAG 1.4.11, https://www.w3.org/TR/WCAG21/#non-text-contrast).
 *  Rosso VALMORA_ROSSI=C57S01: nessun contorno. */
export async function controllaStemmi(pagina, atteso, dove) {
  const deboli = await pagina.evaluate(() => {
    const rgb = (s) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    const lum = (v) => v.map((u) => { u /= 255; return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; }).reduce((s, u, i) => s + u * [0.2126, 0.7152, 0.0722][i], 0);
    const rap = (a, b) => { const [l1, l2] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p); return (l1 + 0.05) / (l2 + 0.05); };
    return [...document.querySelectorAll('svg.stemma')].filter((s) => s.getClientRects().length).flatMap((s) => {
      const forma = s.querySelector('.stemma-forma > *'), segno = s.querySelector('[data-simbolo] > *');
      if (!forma || !segno || !/^rgb/.test(getComputedStyle(forma).fill)) return [];
      const f = getComputedStyle(forma).fill, g = getComputedStyle(segno).fill;
      if (rap(f, g) >= 3) return [];
      const a = s.querySelector('[data-alone-stemma] > *'), c = a && getComputedStyle(a).fill;
      return c && rap(c, f) >= 3 && rap(c, g) >= 3 ? [] : [`${s.dataset.stemma} simbolo ${rap(f, g).toFixed(2)}:1${c ? `, contorno ${rap(c, f).toFixed(2)}:1` : ', senza contorno'}`];
    });
  });
  atteso(`${dove}: stemmi col simbolo poco visibile: ${[...new Set(deboli)].join('; ')} (C22-06)`, !deboli.length);
}

/** Pagina coi 16 stemmi alla misura vera; il CSS è quello del gioco (token, stile, stile-schermate, stile-c18). */
export async function paginaStemmi(browser, larghezza, rossi = '') {
  const v = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    if (rossi) for (const x of rossi.split(',')) globalThis[`__NO_${x}`] = true;
    const { Stemma } = await v.ssrLoadModule('/src/resa/stemma.tsx');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { createElement } = await import('react');
    const celle = clubDaProvare().map((c) => `<figure data-club="${c.id}" data-simbolo-atteso="${c.stemma.simbolo}">${renderToStaticMarkup(createElement(Stemma, { c }))}<figcaption>${c.id.split('_')[0]}</figcaption></figure>`).join('');
    const css = ['token.css', 'stile.css', 'stile-schermate.css', 'stile-c18.css'].map((f) => readFileSync(`src/resa/${f}`, 'utf8')).join('\n');
    const p = await browser.newPage({ viewport: { width: larghezza, height: 640 }, deviceScaleFactor: 2 });
    await p.setContent(`<html><head><style>${css}
      body { margin: 0; padding: var(--spazio-3); } .griglia { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--spazio-3); }
      figure { margin: 0; display: grid; justify-items: center; gap: var(--spazio-1); font: 600 var(--testo-mini) var(--font); }</style></head>
      <body><div class="griglia">${celle}</div></body></html>`);
    return p;
  } finally {
    if (rossi) for (const x of rossi.split(',')) delete globalThis[`__NO_${x}`];
    await v.close();
  }
}

/** Il guardiano: simbolo presente, dentro la forma, abbastanza grande; poi il contrasto (C22-06). */
export async function controllaStemmiTutti(pagina, atteso, dove) {
  const male = await pagina.evaluate(() => [...document.querySelectorAll('figure[data-club]')].flatMap((f) => {
    const svg = f.querySelector('svg.stemma'), id = f.dataset.club, out = [];
    const forma = svg.querySelector('.stemma-forma > *'), segni = [...svg.querySelectorAll('[data-simbolo] *')].filter((e) => e.isPointInFill);
    if (svg.querySelector('[data-simbolo] text')) return [`${id}: iniziali al posto del simbolo «${f.dataset.simboloAtteso}»`];
    // punti del simbolo su una griglia di 0,5 unità del disegno: ognuno deve stare dentro la forma
    const pt = svg.createSVGPoint(); let fuori = 0, alto = Infinity, basso = -Infinity, sinistra = Infinity, destra = -Infinity;
    for (let y = 0; y <= 50; y += 0.5) for (let x = 0; x <= 40; x += 0.5) {
      pt.x = x; pt.y = y;
      // dal disegno dello stemma allo spazio dell'elemento (il ciak sta in un gruppo ruotato)
      const dentroSegno = segni.some((e) => { const q = pt.matrixTransform(svg.getScreenCTM().inverse().multiply(e.getScreenCTM()).inverse()); return e.isPointInFill(q) || (getComputedStyle(e).stroke !== 'none' && parseFloat(getComputedStyle(e).strokeWidth) > 1 && e.isPointInStroke(q)); });
      if (!dentroSegno) continue;
      alto = Math.min(alto, y); basso = Math.max(basso, y); sinistra = Math.min(sinistra, x); destra = Math.max(destra, x);
      if (!forma.isPointInFill(pt)) fuori++;
    }
    if (fuori) out.push(`${id}: ${fuori} punti del simbolo fuori dalla forma`);
    // misura: il lato maggiore del simbolo (onde e collina sono larghe e basse) rispetto al lato dello stemma
    const quota = Math.max((basso - alto) / 50, (destra - sinistra) / 40), px = (svg.getBoundingClientRect().height * Math.max(basso - alto, ((destra - sinistra) * 50) / 40)) / 50;
    if (!(quota >= 0.4)) out.push(`${id}: simbolo di ${px.toFixed(1)} px, ${(quota * 100).toFixed(0)}% dello stemma (minimo 40%)`);
    return out;
  }));
  atteso(`${dove}: stemmi: ${male.join('; ')} (D-125)`, !male.length);
  // D-128 (PO-111): fontana, albero nel cortile, pigna e campanile ridisegnati. La lettura (pigna, non ananas) la giudica
  // il PO sulle foto; qui si controlla che il disegno sia quello nuovo. Rosso VALMORA_ROSSI=C83S01: i disegni di prima.
  const vecchi = await pagina.evaluate((ids) => ids.filter((id) => !document.querySelector(`figure[data-club="${id}"] [data-simbolo]`)?.getAttribute('data-simbolo')?.endsWith('@D-128')), D128_CLUB);
  atteso(`${dove}: stemmi col disegno di prima (D-128): ${vecchi.join(', ')}`, !vecchi.length);
  // C29-06: ogni tratto di un simbolo è largo almeno 1 px a schermo (a DPR 1 un tratto più sottile non si vede).
  // Rosso VALMORA_ROSSI=C92P01: le scaglie della pigna a 0,76 px.
  const sottili = await pagina.evaluate(() => [...document.querySelectorAll('figure[data-club] [data-simbolo] [stroke-width], figure[data-club] [data-simbolo] [stroke]')].filter((e) => e.getAttribute('fill') === 'none')
    .map((e) => ({ id: e.closest('figure').dataset.club, px: parseFloat(getComputedStyle(e).strokeWidth) * e.getScreenCTM().a })).filter((x) => x.px < 1).map((x) => `${x.id} ${x.px.toFixed(2)} px`));
  atteso(`${dove}: tratti dei simboli sotto 1 px: ${[...new Set(sottili)].join(', ')} (C29-06)`, !sottili.length);
  await controllaStemmi(pagina, atteso, dove);
}

export async function giraStemmi(larghezze, rossi = '', dir = '') {
  const errori = [], b = await apriBrowser(); if (dir) mkdirSync(dir, { recursive: true });
  try {
    for (const w of larghezze) {
      const p = await paginaStemmi(b, w, rossi);
      await controllaStemmiTutti(p, (m, ok) => { if (!ok) errori.push(m); }, `${w}px`);
      if (dir) await p.screenshot({ path: `${dir}/stemmi-${w}.png`, fullPage: true });
      await p.close();
    }
  } finally { await b.close(); }
  return errori;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const errori = await giraStemmi([360, 375, 412], process.env.VALMORA_ROSSI ?? '', process.argv[2]);
  console.log(errori.length ? errori.join('\n') : 'stemmi: nessun errore');
  process.exitCode = errori.length ? 1 : 0;
}

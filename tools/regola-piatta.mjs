// PO-192: la regola della serata sulla mappa piatta (app Android e «Mappa di prima»): ogni episodio con una regola, alla prima ondata,
// aperto da salvataggio (bot attento fino all'episodio prima). La riga si vede e non è tagliata (rosso C192V01), «Conferma» sta nello
// schermo e la pagina non scorre (rosso C192S01: la nota sulle risposte resta sotto la riga, e35 +32 px), la nota tolta è nell'aiuto.
// Uso a mano: node tools/regola-piatta.mjs <build> [cartella-foto]. Rossi: VALMORA_ROSSI.
import { existsSync, mkdirSync } from 'node:fs'; import { pazienza } from './attese.mjs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { leggiDati } from './dati-disco.mjs';
import { servi } from './foto.mjs';
import { missioniDai } from './foto-bozze.mjs';
import * as M from '../src/logica/missione.ts';
import { attenta } from '../src/logica/bot.ts';
import { creaCaso } from '../src/logica/caso.ts';
import { GAME_VERSION } from '../src/versione.ts';

export const VP_REGOLA = ['360x640', '360x760', '375x667', '412x830'];
// e35 a 360×640 scorreva di 24 px già nella 0.79.0, senza riga: la mappa è al minimo che tiene i posti toccabili
const SOGLIE = { '360x640 e35': 24 };

/** Un salvataggio all'inizio di ogni episodio con una regola. */
export function salvataggiRegola(cartella = 'data') {
  const dati = leggiDati(cartella), dich = new Map(dati['stato.json'].variabili.map((d) => [d.id, d])), { missioni, v0 } = missioniDai(cartella), out = [];
  let v = v0;
  for (const [i, m] of missioni.entries()) {
    const g = attenta(creaCaso(1), dich);
    let s = M.iniziaMissione(m, v, dich);
    if (m.regola) out.push({ ep: m.id, sal: JSON.stringify({ save_version: 2, game_version: GAME_VERSION, seme: 1, caso: 1, variabili: v, missioni_concluse: missioni.slice(0, i).map((x) => x.id), episodi: {}, genere: 'm', in_corso: s, rapporto_aperto: null }) });
    while (!M.missioneFinita(m, s)) {
      s = M.schiera(m, s, g.schiera(m, s));
      for (let c = M.chiamateAperte(m, s)[0]; c; c = M.chiamateAperte(m, s)[0]) s = M.rispondi(m, s, c.id, g.scegli(m, s, c), dich);
      s = M.chiudiOndata(m, s, dich);
    }
    v = M.concludiMissione(m, s, dich).variabili;
  }
  return out;
}

const misura = (p) => p.evaluate(() => {
  const r = document.querySelector('.schieramento .riga-regola'), c = document.querySelector('[data-azione="conferma"]')?.getBoundingClientRect();
  return { testo: r?.textContent ?? '', taglio: r ? r.scrollWidth - r.clientWidth : 0, scorre: document.documentElement.scrollHeight - innerHeight, conferma: !!c && c.top >= 0 && c.bottom <= innerHeight };
});

export async function giraRegolaPiatta({ build = 'dist', vps = VP_REGOLA, rossi = [], cartella = '' }) {
  const salvi = salvataggiRegola(), male = [], misure = [];
  if (salvi.length < 9) male.push(`regola: ${salvi.length} episodi con una regola, attesi almeno 9 (PO-192)`);
  if (cartella) mkdirSync(cartella, { recursive: true });
  const srv = await servi(build), url = `http://127.0.0.1:${srv.address().port}/`;
  const b = pazienza(await chromium.launch({ executablePath: process.env.VALMORA_CHROME ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined) }));
  try {
    await Promise.all(vps.map(async (vp) => {
      const [width, height] = vp.split('x').map(Number);
      for (const { ep, sal } of salvi) {
        const q = await b.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce' }), p = await q.newPage();
        await p.addInitScript(([xs, s]) => { for (const x of xs) globalThis[`__NO_${x}`] = true; localStorage.setItem('vandelfalls-salvataggio', s); }, [rossi, sal]);
        await p.goto(url);
        await p.getByRole('button', { name: 'Riprendi' }).click();
        await p.waitForSelector('.scena[data-scena="schieramento"] [data-azione="conferma"]');
        await p.waitForTimeout(500); // la mappa si adatta all'altezza dopo il primo disegno
        const x = await misura(p), chi = `${vp} ${ep}`, soglia = SOGLIE[chi] ?? 0;
        misure.push({ chi, ...x });
        if (!x.testo) male.push(`${chi}: la regola non si legge nello schieramento (PO-192)`);
        if (x.taglio > 0) male.push(`${chi}: la riga della regola è tagliata di ${x.taglio} px (PO-192)`);
        if (x.scorre > soglia) male.push(`${chi}: con la regola la pagina scorre di ${x.scorre} px (soglia ${soglia}, PO-192)`);
        if (!x.conferma) male.push(`${chi}: «Conferma» fuori dallo schermo con la regola (PO-192)`);
        if (cartella) await p.screenshot({ path: join(cartella, `${vp}-regola-${ep}.png`) });
        await p.click('[data-azione="aiuto"]');
        const nota = await p.evaluate(() => [...document.querySelectorAll('[data-nota-unita], [data-aiuto]')].some((e) => e.getClientRects().length && e.textContent.includes('Le risposte che costano unità')));
        if (!nota) male.push(`${chi}: la nota sulle risposte che costano unità non si legge né sotto le unità né nell'aiuto (PO-192, D-183)`);
        await q.close();
      }
    }));
  } finally { await b.close(); srv.close(); }
  return { male, misure };
}

if (process.argv[1]?.endsWith('regola-piatta.mjs')) {
  const g = await giraRegolaPiatta({ build: process.argv[2] ?? 'dist', cartella: process.argv[3] ?? '', rossi: (process.env.VALMORA_ROSSI ?? '').split(',').filter(Boolean) });
  for (const x of g.misure) console.log(JSON.stringify(x));
  console.log(g.male.length ? g.male.join('\n') : 'regola-piatta: nessun problema');
  process.exit(g.male.length ? 1 : 0);
}

// Gioca il primo episodio dentro la pagina, qualunque sia il telefono: `t` è chi guida ({ js, scatta }).
export const attendi = (ms) => new Promise((ok) => setTimeout(ok, ms));
/** Dove finiscono le righe del resoconto. */
export const dico = (riga) => (globalThis.__dico ?? console.log)(riga);
const PAZIENZA = 4; // sul Mac in cloud il 3D lo disegna il processore: si aspetta di più, non si misura il tempo
export const problemi = [], misure = [];
export const atteso = (cosa, ok) => { dico(`${ok ? '✔' : '✘'} ${cosa}`); if (!ok) problemi.push(cosa); return ok; };
export const nota = (cosa) => { dico(`  · ${cosa}`); misure.push(cosa); };

export const SPIA = `(() => { if (window.__spia) return 1; const s = window.__spia = { errori: [], persi: 0, tocchi: [] };
  addEventListener('error', (e) => s.errori.push(String(e.message))); addEventListener('unhandledrejection', (e) => s.errori.push('promessa: ' + String(e.reason && e.reason.message || e.reason)));
  const v = console.error; console.error = (...a) => { s.errori.push(a.map(String).join(' ').slice(0, 300)); v(...a); };
  for (const x of ['webglcontextlost', 'webglcontextrestored']) document.addEventListener(x, () => { if (x === 'webglcontextlost') s.persi++; (globalThis.__dico || console.log)('  · evento ' + x + ' (pagina ' + document.visibilityState + ')'); }, true); addEventListener('error', (e) => (globalThis.__dico || console.log)('  · errore ' + e.message + ' ' + String(e.error && e.error.stack || '').slice(0, 500).split(String.fromCharCode(10)).join(' < '))); document.addEventListener('visibilitychange', () => (globalThis.__dico || console.log)('  · pagina ' + document.visibilityState)); addEventListener('pointerdown', (e) => s.tocchi.push([Math.round(e.clientX), Math.round(e.clientY)]), true); return 1; })()`;
const STATO = `(() => { const m = document.querySelector('main'), p = document.querySelector('.palco'); return { n: m ? m.dataset.schermata : '', pronta: !!p && p.dataset.pronta === 'si', tre: !!p && p.dataset.mappa === '3d', ondata: m ? m.dataset.ondata : '',
  avviso: document.querySelector('[data-errore-carica]') ? document.querySelector('[data-errore-carica]').dataset.erroreCarica : '', largo: innerWidth, alto: innerHeight, scorre: document.documentElement.scrollWidth - innerWidth, giu: document.documentElement.scrollHeight - innerHeight,
  ferma: (() => { const s = document.querySelectorAll('.scena'); return s.length === 1 && getComputedStyle(s[0]).opacity === '1' && !document.querySelector('.palco[data-vola]'); })() }; })()`;
/** Pulsanti visibili che finiscono sotto l'orologio, sotto la linea in basso o fuori dallo schermo. */
const FUORI = (sopra, sotto) => `[...document.querySelectorAll('button, a, .home-logo, h1, h2, .fumetto')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && document.elementsFromPoint(Math.min(innerWidth - 1, Math.max(0, r.x + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.y + r.height / 2))).includes(e); }).map((e) => { const r = e.getBoundingClientRect(), nome = (e.dataset.azione || e.getAttribute('aria-label') || e.textContent).trim().slice(0, 40); return r.top < ${sopra} ? nome + ': comincia a ' + Math.round(r.top) + ' px dal bordo alto' : r.bottom > innerHeight - ${sotto} + 1 ? nome + ': finisce a ' + Math.round(innerHeight - r.bottom) + ' px dal bordo basso' : r.left < -1 || r.right > innerWidth + 1 ? nome + ': esce di lato' : ''; }).filter(Boolean)`;
const CLIC = (scelte) => `(() => { for (const s of ${JSON.stringify(scelte)}) { const e = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getClientRects().length); if (e) { e.click(); return s; } } return ''; })()`;
export const conTesto = (testo) => `[...document.querySelectorAll('button')].find((e) => e.textContent.includes('${testo}'))`;
const AVANTI = ['[data-genere="m"]', '[data-azione="guida-salta"]', '[data-azione="film-avanti"]', '[data-conferma]', '[data-episodio="e01"] .settore-punto', 'button[data-episodio="e01"]', ...['avvia-episodio', 'passo', 'inizia', 'rapporto', 'avanti', 'continua'].map((x) => `.scena [data-azione="${x}"]`), '.scena button.pulsante'];

export const stato = async (t) => await t.js(STATO) ?? {};
export async function finche(t, prova, secondi = 60) { let s = {}; for (let k = 0; k < secondi * 2 * PAZIENZA; k++) { s = await stato(t); if (prova(s)) return s; await attendi(500); } return s; }
export const pronta = (t, secondi = 60) => finche(t, (s) => s.pronta && s.ferma, secondi);

export async function guarda(t, nome, foto = true) {
  const s = await pronta(t, 40); await attendi(1500); if (foto) await t.scatta(nome);
  if (s.scorre > 0) atteso(`${nome}: la pagina scorre di lato di ${s.scorre} px`, false);
  if (s.giu > 0) nota(`${nome}: la pagina è più alta dello schermo di ${s.giu} px`);
  for (const x of await t.js(FUORI(...t.margini)) ?? []) nota(`${nome}: ${x}`);
  return s;
}
/** Dalla schermata dov'è fino a `fine`, fotografando ogni schermata nuova. */
export async function giocaFinoA(t, fine, passi = 400) {
  const viste = new Set(); let qui = '', volte = 0;
  for (let i = 0; i < passi; i++) {
    const s = await finche(t, (x) => x.n && x.ferma, 60);
    if (s.avviso) throw new Error(`avviso «${s.avviso}»`);
    if (s.n !== qui) { qui = s.n; volte = 0; dico(`  → ${s.n}${s.ondata ? ` (ondata ${s.ondata})` : ''}`); }
    if (!viste.has(s.n)) { viste.add(s.n); await guarda(t, `${t.nome}-${t.conta++}-${s.n}`); }
    if (s.n === fine) return viste;
    if (++volte > 60) throw new Error(`fermo sulla schermata «${s.n}»`);
    if (s.n === 'schieramento') await schiera(t);
    else if (s.n === 'chiamata') { if (!await t.js(CLIC(['[data-conferma]']))) if (!await t.js(CLIC(['[data-opzione]']))) await t.js(CLIC(AVANTI)); }
    else await t.js(CLIC(AVANTI));
    await attendi(700);
  }
  throw new Error(`non si arriva a «${fine}», fermo a «${qui}»`);
}
async function schiera(t) {
  const posti = await t.js(`[...document.querySelectorAll('.palco [data-settore]')].filter((e) => { const b = e.querySelector('.settore-punto'); return b && !b.disabled; }).sort((a, b) => !!b.querySelector('[data-bisogno]') - !!a.querySelector('[data-bisogno]')).map((e) => e.dataset.settore)`);
  let messe = 0;
  for (let giro = 0; giro < 3; giro++) for (const p of posti) {
    await t.js(CLIC([`[data-settore="${p}"] .settore-punto`])); await attendi(500);
    if (await t.js(CLIC([`[data-posto="${p}"] [data-metti]`]))) { messe++; await attendi(250); if (messe === 2 && !t.scheda) { t.scheda = true; await guarda(t, `${t.nome}-${t.conta++}-manda-unita`); } }
  }
  dico(`  unità mandate: ${messe} su ${posti.length} posti`);
  await t.js(CLIC(['[data-azione="conferma"]'])); await attendi(600); await t.js(CLIC(['[data-azione="conferma-davvero"]']));
  await finche(t, (s) => s.n !== 'schieramento', 30);
}
export async function errori(t, quando) {
  const s = await t.js('window.__spia') ?? { errori: [], persi: 0 };
  atteso(`${quando}: nessun errore del gioco${s.errori.length ? ` (${[...new Set(s.errori)].join(' | ').slice(0, 600)})` : ''}`, !s.errori.length);
  atteso(`${quando}: la scena 3D non è mai caduta (${s.persi})`, !s.persi);
}

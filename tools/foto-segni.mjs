// I segni dell'ultima risposta sulla mappa (PO-085, C20-07): usati dal giro foto (tools/foto.mjs), passano da tools/foto-c17.mjs.
import { statoSalvato } from './foto-c17.mjs';

/** I segni durano 1,8 s: a macchina carica la lettura arrivava dopo e li dava per mancanti (0.75.0, e13 a 360: a ogni giro risposte
 *  diverse). Si registrano a ogni quadro, ma solo da quando il salvataggio contiene la risposta: prima sono ancora quelli della
 *  risposta precedente. Vale l'ultimo gruppo visto, con l'ultima posizione. */
export const registraSegni = (pagina) => pagina.evaluate(() => {
  const salvataggio = () => localStorage.getItem('vandelfalls-salvataggio') ?? '', prima = salvataggio();
  const giro = (globalThis.__giroSegni = (globalThis.__giroSegni ?? 0) + 1); globalThis.__segniVisti = [];
  const leggi = () => {
    if (salvataggio() === prima) return;
    const ora = [...document.querySelectorAll('[data-segno]')].map((x) => { const r = x.getBoundingClientRect(), [dove, tipo] = x.dataset.segno.split(':'); return { dove, tipo, testo: x.textContent, vista: r.top >= 0 && r.bottom <= innerHeight }; });
    if (ora.length) globalThis.__segniVisti = ora;
  };
  const quadro = () => { if (globalThis.__giroSegni !== giro) return; leggi(); requestAnimationFrame(quadro); };
  requestAnimationFrame(quadro);
});

/** PO-085, C20-07: dopo la risposta, i segni sulla mappa sono quelli degli effetti che CAMBIANO lo stato (stato prima
 *  e dopo dal salvataggio); una chiamata senza settore ha il suo segno al centro (settore «»); le squadre dicono il
 *  verso («+⚑» in arrivo, «−⚑» richiamate); i segni stanno nella finestra. */
export async function controllaSegni(pagina, atteso, c, op, dove, prima) {
  if ((await pagina.getAttribute('.mappa', 'data-mappa').catch(() => null)) === null) return;
  const o = c.opzioni.find((x) => x.id === op), dopo = await statoSalvato(pagina);
  const cambia = (k, x) => !prima || !dopo || (prima[k]?.[x] ?? 0) !== (dopo[k]?.[x] ?? 0);
  const voluti = new Set(), squadre = [];
  for (const e of o?.effetti ?? []) {
    if ('pressione' in e && e.valore) voluti.add(e.pressione);
    if ('tensione' in e && e.valore && cambia('tensione', e.tensione)) voluti.add(e.tensione);
    if ('riserva' in e && e.valore && cambia('riserva', e.riserva)) { voluti.add(c.settore ?? ''); squadre.push(e.valore < 0 ? '+⚑' : '−⚑'); }
  }
  await pagina.waitForTimeout(60); // la mappa può tornare in vista (C20-07)
  const segni = await pagina.evaluate(() => globalThis.__segniVisti);
  const a = [...voluti].sort().join(','), b = [...new Set(segni.map((x) => x.dove))].sort().join(',');
  atteso(`${dove}: segni sulla mappa su «${b}», gli effetti che cambiano lo stato toccano «${a}» (PO-085, C20-07)`, a === b);
  const viste = segni.filter((x) => x.tipo === 'squadra').map((x) => x.testo).sort().join(' '), attese = squadre.sort().join(' ');
  atteso(`${dove}: squadre «${viste}», servono «${attese}» (C20-07)`, viste === attese);
  const fuori = segni.filter((x) => !x.vista).map((x) => x.dove || 'centrale');
  atteso(`${dove}: segni fuori dalla finestra su ${fuori.join(', ')} (C20-07)`, !fuori.length);
}

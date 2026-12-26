// PO-193: dove serve davvero intervenire. Prima di schierare i posti dove l'ondata porta gente erano verdi come gli altri: chi gioca
// spargeva le unità alla cieca. Qui si dice, per ogni posto, se è in pericolo e se le unità messe bastano. Niente numeri (D-055).
// Pura: la stima è la chiusura vera dell'ondata (chiudiOndata) sullo stato di adesso, come previsione.ts: regole della serata,
// unità fisse ed effetti in arrivo compresi. Le risposte alle chiamate possono ancora cambiarla: «per ora».
import { chiamateAperte, chiudiOndata, opzioniValide, rispondi, sogliaTensione, type InCorso, type RapportoOndata } from './missione.ts';
import type { Chiamata, Dichiarazione, Disposizione, Missione } from './tipi.ts';

type Dich = Map<string, Dichiarazione>;
/** Da questa pressione un evento è grave (la stessa soglia di D-129). */
export const GRAVE = 4;
export type Pericolo = 'urgente' | 'attento' | 'calmo';
export interface Bisogno { pericolo: Pericolo; /** che cosa succede lì, il più pesante per primo */ eventi: string[]; regge: boolean }

/** Come finirebbe l'ondata con questo schieramento, se le chiamate ancora aperte non cambiassero nulla. */
function stima(m: Missione, s: InCorso, d: Disposizione, dich: Dich): RapportoOndata {
  let x: InCorso = { ...s, disposizione: d };
  for (let a = chiamateAperte(m, x); a.length; a = chiamateAperte(m, x)) x = { ...x, risposte: { ...x.risposte, ...Object.fromEntries(a.map((c) => [c.id, '—'])) } };
  return chiudiOndata(m, x, dich).rapporti.at(-1)!;
}

const grave = (m: Missione, r: RapportoOndata, k: string) => (r.scoperto[k] ?? 0) >= GRAVE || ((r.scoperto[k] ?? 0) > 0 && (r.tensione[k] ?? 0) > sogliaTensione(m));

/** Di ogni posto: quanto è in pericolo se resta vuoto, e se con «d» regge. */
export function bisogni(m: Missione, s: InCorso, d: Disposizione, dich: Dich): Record<string, Bisogno> {
  const vuoto = stima(m, s, {}, dich), ora = stima(m, s, d, dich), eventi = m.ondate[s.ondata - 1]?.eventi ?? [];
  return Object.fromEntries(m.mappa.settori.map(({ id }) => {
    const peso = (tipo: string) => eventi.filter((e) => e.settore === id && e.tipo === tipo).reduce((a, e) => a + e.pressione, 0);
    return [id, {
      pericolo: !(vuoto.scoperto[id] ?? 0) ? 'calmo' : grave(m, vuoto, id) ? 'urgente' : 'attento',
      eventi: [...new Set(vuoto.causa?.[id]?.eventi ?? [])].sort((a, b) => peso(b) - peso(a)), regge: !(ora.scoperto[id] ?? 0),
    }];
  }));
}

/** I posti dal più in pericolo: a parità, l'ordine della mappa. */
export const perUrgenza = (b: Record<string, Bisogno>): string[] => { const peso = { urgente: 0, attento: 1, calmo: 2 }; return Object.keys(b).sort((x, y) => peso[b[x]!.pericolo] - peso[b[y]!.pericolo]); };

/** PO-194: i posti che cedono se l'ondata si chiude così, dal più in pericolo. */
export const cheCedono = (b: Record<string, Bisogno>): string[] => perUrgenza(b).filter((k) => !b[k]!.regge);

/** La chiamata: «urgente» se le unità che ci sono non tengono e la tensione arriva in alto, «regge» se il posto tiene qualunque cosa
 *  rispondi, «attento» negli altri casi. Null se la chiamata non riguarda un posto. */
export function statoChiamata(m: Missione, s: InCorso, c: Chiamata, dich: Dich): 'urgente' | 'attento' | 'regge' | null {
  const k = c.settore; if (!k || !s.disposizione) return null;
  const ora = stima(m, s, s.disposizione, dich);
  if ((ora.scoperto[k] ?? 0) > 0) return (ora.tensione[k] ?? 0) >= GRAVE ? 'urgente' : 'attento';
  const tiene = opzioniValide(c, s, m).every((o) => { const x = rispondi(m, s, c.id, o.id, dich); return !(stima(m, x, x.disposizione!, dich).scoperto[k] ?? 0); });
  return tiene ? 'regge' : 'attento';
}

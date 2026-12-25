// PO-178 pacchetto C (D-302): la «serata a sorpresa». Tre ondate prese da tre episodi già superati, diverse ogni giorno, uguali per
// tutto il giorno (stesso giorno e stessi episodi superati = stessa serata). Pura: il giorno arriva da fuori.
// Ogni ondata si gioca col motore di sempre, da sola: tensione e riserva a zero, variabili di quell'episodio. Non tocca la storia:
// niente variabili, stelle o registro; resta solo il punteggio della serata.
// Punti di un'ondata: 3 nessun settore scoperto; 2 uno solo; 1 di più, ma nessuno degenerato; 0 se uno degenera.
import { creaCaso } from './caso.ts';
import { iniziaMissione, settoriDegenerati, type InCorso, type RapportoOndata } from './missione.ts';
import { semeDa } from './partita.ts';
import type { Dichiarazione, Missione, Variabili } from './tipi.ts';

export const TAPPE = 3;
export const PUNTI_ONDATA = 3;
export interface Tappa { missione: string; ondata: number }
export interface Serata { giorno: string; tappe: Tappa[]; punti: number[] }
export interface Serate { giocate: number; migliore: number; ultimo: string; punti: number }

/** La serata del giorno, o null se gli episodi superati sono meno di tre. Le ondate vanno in crescendo: prima, poi, finale. */
export function serataDi(giorno: string, superate: readonly Missione[]): Serata | null {
  if (superate.length < TAPPE) return null;
  const caso = creaCaso(`serata:${giorno}`), resto = [...superate], tappe: Tappa[] = [];
  for (let i = 0; i < TAPPE; i++) {
    const m = resto.splice(caso.intero(0, resto.length - 1), 1)[0]!, n = m.ondate.length;
    tappe.push({ missione: m.id, ondata: i === 0 ? 1 : i === TAPPE - 1 ? n : caso.intero(2, Math.max(2, n - 1)) });
  }
  return { giorno, tappe, punti: [] };
}

export const serataFinita = (s: Serata): boolean => s.punti.length >= s.tappe.length;
export const totale = (s: Pick<Serata, 'punti'>): number => s.punti.reduce((a, b) => a + b, 0);

/** Lo stato di partenza della tappa: quell'ondata, da sola. */
export function iniziaTappa(m: Missione, t: Tappa, s: Pick<Serata, 'giorno'>, variabili: Variabili, d: Map<string, Dichiarazione>): InCorso {
  const { partenze: _, ...ic } = iniziaMissione(m, variabili, d, semeDa(`serata:${s.giorno}:${t.missione}:${t.ondata}`));
  return { ...ic, ondata: t.ondata };
}

export function puntiOndata(m: Missione, r: RapportoOndata): number {
  if (settoriDegenerati(m, r).length) return 0;
  const scoperti = Object.values(r.scoperto).filter((n) => n > 0).length;
  return scoperti === 0 ? PUNTI_ONDATA : scoperti === 1 ? 2 : 1;
}

/** Il registro delle serate dopo una serata finita: conta una volta al giorno, e del giorno tiene il punteggio migliore. */
export function segnaSerata(prima: Serate | null | undefined, s: Serata): Serate {
  const n = totale(s), oggi = prima?.ultimo === s.giorno;
  return { giocate: (prima?.giocate ?? 0) + (oggi ? 0 : 1), migliore: Math.max(prima?.migliore ?? 0, n), ultimo: s.giorno, punti: oggi ? Math.max(prima!.punti, n) : n };
}

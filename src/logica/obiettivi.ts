// PO-178 pacchetto C (D-302): tre obiettivi per episodio, per tornarci. Puro. Si contano solo gli episodi superati e, una volta
// presi, restano (come il risultato migliore). Le soglie stanno in obiettivi.json: le calcola tools/obiettivi.mjs giocando ogni
// episodio, così nessun obiettivo è impossibile (tests/obiettivi lo rigioca).
// - coperte: almeno N ondate senza nessun settore scoperto
// - risparmio: le risposte impegnano al massimo N unità
// - filato: superato senza ripartire da un'ondata (PO-060)
import type { EsitoMissione, InCorso } from './missione.ts';
import type { Missione } from './tipi.ts';

export const OBIETTIVI = ['coperte', 'risparmio', 'filato'] as const;
export type Obiettivo = (typeof OBIETTIVI)[number];
export interface Soglie { coperte: number; risparmio: number }
export type TabellaObiettivi = Record<string, Soglie>;

/** Ondate chiuse senza settori scoperti. */
export const ondateCoperte = (r: Pick<EsitoMissione, 'rapporti'>): number => r.rapporti.filter((x) => Object.values(x.scoperto).every((n) => n === 0)).length;

/** Unità impegnate dalle risposte date (effetti «riserva» negativi). */
export function unitaImpegnate(m: Missione, scelte: InCorso['scelte']): number {
  let n = 0;
  for (const s of scelte) {
    const o = m.ondate[s.ondata - 1]?.chiamate?.find((c) => c.id === s.chiamata)?.opzioni.find((x) => x.id === s.opzione);
    for (const e of o?.effetti ?? []) if ('riserva' in e && e.valore < 0) n -= e.valore;
  }
  return n;
}

/** Ripartito da un'ondata: il seme di partita è cambiato rispetto a quello dell'inizio (partita.ts, semeRipartenza). */
export const ripartito = (s: Pick<InCorso, 'seme' | 'partenze'>): boolean => (s.partenze?.[1]?.seme ?? s.seme ?? 0) !== (s.seme ?? 0);

/** Gli obiettivi presi in questo tentativo; nessuno se l'episodio è fallito. */
export function obiettiviPresi(m: Missione, r: EsitoMissione, ic: Pick<InCorso, 'seme' | 'partenze'>, soglie: Soglie | undefined): Obiettivo[] {
  if (r.esito.fallita || !soglie) return [];
  const ok: Record<Obiettivo, boolean> = {
    coperte: ondateCoperte(r) >= soglie.coperte, risparmio: unitaImpegnate(m, r.scelte) <= soglie.risparmio, filato: !ripartito(ic),
  };
  return OBIETTIVI.filter((x) => ok[x]);
}

/** Unione, nell'ordine di sempre: un obiettivo preso non si perde. */
export const unisciObiettivi = (a: readonly string[] | undefined, b: readonly Obiettivo[]): Obiettivo[] => OBIETTIVI.filter((x) => a?.includes(x) || b.includes(x));

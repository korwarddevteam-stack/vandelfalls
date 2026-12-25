// PO-181: perché si perde. L'esito dipende dalla tensione più alta vista nella serata: se in un'ondata un settore supera la
// soglia (sogliaTensione) l'episodio è perso, anche se poi si calma. Qui si dice in quale ondata e in quali settori è successo,
// così il rapporto lo mostra subito e il verbale lo ripete. Pura: legge i rapporti, non cambia niente.
import { spento } from '../interruttori.ts';
import { sogliaTensione, type RapportoOndata } from './missione.ts';
import type { Missione } from './tipi.ts';

/** I settori che in quest'ondata hanno superato la soglia oltre cui non si vince più, nell'ordine della mappa.
 *  Rosso __NO_C180S01: nessuno (il rapporto tace, come prima). */
export function settoriPersi(m: Missione, r: Pick<RapportoOndata, 'tensione' | 'picco'>): string[] {
  if (spento('C180S01')) return [];
  const soglia = sogliaTensione(m);
  return m.mappa.settori.filter(({ id }) => (r.picco?.[id] ?? r.tensione[id] ?? 0) > soglia).map(({ id }) => id);
}

export interface Decisiva { n: number; settori: string[] }

/** La prima ondata in cui la serata è sfuggita di mano, coi suoi settori; null se non è successo. */
export function ondataDecisiva(m: Missione, rapporti: RapportoOndata[]): Decisiva | null {
  for (const r of rapporti) { const settori = settoriPersi(m, r); if (settori.length) return { n: r.n, settori }; }
  return null;
}

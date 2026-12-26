// PO-193: dalla 0.81.0 ogni episodio ha più unità. I casi dei collaudi si rigiocano con quelle di allora (0.80.0): con più unità la
// partita sarebbe un'altra e il caso non ci sarebbe più. Le soglie dei guardiani non cambiano.
import { readFileSync } from 'node:fs';
import type { Missione } from '../../src/logica/tipi.ts';

const PRIMA = JSON.parse(readFileSync('tests/dati/unita-prima-po193.json', 'utf8')) as Record<string, Record<string, number>>;
export function comeAllora(m: Missione): Missione {
  const n = PRIMA[m.id]; if (!n) throw new Error(`${m.id}: mancano le unità di allora`);
  return { ...m, mappa: { ...m.mappa, risorse: Object.fromEntries(Object.entries(m.mappa.risorse).map(([r, x]) => [r, r in n ? { ...x, quantita: n[r]! } : x])) } } as Missione;
}

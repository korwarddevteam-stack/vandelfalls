// PO-183: il soccorso non copre; dove il settore regge, la tensione torna a zero invece di dimezzarsi. Rosso __NO_C183S01: si dimezza.
import { afterEach, describe, expect, it } from 'vitest';
import { leggiDati } from '../tools/dati-disco.mjs';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { chiudiOndata, iniziaMissione } from '../src/logica/missione.ts';
import type { Dichiarazione, Disposizione, Missione } from '../src/logica/tipi.ts';

const d = leggiDati() as Record<string, unknown>, e09 = d['missioni/e09.json'] as Missione;
const dich = new Map((d['stato.json'] as { variabili: Dichiarazione[] }).variabili.map((x) => [x.id, x]));
const g = globalThis as Record<string, unknown>; afterEach(() => { delete g.__NO_C183S01; });
const K = 'tangenziale';
/** tensione a fine ondata in tangenziale, partendo da 6, con una pressione di 4 */
const dopo = (x: Record<string, number>) => {
  const m: Missione = { ...e09, ondate: [{ ...e09.ondate[0]!, chiamate: [], eventi: [{ id: 'x', tipo: 'arrivo', settore: K, pressione: 4 }] }] };
  const s = iniziaMissione(m, variabiliIniziali(dich.values()), dich), disp: Disposizione = Object.fromEntries(Object.entries(x).map(([r, n]) => [r, { [K]: n }]));
  return chiudiOndata(m, { ...s, tensione: { ...s.tensione, [K]: 6 }, disposizione: disp }, dich).tensione[K];
};

describe('soccorso (PO-183, prova in e09)', () => {
  it('se il settore regge, la tensione torna a zero', () => { expect(dopo({ squadre: 2 })).toBe(3); expect(dopo({ squadre: 2, soccorso: 1 })).toBe(0); });
  it('da solo non copre: la tensione sale come se non ci fosse', () => { expect(dopo({ soccorso: 1 })).toBe(dopo({})); });
  it('rosso __NO_C183S01: si dimezza come con le altre unità', () => { g.__NO_C183S01 = true; expect(dopo({ squadre: 2, soccorso: 1 })).toBe(3); });
});

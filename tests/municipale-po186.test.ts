// PO-186: la municipale (e23) tiene la strada come una squadra e dimezza le auto in sosta; nelle curve e sul piazzale non serve.
import { describe, expect, it } from 'vitest';
import { leggiDati } from '../tools/dati-disco.mjs';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { chiudiOndata, iniziaMissione } from '../src/logica/missione.ts';
import { aCosaServe } from '../src/resa/serve.ts';
import type { Dichiarazione, Disposizione, Missione } from '../src/logica/tipi.ts';

const d = leggiDati() as Record<string, unknown>, e23 = d['missioni/e23.json'] as Missione, testi = d['testi/it/comune.json'] as Record<string, string>;
const dich = new Map((d['stato.json'] as { variabili: Dichiarazione[] }).variabili.map((x) => [x.id, x]));
const resta = (tipo: string, settore: string, r: string) => {
  const m: Missione = { ...e23, ondate: [{ ...e23.ondate[0]!, chiamate: [], eventi: [{ id: 'x', tipo, settore, pressione: 4 }] }] }, disp: Disposizione = { [r]: { [settore]: 1 } };
  return chiudiOndata(m, { ...iniziaMissione(m, variabiliIniziali(dich.values()), dich), disposizione: disp }, dich).rapporti[0]!.scoperto[settore];
};
describe('municipale (PO-186, prova in e23)', () => {
  it('da sola tiene un parcheggio con pressione 4, una squadra no', () => { expect(resta('sosta', 'parcheggi', 'municipale')).toBe(0); expect(resta('sosta', 'parcheggi', 'squadre')).toBe(2); });
  it('negli altri casi in strada vale come una squadra', () => { expect(resta('arrivo', 'casello', 'municipale')).toBe(resta('arrivo', 'casello', 'squadre')); });
  it('nelle curve e sul piazzale non copre', () => { for (const s of ['curva_ospiti', 'piazzale']) expect(resta('folla', s, 'municipale')).toBe(4); });
  it('la frase dice il vero', () => { expect(aCosaServe(e23, 'municipale', (k) => testi[k]!)).toBe('In strada vale come una squadra, e dimezza il peso delle auto in sosta. Altrove non serve.'); });
});

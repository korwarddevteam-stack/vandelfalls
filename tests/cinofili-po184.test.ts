// PO-184: i cinofili (e16) dimezzano i furgoni sospetti e gli arrivi, non i cortei; da soli non coprono.
import { describe, expect, it } from 'vitest';
import { leggiDati } from '../tools/dati-disco.mjs';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { chiudiOndata, iniziaMissione } from '../src/logica/missione.ts';
import { aCosaServe } from '../src/resa/serve.ts';
import type { Dichiarazione, Disposizione, Missione } from '../src/logica/tipi.ts';

const d = leggiDati() as Record<string, unknown>, e16 = d['missioni/e16.json'] as Missione, testi = d['testi/it/comune.json'] as Record<string, string>;
const dich = new Map((d['stato.json'] as { variabili: Dichiarazione[] }).variabili.map((x) => [x.id, x]));
const resta = (tipo: string, x: Record<string, number>) => {
  const m: Missione = { ...e16, ondate: [{ ...e16.ondate[0]!, chiamate: [], eventi: [{ id: 'x', tipo, settore: 'magazzino', pressione: 4 }] }] };
  const disp: Disposizione = Object.fromEntries(Object.entries(x).map(([r, n]) => [r, { magazzino: n }]));
  return chiudiOndata(m, { ...iniziaMissione(m, variabiliIniziali(dich.values()), dich), disposizione: disp }, dich).rapporti[0]!.scoperto.magazzino;
};
describe('cinofili (PO-184, prova in e16)', () => {
  it('dimezzano furgone e arrivo, non il corteo; il mediatore il contrario', () => {
    expect(['furgone', 'arrivo', 'corteo'].map((t) => resta(t, { cinofili: 1 }))).toEqual([2, 2, 4]);
    expect(['furgone', 'arrivo', 'corteo'].map((t) => resta(t, { mediatore: 1 }))).toEqual([4, 4, 2]);
  });
  it('con una squadra il furgone è coperto', () => { expect(resta('furgone', { cinofili: 1, squadre: 1 })).toBe(0); });
  it('la frase dice il vero', () => { expect(aCosaServe(e16, 'cinofili', (k) => testi[k]!)).toBe("Dove c'è un furgone sospetto o un arrivo di tifosi, ne dimezzano il peso. Da soli non bastano: affianca squadre o steward."); });
});

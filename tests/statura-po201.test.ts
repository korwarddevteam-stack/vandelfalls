// PO-201: nessun gigante. Ogni persona messa in scena prende l'altezza da statura.ts; una misura scritta a mano è un difetto.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STATURA } from '../src/resa/mappa3d/statura.ts';

const leggi = (f: string) => readFileSync(`src/resa/mappa3d/${f}.ts`, 'utf8');
/** Le persone con un'altezza scritta a mano: «h: 4.6, colore…» in attori.ts, quinto valore di uno(…) in comparse.ts. */
const aMano = (testo: string) => [...testo.matchAll(/\bh: [\d.]+,(?: divisa: true,)? colore/g), ...testo.matchAll(/\buno\(c, [^;]*?(?:k\('[^']+'\)|tinta\(c, i(?: \+ 1)?\)|primario), \d+(?:\.\d+)?[,)]/g)].map((x) => x[0]);

describe('una scala sola per le persone', () => {
  it('adulti fra 1,9 e 2,3: il più alto supera il più basso di un quinto', () => {
    for (const k of ['gente', 'divisa', 'calciatore'] as const) { expect(STATURA[k]).toBeGreaterThanOrEqual(STATURA.min); expect(STATURA[k]).toBeLessThanOrEqual(STATURA.max); }
    expect(STATURA.max / STATURA.min).toBeLessThan(1.25); expect(STATURA.bimbo).toBeLessThan(STATURA.min);
  });
  it('nessuna altezza scritta a mano in attori e comparse', () => { expect([...aMano(leggi('attori')), ...aMano(leggi('comparse'))]).toEqual([]); });
  it('spalti, cortei e mucchi stanno nella stessa scala', () => {
    const xs = [/h = ([\d.]+) \+ r\(\) \* ([\d.]+); m\.setMatrixAt/, /h: ([\d.]+) \+ r\(\) \* ([\d.]+) \}/].map((r) => r.exec(leggi('gente3d'))!).concat([/tinta\(c, i\), ([\d.]+) \+ \(i % 3\) \* ([\d.]+)/.exec(leggi('comparse'))!]);
    xs.forEach((x, i) => { expect(Number(x[1])).toBeGreaterThanOrEqual(STATURA.min); expect(Number(x[1]) + Number(x[2]) * (i === 2 ? 2 : 1)).toBeLessThanOrEqual(STATURA.max + 1e-9); });
  });
  it('rosso: le misure di prima (capo della curva 4,6, tizio 3,8) si vedono', () => {
    expect(aMano("xs.push({ x: -23, y: 2.6, z: 0, h: 4.6, colore: col('inchiostro') })")).toHaveLength(1); expect(aMano("uno(c, x, z + 2, c.arg ? c.colori.primario : c.k('--magenta'), 3.8, 0, 0.1);")).toHaveLength(1);
  });
});

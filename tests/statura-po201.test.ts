// PO-201, PO-202: nessun gigante. Ogni persona messa in scena prende l'altezza da statura.ts; una misura scritta a mano è un difetto.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RIPRESE } from '../src/resa/mappa3d/luoghi.ts';
import { STATURA, TRATTO } from '../src/resa/mappa3d/statura.ts';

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
    for (const [da, vario] of [[STATURA.spalti, STATURA.vario], [STATURA.corteo, STATURA.passo]] as const) { expect(da).toBeGreaterThanOrEqual(STATURA.min); expect(da + vario).toBeLessThanOrEqual(STATURA.max + 1e-9); }
    expect(leggi('gente3d')).toContain('h = STATURA.spalti + r() * STATURA.vario'); expect(leggi('gente3d')).toContain('h: STATURA.corteo + r() * STATURA.passo');
    const m = /tinta\(c, i\), ([\d.]+) \+ \(i % 3\) \* ([\d.]+)/.exec(leggi('comparse'))!; expect(Number(m[1])).toBeGreaterThanOrEqual(STATURA.min); expect(Number(m[1]) + 2 * Number(m[2])).toBeLessThanOrEqual(STATURA.max);
  });
  // Quello che si vede: altezza e larghezza della sagoma col contorno e il berretto, contro lo spettatore medio (che non ha contorno).
  it('chi sta in primo piano non ingombra più di uno spettatore medio, contorno compreso', () => {
    const medio = STATURA.spalti + STATURA.vario / 2, alto = (h: number, cima: number, t: number) => h * (cima + t), largo = (h: number, t: number) => h * 2 * (0.314 + t);
    const oggi = [[STATURA.divisa, 1.04], [STATURA.calciatore, 1.021], [STATURA.divisa, 1.038]] as const; // berretto, capelli del calciatore, capelli
    for (const [h, cima] of oggi) { expect(alto(h, cima, TRATTO)).toBeLessThanOrEqual(medio * 1.043); expect(largo(h, TRATTO)).toBeLessThanOrEqual(medio * 0.65); }
    expect(alto(2.25, 1.04, 0.026)).toBeGreaterThan(2.1 * 1.043); expect(largo(2.25, 0.026)).toBeGreaterThan(2.1 * 0.65); // rosso: la 0.86.0 che il PO ha visto (divisa 2,25, contorno 0,026, pubblico medio 2,1)
  });
  it('allo stadio si guarda col teleobiettivo: chi sta davanti non sembra ingrandito', () => { for (const k of ['campo', 'tribuna', 'curva_cinderwick', 'curva_larkspire'] as const) expect(RIPRESE[k].tele, k).toBeLessThanOrEqual(30); });
  it('rosso: le misure di prima (capo della curva 4,6, tizio 3,8) si vedono', () => {
    expect(aMano("xs.push({ x: -23, y: 2.6, z: 0, h: 4.6, colore: col('inchiostro') })")).toHaveLength(1); expect(aMano("uno(c, x, z + 2, c.arg ? c.colori.primario : c.k('--magenta'), 3.8, 0, 0.1);")).toHaveLength(1);
  });
});

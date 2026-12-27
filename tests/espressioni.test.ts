// PO-059: il tono del rapporto dalla tensione, src/resa/espressioni.ts; ogni tono ed esito ha il suo umore in 3D (mappa3d/sfondi.ts).
import { afterEach, describe, expect, it } from 'vitest';
import { tonoOndata } from '../src/resa/espressioni.ts';
import { UMORI_ESITO, UMORI_ONDATA } from '../src/resa/mappa3d/sfondi.ts';

const g = globalThis as Record<string, unknown>;
afterEach(() => { delete g.__NO_C108T01; });

describe('PO-059 espressioni', () => {
  it('tono del rapporto dal livello più alto: ≤1 calmo, 2-3 teso, ≥4 critico', () => {
    expect(tonoOndata([0, 1, 0])).toBe('calmo'); expect(tonoOndata([1, 3])).toBe('teso'); expect(tonoOndata([2, 4])).toBe('critico'); expect(tonoOndata([])).toBe('calmo');
  });
  it('C33-07 (D-144): un settore scoperto vale almeno «teso»; rosso __NO_C108T01: solo la tensione', () => {
    expect(tonoOndata([0, 1], 1)).toBe('teso'); expect(tonoOndata([0, 1], 0)).toBe('calmo'); expect(tonoOndata([4], 2)).toBe('critico'); expect(tonoOndata([2], 1)).toBe('teso');
    g.__NO_C108T01 = true; expect(tonoOndata([0, 1], 1)).toBe('calmo');
  });
  it('ogni tono e ogni esito ha la sua coppia di volti in 3D', () => {
    const diversi = (x: object) => new Set(Object.values(x).map((v) => JSON.stringify(v))).size;
    expect(diversi(UMORI_ONDATA)).toBe(3); expect(diversi(UMORI_ESITO)).toBe(4);
  });
});

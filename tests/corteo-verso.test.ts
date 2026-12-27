// D-127 (C24-07): il corteo va nel verso che dicono i dati. e30: «Il corteo si muove in silenzio dallo stadio verso il
// municipio»; e17 ondata 4: dopo il fischio si torna a casa. Rosso __NO_C73V01: «verso lo stadio», il difetto del collaudo.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { follaDellOndata } from '../src/resa/folla.ts';
import type { Missione } from '../src/logica/tipi.ts';

const g = globalThis as Record<string, unknown>;
afterEach(() => { delete g.__NO_C73V01; });
const ep = (id: string) => JSON.parse(readFileSync(`data/missioni/${id}.json`, 'utf8')) as Missione;
const verso = (id: string, n: number) => follaDellOndata(ep(id), n).cortei.find((c) => c.settore === 'strada_cinderwick')?.verso;

describe('D-127 verso del corteo dai dati', () => {
  // C30-01: con la «meta» sul municipio (C27-02) il viale finisce lì: l'ondata 2 («dallo stadio verso il municipio») va
  // nel verso del viale, cioè «entra» verso la meta; l'ondata 4 (fiaccolata dal municipio al porto) se ne allontana.
  it('e30 ondata 2 verso la meta (municipio), ondata 4 ed e17 ondata 4 via', () => {
    expect(verso('e30', 2)).toBe('entra');
    // D-141 (C33-02): e30 ondata 4 è «dalla_meta» (dal municipio verso lo stadio): rispetto allo stadio entra
    expect(verso('e30', 4)).toBe('entra');
    expect(verso('e17', 4)).toBe('esce');
  });
  it('senza campo verso non cambia (e01 ondata 1: verso lo stadio)', () => {
    for (const c of follaDellOndata(ep('e01'), 1).cortei) expect(c.verso).toBe('entra');
  });
  it('braccio rosso __NO_C73V01: e17 ondata 4 verso lo stadio, il difetto del collaudo (e30 o4 è ora «dalla_meta», D-141)', () => {
    g.__NO_C73V01 = true;
    expect(verso('e17', 4)).toBe('entra');
  });
  // C34-04: la piazza del municipio di e17 è una piazza come in e30: niente corteo dell'ondata lì.
  it('e17 ondata 4: il corteo sta solo sulla strada', () => expect(follaDellOndata(ep('e17'), 4).cortei.map((c) => c.settore)).toEqual(['strada_cinderwick']));
});

// C27-04 (`fase` dell'ondata: spalti e cortei secondo i dati, src/resa/folla.ts). Rosso __NO_C84F01: campo ignorato.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { follaDellOndata } from '../src/resa/folla.ts';
import type { Missione } from '../src/logica/tipi.ts';

const g = globalThis as Record<string, unknown>;
afterEach(() => { delete g.__NO_C84F01; });
const ep = (id: string) => JSON.parse(readFileSync(`data/missioni/${id}.json`, 'utf8')) as Missione;

describe('C27-04 la fase dell\'ondata dai dati', () => {
  // e07 non ha eventi «curva»: senza «fase» la partita non c'era mai e gli spalti restavano «in arrivo»
  const conFase = () => { const m = ep('e07'); (['prima', 'partita', 'partita', 'dopo'] as const).forEach((f, k) => { if (m.ondate[k]) Object.assign(m.ondate[k]!, { fase: f }); }); return m; };
  it('e07 con le fasi: ondate 2-3 spalti pieni, ondata 4 deflusso', () => {
    const m = conFase();
    expect(follaDellOndata(m, 2).spalti).toBe('pieni');
    expect(follaDellOndata(m, 3).spalti).toBe('pieni');
    expect(follaDellOndata(m, 4).spalti).toBe('deflusso');
    expect(follaDellOndata(m, 1).spalti).toBe('arrivo');
  });
  // I dati di e07 ora hanno «fase» (dai testi): il caso «senza» si prova togliendola.
  const senzaFase = () => { const m = ep('e07'); m.ondate.forEach((o) => { delete (o as { fase?: string }).fase; }); return m; };
  it('senza «fase» nulla cambia (e07 ondata 4 «in arrivo», come prima)', () => expect(follaDellOndata(senzaFase(), 4).spalti).toBe('arrivo'));
  it('dati veri: e07 ondata 4 e e21 ondata 4 «deflusso», e27 ondata 1 non «pieni» (fasi scritte dai testi)', () => {
    expect(follaDellOndata(ep('e07'), 4).spalti).toBe('deflusso');
    expect(follaDellOndata(ep('e21'), 4).spalti).toBe('deflusso');
    // C31-01 (C30-02): e21 ondata 3 «Kiln–Pinegrove in corso»: spalti pieni, non in deflusso
    expect(follaDellOndata(ep('e21'), 3).spalti).toBe('pieni');
    expect(follaDellOndata(ep('e27'), 1).spalti).not.toBe('pieni');
  });
  it('braccio rosso __NO_C84F01: «fase» ignorata, ondata 4 «in arrivo» (il difetto del collaudo)', () => {
    g.__NO_C84F01 = true;
    expect(follaDellOndata(conFase(), 4).spalti).toBe('arrivo');
    expect(follaDellOndata(conFase(), 2).spalti).toBe('arrivo');
  });
});

describe('D-141 (C33-02) verso «dalla_meta» nei dati', () => {
  it('e30 ondata 4: la fiaccolata porta il verso dei dati «dalla_meta»; e17 ondata 4 resta «dallo_stadio»', () => {
    expect(follaDellOndata(ep('e30'), 4).cortei.find((c) => c.settore === 'strada_cinderwick')?.dato).toBe('dalla_meta');
    expect(follaDellOndata(ep('e17'), 4).cortei.find((c) => c.settore === 'strada_cinderwick')?.dato).toBe('dallo_stadio');
  });
});

// PO-182: si capisce a cosa serve ogni unità. Le frasi vengono dai dati e la guida dice il vero sul motore.
import { afterEach, describe, expect, it } from 'vitest';
import { leggiDati } from '../tools/dati-disco.mjs';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { chiudiOndata, iniziaMissione } from '../src/logica/missione.ts';
import { aCosaServe, valeDoppio } from '../src/resa/serve.ts';
import { SCENE_UNITA, statoScena } from '../src/resa/mappa3d/unita-guida.ts';
import type { Dichiarazione, Disposizione, Missione } from '../src/logica/tipi.ts';

const d = leggiDati() as Record<string, unknown>, testi = d['testi/it/comune.json'] as Record<string, string>;
const ms = Object.entries(d).filter(([k]) => k.startsWith('missioni/')).map(([, m]) => m as Missione), e01 = ms.find((m) => m.id === 'e01')!;
const t = (k: string) => { if (!testi[k]) throw new Error(`manca «${k}»`); return testi[k]!; };
const g = globalThis as Record<string, unknown>; afterEach(() => { delete g.__NO_C182U01; });
const mute = () => ms.flatMap((m) => Object.keys(m.mappa.risorse).filter((r) => !aCosaServe(m, r, t)).map((r) => `${m.id} ${r}`));

describe('a cosa serve ogni unità', () => {
  it('ogni unità di ogni episodio ha la sua frase, breve', () => {
    expect(mute()).toEqual([]);
    for (const m of ms) for (const r of Object.keys(m.mappa.risorse)) expect(aCosaServe(m, r, t).length, `${m.id} ${r}`).toBeLessThanOrEqual(130);
    expect(aCosaServe(e01, 'squadre', t)).toBe('Tengono calmo un settore. Valgono il doppio (×2) in strada.');
    expect(aCosaServe(e01, 'steward', t)).toBe('Tengono calmo un settore. Valgono il doppio (×2) nelle curve.');
  });
  it('rosso __NO_C182U01: nessuna frase', () => { g.__NO_C182U01 = true; expect(mute().length).toBe(ms.reduce((n, m) => n + Object.keys(m.mappa.risorse).length, 0)); });
});

describe('«×2» sulla mappa (PO-185)', () => {
  it('segna solo i settori dove l\'unità vale davvero almeno il doppio che altrove', () => {
    expect(valeDoppio(e01, 'squadre')).toEqual(['strada_cinderwick', 'strada_larkspire']); expect(valeDoppio(e01, 'mediatore')).toEqual([]);
    for (const m of ms) for (const [r, x] of Object.entries(m.mappa.risorse)) { const doppi = valeDoppio(m, r), v = (k: string) => x.efficacia[m.mappa.settori.find((s) => s.id === k)!.tipo] ?? 0;
      for (const k of doppi) for (const s of m.mappa.settori) if (!doppi.includes(s.id)) expect(v(k), `${m.id} ${r}`).toBeGreaterThanOrEqual(v(s.id) * 2); }
  });
  it('rosso __NO_C185D01: nessun segno', () => { g.__NO_C185D01 = true; expect(valeDoppio(e01, 'squadre')).toEqual([]); delete g.__NO_C185D01; });
});

describe('la guida dice il vero (motore, dati di e01)', () => {
  const dich = new Map((d['stato.json'] as { variabili: Dichiarazione[] }).variabili.map((x) => [x.id, x]));
  /** quanto resta scoperto un settore con quella pressione */
  const resta = (settore: string, tipo: string, pressione: number, disp: Disposizione) => {
    const m: Missione = { ...e01, ondate: [{ ...e01.ondate[0]!, chiamate: [], eventi: [{ id: 'x', tipo, settore, pressione }] }] };
    return chiudiOndata(m, { ...iniziaMissione(m, variabiliIniziali(dich.values()), dich), disposizione: disp }, dich).rapporti[0]!.scoperto[settore];
  };
  const su = (k: string, x: Record<string, number>): Disposizione => Object.fromEntries(Object.entries(x).map(([r, n]) => [r, { [k]: n }]));
  it('in strada due squadre valgono quattro steward; in curva il contrario', () => {
    for (let p = 1; p < 9; p++) {
      expect(resta('strada_cinderwick', 'folla', p, su('strada_cinderwick', { squadre: 2 }))).toBe(resta('strada_cinderwick', 'folla', p, su('strada_cinderwick', { steward: 4 })));
      expect(resta('curva_cinderwick', 'curva', p, su('curva_cinderwick', { steward: 2 }))).toBe(resta('curva_cinderwick', 'curva', p, su('curva_cinderwick', { squadre: 4 })));
    }
  });
  it('il mediatore dimezza il corteo, da solo non basta', () => {
    expect(resta('strada_cinderwick', 'corteo', 4, su('strada_cinderwick', { mediatore: 1 }))).toBe(2);
    expect(resta('strada_cinderwick', 'corteo', 4, su('strada_cinderwick', { mediatore: 1, steward: 2 }))).toBe(0);
  });
  it('le scene: prima teso, poi calmo se arriva qualcuno, rosso se non arriva nessuno', () => {
    SCENE_UNITA.forEach((x, i) => { const p = statoScena(i * 2), q = statoScena(i * 2 + 1); expect([p.i, q.i, p.presenze]).toEqual([i, i, null]);
      if (q.presenze) expect(q.tensione[x.settore]!).toBeLessThan(p.tensione[x.settore]!); else expect(q.tensione[x.settore]!).toBeGreaterThan(6); });
  });
});

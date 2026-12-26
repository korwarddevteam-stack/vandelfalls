// PO-187: di ogni unità, in ogni posto, si legge l'effetto; e quello che si legge è quello che la logica conta.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Missione } from '../src/logica/tipi.ts';
import { effettoQui } from '../src/resa/serve.ts';

const testi = JSON.parse(readFileSync('data/testi/it/comune.json', 'utf8')) as Record<string, string>, t = (k: string) => { expect(testi[k], k).toBeTruthy(); return testi[k]!; };
const ms = readdirSync('data/missioni').filter((f) => /^e\d\d\.json$/.test(f)).map((f) => JSON.parse(readFileSync(`data/missioni/${f}`, 'utf8')) as Missione);
describe('chi mandi qui', () => {
  it('ogni unità ha un effetto scritto in ogni posto dei 36 episodi', () => {
    expect(ms).toHaveLength(36);
    for (const m of ms) for (const r of Object.keys(m.mappa.risorse)) for (const s of m.mappa.settori) expect(effettoQui(m, r, s.id, t).length, `${m.id} ${r} ${s.id}`).toBeGreaterThan(8);
  });
  it('«doppio», «normale» e «non serve» dicono l\'efficacia vera', () => {
    for (const m of ms) for (const [r, x] of Object.entries(m.mappa.risorse)) for (const s of m.mappa.settori) {
      const v = x.efficacia[s.tipo] ?? 0, e = effettoQui(m, r, s.id, t);
      expect(e.includes('doppio')).toBe(v === 2); expect(e.includes('normale')).toBe(v === 1); expect(e.includes('per quattro')).toBe(v === 4);
      expect(e === 'Qui non serve').toBe(v === 0 && !x.raffredda && !(x.dimezza?.length && !Object.keys(x.efficacia).length));
    }
  });
  it('ogni testo «manda» esiste e nessuno avanza', () => {
    const codice = ['schermate/MandaQui.tsx', 'schermate/Schieramento.tsx', 'serve.ts', 'mappa3d/Wizard.tsx', 'mappa3d/Mappa3D.tsx'].map((f) => readFileSync(`src/resa/${f}`, 'utf8')).join('\n'), usate = new Set([...codice.matchAll(/'(manda\.[a-z_]+)'/g)].map(([, k]) => k!));
    for (const k of ['urgente', 'attento']) usate.add(`manda.${k}`); // PO-193: il pericolo, dalla logica
    for (const m of ms) for (const e of m.mappa.risorse.municipale?.dimezza ?? []) usate.add(`manda.${e}`);
    for (const k of usate) t(k); expect(Object.keys(testi).filter((k) => k.startsWith('manda.') && !usate.has(k))).toEqual([]);
  });
});

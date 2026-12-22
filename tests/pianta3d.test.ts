// PO-171 (D-290): ogni missione ha un posto in scena per ogni settore, e l'episodio 1 resta com'era nella prova.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Missione } from '../src/logica/tipi.ts';
import { POSTI, RIPRESE } from '../src/resa/mappa3d/luoghi.ts';
import { piantaDi } from '../src/resa/mappa3d/pianta.ts';

const missioni = readdirSync('data/missioni').filter((f) => /^e\d+\.json$/.test(f)).map((f) => JSON.parse(readFileSync(`data/missioni/${f}`, 'utf8')) as Missione);

describe('pianta 3D delle missioni', () => {
  it.each(missioni.map((m) => [m.id, m] as const))('%s: ogni settore ha il suo posto, staccato dagli altri', (_, m) => {
    const p = piantaDi(m), xs = Object.values(p.posti);
    expect(Object.keys(p.posti).sort()).toEqual(m.mappa.settori.map((s) => s.id).sort());
    for (const s of m.mappa.settori) { expect(p.riprese[s.id], s.id).toBeDefined(); if (s.tipo === 'strada') expect(p.vie[s.id], s.id).toBeDefined(); }
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) expect(Math.hypot(xs[i]!.x - xs[j]!.x, xs[i]!.z - xs[j]!.z), `${xs[i]!.id}-${xs[j]!.id}`).toBeGreaterThan(16);
  });
  it('l\'episodio 1 resta com\'era', () => {
    const p = piantaDi(missioni.find((m) => m.id === 'e01')!);
    for (const [id, q] of Object.entries(POSTI)) expect(p.posti[id]).toMatchObject(q);
    expect(p.riprese.tutto).toEqual(RIPRESE.tutto);
    expect(p.club).toEqual({ sx: 'cinderwick_united', dx: 'larkspire_athletic' });
  });
});

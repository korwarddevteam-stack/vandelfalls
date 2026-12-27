// PO-202: gli oggetti delle chiamate sono a misura di persona e sono quello che dice il testo (un pallone non è un pupazzo).
import { readdirSync, readFileSync } from 'node:fs';
import { Color, Vector3, type BufferGeometry, type Matrix4 } from 'three';
import { describe, expect, it } from 'vitest';
import { copioneDi } from '../src/resa/mappa3d/copione.ts';
import { MASSIMI, RICETTE, SCRITTE, type Banco } from '../src/resa/mappa3d/oggetti3d.ts';
import { STATURA } from '../src/resa/mappa3d/statura.ts';

const tinta = new Color(), club = { primario: tinta, secondario: tinta }, v = new Vector3();
function ingombro(fai: (b: Banco) => void): { alto: number; largo: number } {
  let y = 0, da = Infinity, a = -Infinity;
  const b: Banco = { aggiungi: (g: BufferGeometry, _c: Color, m: Matrix4) => { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); y = Math.max(y, v.y); da = Math.min(da, v.x); a = Math.max(a, v.x); } return b; } };
  fai(b); return { alto: y, largo: a - da };
}
const testi: Record<string, string> = {};
const raccogli = (o: unknown, p: string) => { if (typeof o === 'string') testi[p] = o; else if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) raccogli(x, p ? `${p}.${k}` : k); };
for (const f of readdirSync('data/testi/it')) raccogli(JSON.parse(readFileSync(`data/testi/it/${f}`, 'utf8')), '');
const testoDi = (ep: string, id: string) => Object.entries(testi).find(([k]) => k.endsWith(`${ep}.ch.${id}`) || k.endsWith(`${ep}.imp.${id.replace(/^imp_/, '')}`))?.[1] ?? '';
const chiamateDi = (ep: string) => Object.entries(testi).filter(([k]) => k.includes(`${ep}.ch.`) || k.includes(`${ep}.imp.`)).map(([, x]) => x.toLowerCase()).join('\n');
const episodi = Array.from({ length: 36 }, (_, i) => `e${String(i + 1).padStart(2, '0')}`), battute = episodi.flatMap((ep) => Object.entries(copioneDi(ep)).map(([id, b]) => ({ ep, id, prima: b.prima, tutte: [b.prima, ...Object.values(b.dopo)].join(' ') })));

describe('oggetti a misura di persona', () => {
  it.each(Object.keys(RICETTE) as (keyof typeof RICETTE)[])('%s sta nella sua misura', (n) => {
    const q = ingombro((b) => RICETTE[n](b, () => tinta, club)); expect(q.alto / STATURA.gente).toBeLessThanOrEqual(MASSIMI[n][0]); expect(q.largo / STATURA.gente).toBeLessThanOrEqual(MASSIMI[n][1]);
  });
  it('rosso: il tamburo e il cartello di prima, larghi 3 e 4, sarebbero fuori misura', () => { expect(3.1 / STATURA.gente).toBeGreaterThan(MASSIMI.tamburo[1]); expect(4 / STATURA.gente).toBeGreaterThan(MASSIMI.cartello[1]); });
});
describe('la scena mostra quello che dice il testo', () => {
  it.each([['pallone', /pallone/i], ['pallonegrande', /pallone gonfiabile/i], ['ombrellone', /ombrellone/i], ['mascotte', /mascotte/i], ['coriandoli', /coriandoli/i], ['gonfiabile', /pupazzo|gonfiabile/i]] as const)('«%s» solo dove il testo ne parla', (parola, testo) => {
    const xs = battute.filter((b) => b.tutte.split(/\s+/).some((x) => x.split(/[:@]/)[0] === parola)); expect(xs.length).toBeGreaterThan(0);
    for (const b of xs) expect(testoDi(b.ep, b.id), `${b.ep}/${b.id}`).toMatch(testo);
  });
  it('un pallone, un ombrellone o una mascotte non compaiono come pupazzo gonfiabile', () => { for (const b of battute.filter((x) => /pallone|ombrellone|mascotte/i.test(x.id))) expect(b.tutte, `${b.ep}/${b.id}`).not.toMatch(/gonfiabile/); });
  it('sugli striscioni solo parole già scritte nelle chiamate di quella serata', () => {
    const usate = new Set<number>();
    for (const b of battute) for (const m of b.tutte.matchAll(/striscione(?::[a-z]+)?:(\d+)/g)) { const n = Number(m[1]); usate.add(n); expect(SCRITTE[n - 1], `${b.ep}/${b.id}`).toBeDefined(); expect(chiamateDi(b.ep), `${b.ep}/${b.id}`).toContain(SCRITTE[n - 1]!.toLowerCase()); }
    expect(usate.size).toBe(SCRITTE.length);
  });
});

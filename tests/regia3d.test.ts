// PO-171 (D-287): regia e cartelli della prova 3D dell'episodio 1.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { disponiCartelli, type Cartello } from '../src/resa/mappa3d/cartelli.ts';
import { APERTURA, REGIA, ripresaDi, scenaDi, staccoDi } from '../src/resa/mappa3d/regia.ts';

interface Chiamata { id: string; settore?: string; opzioni: { id: string }[] }
const json = (p: string) => JSON.parse(readFileSync(p, 'utf8')) as unknown;
/** Tutte le chiamate che il gioco può mostrare nell'episodio 1: le sue, le varianti e gli imprevisti. */
function chiamate(o: unknown, xs: Chiamata[] = []): Chiamata[] {
  if (Array.isArray(o)) o.forEach((x) => chiamate(x, xs));
  else if (o && typeof o === 'object') { const c = o as Chiamata; if (typeof c.id === 'string' && Array.isArray(c.opzioni)) xs.push(c); Object.values(o).forEach((x) => chiamate(x, xs)); }
  return xs;
}
const IMPREVISTI = chiamate(json('data/imprevisti/e01.json')), E01 = [...chiamate(json('data/missioni/e01.json')), ...IMPREVISTI];
const base = (id: string) => (REGIA[id] ? id : id.replace(/_v$/, ''));

describe('regia 3D dell\'episodio 1', () => {
  it('ogni chiamata e ogni risposta hanno la loro scena', () => {
    expect(E01.length).toBeGreaterThan(10);
    for (const c of E01) {
      expect(REGIA[base(c.id)], c.id).toBeDefined();
      for (const o of c.opzioni) expect(REGIA[base(c.id)]!.dopo[o.id], `${c.id}/${o.id}`).toBeDefined();
    }
  });
  it('non mette in scena chiamate o risposte che non esistono', () => {
    const tutte = new Map(E01.map((c) => [base(c.id), c]));
    for (const [id, v] of Object.entries(REGIA)) { expect(tutte.has(id), id).toBe(true); for (const o of Object.keys(v.dopo)) expect(tutte.get(id)!.opzioni.some((x) => x.id === o), `${id}/${o}`).toBe(true); }
  });
  it('lo stesso salvataggio dà la stessa scena, e le scelte lasciano traccia', () => {
    const ic = { ondata: 1, scelte: [{ ondata: 1, chiamata: 'striscione', opzione: 'lascia' }] } as never;
    expect(scenaDi(ic)).toEqual(scenaDi(JSON.parse(JSON.stringify(ic))));
    expect(scenaDi(ic).striscione).toBe(true);
    expect(scenaDi({ ondata: 2, scelte: (ic as { scelte: never[] }).scelte }).striscione).toBe(true);
    expect(scenaDi({ ondata: 1, scelte: [{ ondata: 1, chiamata: 'striscione', opzione: 'rimuovi' }] } as never).striscione).toBe(false);
  });
  it('ogni didascalia del film esiste nei testi', () => {
    const testi = { ...(json('data/testi/it/regia_e01.json') as object), ...(json('data/testi/it/e01.json') as object), ...(json('data/testi/it/comune.json') as object) } as Record<string, string>;
    for (const q of [...APERTURA, ...[1, 2, 3].flatMap(staccoDi)]) for (const k of [q.titolo, q.testo]) if (k) expect(testi[k], k).toBeTruthy();
    expect(ripresaDi('fumogeni_v', 'curva_cinderwick')).toBe('curva_cinderwick');
  });
});

describe('cartelli dei settori', () => {
  const W = 132, H = 88, luoghi: Cartello[] = [{ id: 'a', x: 70, y: 150 }, { id: 'b', x: 290, y: 150 }, { id: 'c', x: 180, y: 260 }, { id: 'd', x: 40, y: 300 }, { id: 'e', x: 320, y: 300 }];
  it.each([360, 375, 412])('a %i px non si toccano e stanno dentro lo spazio libero', (w) => {
    const area = { x: 0, y: 100, w, h: 300 }, p = disponiCartelli(luoghi.map((l) => ({ ...l, x: (l.x * w) / 360 })), area, W, H), xs = Object.values(p);
    for (const a of xs) { expect(a.left).toBeGreaterThanOrEqual(0); expect(a.left + W).toBeLessThanOrEqual(w); expect(a.top).toBeGreaterThanOrEqual(area.y); expect(a.top + H).toBeLessThanOrEqual(area.y + area.h); }
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) expect(Math.abs(xs[i]!.left - xs[j]!.left) >= W || Math.abs(xs[i]!.top - xs[j]!.top) >= H, `${i}-${j}`).toBe(true);
  });
});

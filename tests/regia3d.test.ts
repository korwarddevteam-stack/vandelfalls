// PO-171 (D-287): regia e cartelli della prova 3D dell'episodio 1.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Missione } from '../src/logica/tipi.ts';
import { disponiCartelli, type Cartello } from '../src/resa/mappa3d/cartelli.ts';
import { aperturaDi, REGIA, ripresaDi, scenaDi, staccoDi } from '../src/resa/mappa3d/regia.ts';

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
    const testi = { ...(json('data/testi/it/regia_e01.json') as object), ...(json('data/testi/it/e01.json') as object), ...(json('data/testi/it/comune.json') as object), ...(json('data/testi/it/aperture3d.json') as object) } as Record<string, string>;
    for (let i = 1; i <= 36; i++) {
      const id = `e${String(i).padStart(2, '0')}`, m = json(`data/missioni/${id}.json`) as Missione, suoi = { ...testi, ...(json(`data/testi/it/${id}.json`) as object) } as Record<string, string>;
      for (const q of [...aperturaDi(m), ...m.ondate.flatMap((_, n) => staccoDi(m, n + 1))]) for (const k of [q.titolo, q.testo]) if (k) expect(suoi[k], k).toBeTruthy();
    }
    expect(ripresaDi('e01', 'fumogeni_v', 'curva_cinderwick')).toBe('curva_cinderwick');
  });
});

describe('cartelli dei settori', () => {
  const W = 132, H = 88, luoghi: Cartello[] = [{ id: 'a', x: 70, y: 150 }, { id: 'b', x: 290, y: 150 }, { id: 'c', x: 180, y: 260 }, { id: 'd', x: 40, y: 300 }, { id: 'e', x: 320, y: 300 }];
  it.each([360, 375, 412])('a %i px non si toccano e stanno dentro lo spazio libero', (w) => {
    const area = { x: 0, y: 100, w, h: 300 }, p = disponiCartelli(luoghi.map((l) => ({ ...l, x: (l.x * w) / 360 })), area, W, H), xs = Object.values(p);
    for (const a of xs) { expect(a.left).toBeGreaterThanOrEqual(0); expect(a.left + W).toBeLessThanOrEqual(w); expect(a.top).toBeGreaterThanOrEqual(area.y); expect(a.top + H).toBeLessThanOrEqual(area.y + area.h); }
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) expect(Math.abs(xs[i]!.left - xs[j]!.left) >= W || Math.abs(xs[i]!.top - xs[j]!.top) >= H, `${i}-${j}`).toBe(true);
  });
  it('con poco spazio e un pulsante in mezzo restano staccati (PO-171)', () => {
    for (const h of [326, 335, 350, 370, 400]) {
      const area = { x: 0, y: 108, w: 360, h }, fisso = { x: 116, y: 108 + h - 52, w: 128, h: 44 };
      const dove = [{ id: 'a', x: 30, y: 130 }, { id: 'b', x: 335, y: 128 }, { id: 'c', x: 80, y: 190 }, { id: 'd', x: 285, y: 190 }, { id: 'e', x: 180, y: 108 + h * 0.72 }];
      const xs = Object.values(disponiCartelli(dove, area, W, H, 4, fisso)), tocca = (p: { left: number; top: number }, l: number, t: number, w: number, k: number) => p.left < l + w - 1 && l < p.left + W - 1 && p.top < t + k - 1 && t < p.top + H - 1;
      for (let i = 0; i < xs.length; i++) { expect(tocca(xs[i]!, fisso.x, fisso.y, fisso.w, fisso.h), `${h}: ${i} sul pulsante`).toBe(false); for (let j = i + 1; j < xs.length; j++) expect(tocca(xs[i]!, xs[j]!.left, xs[j]!.top, W, H), `${h}: ${i}-${j}`).toBe(false); }
    }
  });
});

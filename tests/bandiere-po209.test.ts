// PO-209 e PO-210: le bandiere stanno in mano, lontane dalle teste; la gente non sta dentro mezzi, pali, bancarelle o altra gente.
// Si montano davvero le scene di tutte le chiamate dei 36 episodi, senza disegnarle.
import { CatmullRomCurve3, Color, Vector3 } from 'three';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { missione } from '../src/resa/dati.ts';
import { attrezzi, troupe } from '../src/resa/mappa3d/attori.ts';
import { Calcio, VICINI } from '../src/resa/mappa3d/calcio.ts';
import { sulleStrisce } from '../src/resa/mappa3d/citta3d.ts';
import { Comparse } from '../src/resa/mappa3d/comparse.ts';
import { coseDi } from '../src/resa/mappa3d/copione.ts';
import { capannelli, fondi, intoppiDi, portaCorteo, type Persona } from '../src/resa/mappa3d/gente3d.ts';
import { aggira, dentro, distanzia, STRADA, type Ingombro } from '../src/resa/mappa3d/ingombri.ts';
import { INCROCIO } from '../src/resa/mappa3d/luoghi.ts';
import { piantaDi } from '../src/resa/mappa3d/pianta.ts';
import { ASTA, astaDi, TESTONE } from '../src/resa/mappa3d/portabandiera.ts';
import { costruisciLuoghi } from '../src/resa/mappa3d/scenografie.ts';

const rosso = <T>(nome: string, fai: () => T): T => { const g = globalThis as Record<string, unknown>; g[`__NO_${nome}`] = true; try { return fai(); } finally { delete g[`__NO_${nome}`]; } };
beforeAll(() => { // i colori non contano: una tela che non disegna e un token solo
  const tela = () => new Proxy({ canvas: {}, measureText: () => ({ width: 1 }), createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }), createRadialGradient: () => ({ addColorStop: () => undefined }), createLinearGradient: () => ({ addColorStop: () => undefined }) } as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : () => undefined), set: (o, k, v) => { o[k as string] = v; return true; } });
  vi.stubGlobal('document', { documentElement: {}, createElement: () => ({ width: 1, height: 1, getContext: tela }) }); vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => 'gray' }));
});
afterEach(() => { for (const k of ['C209B01', 'C209B02', 'C210I01', 'C210D01', 'C210C01']) delete (globalThis as Record<string, unknown>)[`__NO_${k}`]; });

const club = { primario: new Color(1, 0, 0), secondario: new Color(0, 0, 1) }, episodi = Array.from({ length: 36 }, (_, i) => `e${String(i + 1).padStart(2, '0')}`);
interface Conto { chiamate: number; gente: number; dentro: string[]; bandiere: number; /** distanza più piccola fra un'asta e una testa, oltre la testa */ aria: number; vicine: number }
/** Le scene di tutte le chiamate di un episodio: chi sta dentro qualcosa e quanto l'asta è lontana dalle teste. */
function conta(ep: string): Conto {
  const m = missione(ep), pianta = piantaDi(m), luoghi = costruisciLuoghi(pianta), tutti = Object.fromEntries([...Object.keys(pianta.posti).map((k) => `@${k}`), 'kiln', 'osp', 'larkspire', 'cinderwick', 'sx', 'dx'].map((k) => [k, club]));
  const out: Conto = { chiamate: 0, gente: 0, dentro: [], bandiere: 0, aria: Infinity, vicine: 0 }, scena = new Comparse(pianta, tutti);
  for (const [i, o] of m.ondate.entries()) for (const c of o.chiamate ?? []) {
    scena.scena(coseDi(m, { ondata: i + 1, scelte: [] }, c), false, luoghi.ingombri); const xs = scena.gente.chi, cose: Ingombro[] = [...luoghi.ingombri, ...scena.ingombri].filter((q) => Math.min(q.l, q.w) < 6);
    out.chiamate++; out.gente += xs.length; for (const p of xs) if (cose.some((q) => dentro(p, q, -0.05))) out.dentro.push(`${ep}/${c.id}`);
    for (const p of xs) if (p.bandiera) { out.bandiere++; const a = astaDi(p, p.giro ?? 0); for (const q of xs) { const d = Math.hypot(q.x - a.x, q.z - a.z) - (TESTONE + ASTA.raggio) * q.h; out.aria = Math.min(out.aria, d); if (d < 0) out.vicine++; } }
  }
  return out;
}
const somma = (xs: Conto[]) => ({ chiamate: xs.reduce((a, x) => a + x.chiamate, 0), dentro: xs.flatMap((x) => x.dentro), bandiere: xs.reduce((a, x) => a + x.bandiere, 0), vicine: xs.reduce((a, x) => a + x.vicine, 0) });

describe('le bandiere in mano (PO-209)', () => {
  it('nelle scene di tutte le chiamate nessuna asta passa da una testa e nessuno sta dentro una cosa', () => {
    const q = somma(episodi.map(conta));
    expect(q.chiamate).toBeGreaterThan(700); expect(q.bandiere).toBeGreaterThan(100); expect(q.vicine).toBe(0); expect(q.dentro).toEqual([]);
  }, 60000);
  it('rosso C209B01: piantate nel corpo escono dalla testa di chi le porta', () => { rosso('C209B01', () => { const q = somma(['e02', 'e04'].map(conta)); expect(q.bandiere).toBeGreaterThan(0); expect(q.vicine).toBeGreaterThanOrEqual(q.bandiere); }); });
  it('rosso C210I01: senza spostarsi la gente finisce dentro mezzi e bancarelle', () => { rosso('C210I01', () => { expect(somma(['e02', 'e03', 'e04'].map(conta)).dentro.length).toBeGreaterThan(20); }); });
  const fila = Array.from({ length: 110 }, (_, i) => ({ u: (i + 0.5) / 110, x: ((i * 37) % 64) / 10 - 3.2, h: 2.1 })), larghezza = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
  it('nel corteo sono sparse lungo tutta la fila; rosso C209B02: tutte in testa', () => {
    expect(larghezza(portaCorteo(fila, 15, 117).map((i) => fila[i]!.u))).toBeGreaterThan(0.8); expect(new Set(portaCorteo(fila, 15, 117)).size).toBe(15);
    rosso('C209B02', () => expect(larghezza(portaCorteo(fila, 15, 117).map((i) => fila[i]!.u))).toBeLessThan(0.2));
  });
});

describe('chi cammina (PO-210)', () => {
  const via = new CatmullRomCurve3([new Vector3(-50, 0, 0), new Vector3(0, 0, 0), new Vector3(50, 0, 0)]), pullman: Ingombro = { x: 0, z: -1.6, giro: 0, l: 12, w: 3.4 };
  const dentroIlPullman = () => { const xs = intoppiDi(via, 100, [pullman]); let n = 0; for (let s = 0; s <= 100; s += 0.5) for (let x = -3.2; x <= 3.2; x += 0.4) if (dentro({ x: s - 50, z: -aggira(s, x, xs) }, pullman)) n++; return n; };
  it('gira attorno a un pullman fermo sulla via e resta sulla strada; rosso C210I01: gli passa attraverso', () => {
    expect(dentroIlPullman()).toBe(0); const xs = intoppiDi(via, 100, [pullman]); for (let s = 0; s <= 100; s++) expect(Math.abs(aggira(s, 0, xs))).toBeLessThanOrEqual(STRADA);
    rosso('C210I01', () => expect(dentroIlPullman()).toBeGreaterThan(50));
  });
  it('chi porta la bandiera passa più al largo degli altri', () => { const xs = intoppiDi(via, 100, [pullman]); expect(Math.abs(aggira(50, 0, xs, true))).toBeGreaterThan(Math.abs(aggira(50, 0, xs))); });
  it('gira attorno anche a un capannello di gente ferma', () => {
    const gente = Array.from({ length: 20 }, (_, i) => ({ x: (i % 5) - 2, z: 1 + Math.floor(i / 5) * 0.9 })), xs = fondi(capannelli(via, 100, gente)); expect(xs.length).toBe(1);
    for (let x = -3.2; x <= 3.2; x += 0.4) for (let s = 48; s <= 52; s += 0.5) { const p = { x: s - 50, z: -aggira(s, x, xs) }; for (const g of gente) expect(Math.hypot(p.x - g.x, p.z - g.z)).toBeGreaterThan(0.6); }
  });
  it('nella fila nessuno è addosso a un altro; rosso C210D01', () => {
    const prova = () => { const xs = Array.from({ length: 110 }, (_, i) => ({ u: (i + Math.cos(i * i * 3)) / 110, x: Math.sin(i * i) * 3.2 })); distanzia(xs, 78, 3.2); let n = 0; for (let i = 0; i < 110; i++) for (let k = i + 1; k < 110; k++) { let s = (xs[i]!.u - xs[k]!.u) * 78; s -= Math.round(s / 78) * 78; if (Math.hypot(xs[i]!.x - xs[k]!.x, s) < 0.7) n++; } return n; };
    expect(prova()).toBe(0); rosso('C210D01', () => expect(prova()).toBeGreaterThan(5));
  });
});

describe('gli altri difetti della scena (PO-210)', () => {
  it('in campo due uomini non stanno nello stesso posto; rosso C210C01', () => {
    const sopra = () => { let n = 0; for (const seme of [1, 2, 200]) { const c = new Calcio(seme); for (let t = 0; t < 120 * 30; t++) { c.avanza(1 / 30); if (t % 3) continue; for (let i = 0; i < 25; i++) for (let k = i + 1; k < 25; k++) if (Math.hypot(c.uomini[i]!.x - c.uomini[k]!.x, c.uomini[i]!.z - c.uomini[k]!.z) < VICINI * 0.6) n++; } } return n; };
    const verde = sopra(), prima = rosso('C210C01', sopra); expect(verde).toBeLessThan(prima / 5);
  });
  it('chi intervista ha il microfono in mano, chi riprende ha la telecamera davanti e guarda chi parla', () => {
    const [voce, cine] = troupe(0, 0, () => new Color()) as [Persona, Persona], [mic, cam] = attrezzi(voce, cine, () => new Color(), club); expect(voce.mano).toBe(true);
    expect(Math.hypot(mic!.position.x - voce.x, mic!.position.z - voce.z)).toBeLessThan(voce.h * 0.45); expect(mic!.position.y).toBeGreaterThan(voce.h * 0.7);
    expect(Math.hypot(cam!.position.x - cine.x, cam!.position.z - cine.z)).toBeCloseTo(0.95); const verso = Math.atan2(voce.x - cam!.position.x, voce.z - cam!.position.z); expect(Math.cos(verso - cine.giro!)).toBeGreaterThan(0.99);
  });
  it('la riga di mezzeria si ferma prima delle strisce pedonali', () => { expect(sulleStrisce(INCROCIO, 0.47, 0.515)).toBe(true); expect(sulleStrisce(INCROCIO, 0.2, 0.245)).toBe(false); });
});

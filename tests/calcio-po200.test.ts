// PO-200: la partita allo stadio è una partita di calcio. Guardiani: il pallone cambia direzione solo se qualcuno lo tocca (o rimbalza),
// nessuno cammina a vuoto, i portieri parano e in porta non entra mai niente (il risultato lo dicono i testi), le divise si distinguono.
import { readdirSync, readFileSync } from 'node:fs';
import { Color } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import type { Missione } from '../src/logica/tipi.ts';
import { aVuoto, Calcio, CAMPO } from '../src/resa/mappa3d/calcio.ts';
import { distanza, divise } from '../src/resa/mappa3d/divise.ts';
import { piantaDi } from '../src/resa/mappa3d/pianta.ts';
import { staccoDi } from '../src/resa/mappa3d/regia.ts';

const rosso = globalThis as Record<string, unknown>;
afterEach(() => { delete rosso.__NO_C200D01; });
const PASSO = 1 / 30, uno = (c: Calcio, _t: number) => c.avanza(PASSO);

/** Cinque minuti di gioco: svolte del pallone a terra senza nessuno vicino, passi fatti sul posto, e il resto. */
function misura(seme: number, muovi: (c: Calcio, t: number) => void) {
  const c = new Calcio(seme), q = { svolte: 0, dentro: 0, vmax: 0, portieri: 0, folla: 0, passiFermi: 0, conti: c.conti }, N = 300 * 30, strada = new Array<number>(25).fill(0), dietro: { x: number; z: number; passo: number; strada: number }[][] = []; let dir: number | null = null;
  for (let i = 0; i < N; i++) {
    const p = { ...c.palla }, prima = c.uomini.map((u, k) => ({ x: u.x, z: u.z, passo: u.passo, strada: strada[k]! })); muovi(c, i * PASSO); const b = c.palla, dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz);
    const ora = d > 0.04 ? Math.atan2(dz, dx) : null, vicino = Math.min(...c.uomini.map((u) => Math.hypot(u.x - p.x, u.z - p.z)));
    if (c.fase === 'gioco' && dir !== null && ora !== null && Math.abs(Math.sin((ora - dir) / 2)) > 0.004 && vicino > 1.7 && Math.abs(b.z) < CAMPO.largo && Math.abs(b.x) < CAMPO.lungo - 0.8) q.svolte++; dir = ora;
    if (Math.abs(b.x) > CAMPO.lungo + CAMPO.raggio && Math.abs(b.z) < CAMPO.porta && b.y < CAMPO.traversa && c.fase === 'gioco') q.dentro++;
    c.uomini.forEach((u, k) => { strada[k]! += Math.hypot(u.x - prima[k]!.x, u.z - prima[k]!.z); q.vmax = Math.max(q.vmax, Math.hypot(u.x - prima[k]!.x, u.z - prima[k]!.z) / PASSO); });
    for (const k of [0, 11]) q.portieri = Math.max(q.portieri, Math.abs(c.uomini[k]!.z));
    q.folla += c.uomini.slice(0, 22).filter((u) => Math.hypot(u.x - b.x, u.z - b.z) < 2.5).length / N;
    dietro.push(prima); if (i >= 30) { const f = dietro.shift()!; c.uomini.slice(0, 22).forEach((u, k) => { const p1 = u.passo - f[k]!.passo; if (p1 > 3 && strada[k]! - f[k]!.strada < p1 * 0.2) q.passiFermi += 1 / N / 22; }); } // un secondo di falcate per metà della strada che dovrebbero fare
  }
  return q;
}

describe('la partita', () => {
  const semi = [1, 2, 3, 4, 200].map((s) => misura(s, uno)), somma = (k: keyof Calcio['conti']) => semi.reduce((a, q) => a + q.conti[k], 0), minuti = 25;
  it('il pallone va dove lo calciano: niente svolte da solo', () => { for (const q of semi) expect(q.svolte).toBeLessThanOrEqual(2); });
  it('si passa, si tira, si para, si batte da fermo', () => {
    expect(somma('passaggi') / minuti).toBeGreaterThan(15); expect(somma('passaggi')).toBeGreaterThan(somma('persi')); expect(somma('tiri') / minuti).toBeGreaterThan(1); expect(somma('parate')).toBeGreaterThan(10);
    for (const k of ['contrasti', 'rimesse', 'angoli', 'rinvii'] as const) expect(somma(k), k).toBeGreaterThan(0);
  });
  it('in porta non entra mai: il risultato lo dicono i testi', () => { for (const q of semi) expect(q.dentro).toBe(0); });
  it('nessuno cammina sul posto, corre troppo o insegue in massa il pallone', () => { for (const q of semi) { expect(q.passiFermi).toBeLessThan(0.01); expect(q.vmax).toBeLessThan(5.8); expect(q.folla).toBeLessThan(3.5); } });
  it('i portieri restano davanti alla loro porta', () => { for (const q of semi) expect(q.portieri).toBeLessThan(CAMPO.areaLarga + 1.5); });
  it('a gioco fermo le squadre si raccolgono a metà campo e poi si riparte', () => {
    const c = new Calcio(7); for (let i = 0; i < 900; i++) c.avanza(PASSO); for (let i = 0; i < 600; i++) c.avanza(PASSO, false);
    expect(c.uomini.every((u) => Math.hypot(u.x, u.z) < 10 && Math.hypot(u.vx, u.vz) < 0.3)).toBe(true); const n = c.conti.passaggi; for (let i = 0; i < 900; i++) c.avanza(PASSO); expect(c.conti.passaggi).toBeGreaterThan(n);
  });
  it('stesso seme, stessa partita', () => { const [a, b] = [new Calcio(5), new Calcio(5)]; for (let i = 0; i < 600; i++) { a.avanza(PASSO); b.avanza(PASSO); } expect(a.palla).toEqual(b.palla); });
  it('rosso C200P01: con il movimento di prima il pallone svolta da solo e si cammina a vuoto', () => { const q = misura(1, (c, t) => aVuoto(c, t, true)); expect(q.svolte).toBeGreaterThan(500); expect(q.passiFermi).toBeGreaterThan(0.01); });
});

describe('le divise', () => {
  const css = readFileSync('src/resa/token.css', 'utf8'), col = (n: string): Color => { const v = new RegExp(`${n.startsWith('--') ? n : `--tre-${n}`}:\\s*([^;]+);`).exec(css)![1]!.trim(), m = /var\((--[\w-]+)\)/.exec(v); return m ? col(m[1]!) : new Color(v); };
  const club = new Map(readdirSync('data/club').map((f) => JSON.parse(readFileSync(`data/club/${f}`, 'utf8')) as { id: string; colori?: { primario: string; secondario: string } }).map((c) => [c.id, c.colori]));
  const missioni = readdirSync('data/missioni').map((f) => JSON.parse(readFileSync(`data/missioni/${f}`, 'utf8')) as Missione);
  const minima = () => Math.min(...missioni.flatMap((m) => {
    const p = piantaDi(m).club, [a, b] = [p.sx, p.dx].map((x) => club.get(x ?? '')); if (!a || !b) return [];
    const due = (c: typeof a) => ({ primario: new Color(c.primario), secondario: new Color(c.secondario) }), d = divise({ sx: due(a), dx: due(b) }, col), [x, y] = d.squadre, xs = [x.campo.maglia, y.campo.maglia, x.portiere.maglia, y.portiere.maglia];
    return [...xs.flatMap((q, i) => xs.slice(i + 1).map((r) => distanza(q, r))), ...xs.map((q) => distanza(q, col('--mappa-prato-1')))];
  }));
  it('in ogni episodio squadre, portieri e prato hanno colori diversi', () => { expect(minima()).toBeGreaterThan(0.5); });
  it('rosso C200D01: sempre la prima divisa, qualcuno si confonde', () => { rosso.__NO_C200D01 = true; expect(minima()).toBeLessThan(0.5); });
  it('quando comincia la partita si guarda il campo', () => { expect(staccoDi(missioni.find((m) => m.id === 'e01')!, 2)[0]!.ripresa).toBe('campo'); });
});

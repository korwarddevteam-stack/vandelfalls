// 3D (PO-190): i volti da vicino. Un solo disegno di occhi, naso, bocca e capelli per chi gioca, per il vice e per i ritratti:
// la testa sta attorno a (0; 0,44; 0), larga 0,78 e alta 0,92; «base» la porta dove serve. Bocca e ciocche sono tubi curvi:
// prima la bocca era una fila di palline e da vicino sembrava un paio di baffi.
import { BufferGeometry, CatmullRomCurve3, Matrix4, SphereGeometry, TubeGeometry, Vector3, type Color } from 'three';
import { col, posa, type Costruttore } from './materiali.ts';

export type Punto = [number, number, number];
const PALLA = new SphereGeometry(0.5, 14, 10);

/** Un tubo che segue i punti e si assottiglia alle punte: ciocche, sopracciglia, ciglia, labbra. «grosso(t)» è il raggio. */
export function ciocca(punti: readonly Punto[], grosso: (t: number) => number, tratti = 14, lati = 8, piatto = 1): BufferGeometry {
  const via = new CatmullRomCurve3(punti.map((p) => new Vector3(...p))), g = new TubeGeometry(via, tratti, 1, lati), pos = g.getAttribute('position'), uno = lati + 1, c = new Vector3(), v = new Vector3();
  for (let i = 0; i <= tratti; i++) {
    via.getPointAt(i / tratti, c); const r = Math.max(0.0015, grosso(i / tratti));
    for (let k = 0; k < uno; k++) { const n = i * uno + k; v.fromBufferAttribute(pos, n).sub(c).multiplyScalar(r); pos.setXYZ(n, c.x + v.x, c.y + v.y, c.z + v.z * piatto); }
  }
  g.computeVertexNormals(); return g;
}
/** Raggio di una ciocca: attaccatura piena, pancia, punta sottile. */
export const pancia = (r: number, dove = 0.45) => (t: number) => r * (t < dove ? 0.55 + 0.45 * Math.sin((t / dove) * Math.PI / 2) : Math.cos(((t - dove) / (1 - dove)) * Math.PI / 2) ** 0.75);
const punte = (r: number) => (t: number) => r * Math.sin(Math.PI * (0.06 + 0.88 * t)) ** 0.6;

/** La testa: tonda in alto, più stretta verso il mento. */
function testa(mento: number, guancia: number): BufferGeometry {
  const g = new SphereGeometry(0.5, 30, 22), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), giu = Math.max(0, -y / 0.5), k = 1 - mento * giu ** 1.7 + guancia * Math.exp(-(((y + 0.12) / 0.13) ** 2));
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (1 - mento * 0.45 * giu ** 2));
  }
  g.computeVertexNormals(); return g;
}
const TESTE = { f: testa(0.3, 0.02), m: testa(0.12, 0.02) };

export interface Volto { donna: boolean; pelle: Color; /** colore di capelli e sopracciglia */ chioma: Color; iride?: Color; trucco?: boolean }
type Metti = (g: BufferGeometry, c: Color, m: Matrix4, tratto: number, liscio?: boolean) => void;
const su = (c: Costruttore, base: Matrix4, spesso: number): Metti => (g, t, m, tratto, liscio) => { c.aggiungi(g, t, new Matrix4().multiplyMatrices(base, m), tratto * spesso, liscio); };
const FERMO = new Matrix4(), UNO = new Matrix4();
const tieni = new Map<string, BufferGeometry>();
/** Le forme dei volti si fanno una volta sola. */
const forma = (nome: string, fai: () => BufferGeometry) => { let g = tieni.get(nome); if (!g) tieni.set(nome, (g = fai())); return g; };

/** Testa, orecchie, naso, occhi: tutto quello che non si muove. */
export function viso(c: Costruttore, v: Volto, base = FERMO, spesso = 1) {
  const m = su(c, base, spesso), scuro = col('inchiostro'), bianco = col('--bianco'), iride = v.iride ?? col(v.donna ? 'iride-f' : 'iride-m'), { donna } = v;
  m(TESTE[donna ? 'f' : 'm'], v.pelle, posa(0, 0.44, 0, donna ? 0.75 : 0.79, 0.92, donna ? 0.77 : 0.8), donna ? 0.024 : 0.03, true);
  for (const l of [-1, 1]) m(PALLA, v.pelle, posa(l * (donna ? 0.372 : 0.4), 0.42, -0.01, donna ? 0.1 : 0.14, donna ? 0.18 : 0.23, 0.15), 0.018);
  // Il naso: per la donna solo un accenno senza contorno
  if (donna) m(PALLA, v.pelle, posa(0, 0.36, 0.378, 0.085, 0.085, 0.09), 0); else m(PALLA, v.pelle, posa(0, 0.365, 0.4, 0.14, 0.18, 0.15), 0.012);
  if (v.trucco ?? donna) for (const l of [-1, 1]) m(PALLA, v.pelle.clone().lerp(col('guance'), 0.22), posa(l * 0.212, 0.31, 0.27, 0.15, 0.09, 0.075), 0);
  for (const l of [-1, 1]) {
    const x = l * (donna ? 0.152 : 0.158), y = donna ? 0.475 : 0.5, w = donna ? 0.196 : 0.18, h = donna ? 0.222 : 0.18, z = donna ? 0.318 : 0.335;
    m(PALLA, bianco, posa(x, y, z, w, h, 0.12), 0.009); m(PALLA, iride, posa(x - l * 0.006, y - 0.004, z + 0.038, w * 0.62, h * 0.66, 0.06), 0); m(PALLA, scuro, posa(x - l * 0.007, y - 0.004, z + 0.051, w * 0.36, h * 0.42, 0.046), 0);
    m(PALLA, bianco, posa(x + 0.024, y + h * 0.17, z + 0.073, 0.034, 0.038, 0.016), 0); // il riflesso: lo sguardo è vivo
    if (donna) { // ciglia: una linea sopra l'occhio che finisce all'insù, più due punte
      m(forma(`ciglio${l}`, () => ciocca([[x - l * 0.092, y + 0.052, z + 0.035], [x - l * 0.02, y + 0.094, z + 0.064], [x + l * 0.066, y + 0.072, z + 0.042], [x + l * 0.134, y + 0.09, z - 0.018]], (t) => 0.006 + 0.0125 * Math.sin(Math.PI * Math.min(1, t * 1.12)) , 12, 6)), scuro, UNO, 0);
      m(forma(`punta${l}`, () => ciocca([[x + l * 0.082, y + 0.05, z + 0.02], [x + l * 0.112, y + 0.058, z - 0.005], [x + l * 0.134, y + 0.05, z - 0.028]], (t) => 0.009 * (1 - t), 6, 5)), scuro, UNO, 0);
    }
  }
}

/** Le sopracciglia, da girare con l'umore: una per lato, attorno al loro centro. */
export function sopracciglio(c: Costruttore, v: Volto, l: -1 | 1, base = FERMO) {
  const g = forma(`sopr${v.donna}${l}`, () => (v.donna ? ciocca([[-l * 0.095, -0.012, 0.012], [0, 0.026, 0.012], [l * 0.105, -0.008, -0.03]], (t) => 0.0145 * (1 - 0.72 * t), 8, 6) : ciocca([[-l * 0.105, -0.004, 0.012], [0, 0.02, 0.012], [l * 0.105, -0.006, -0.03]], (t) => 0.026 * (1 - 0.45 * t), 8, 6)));
  su(c, base, 1)(g, v.donna ? v.chioma.clone().multiplyScalar(0.62) : v.chioma, UNO, 0);
}
export const POSTO_SOPR = { f: [0.156, 0.645, 0.352], m: [0.17, 0.645, 0.375] } satisfies Record<'f' | 'm', Punto>;

/** La bocca chiusa: un tratto solo, curvo; la donna ha le labbra. piega: 1 sorriso, 0 dritta, −1 all'ingiù. */
export function bocca(c: Costruttore, v: Volto, piega: number, base = FERMO) {
  const m = su(c, base, 1), { donna } = v, w = donna ? 0.098 : 0.12, y = donna ? 0.19 : 0.165, z = donna ? 0.33 : 0.362;
  const arco = (dy: number, k: number, dz: number, r: number): BufferGeometry => ciocca([-1, -0.5, 0, 0.5, 1].map((x) => [x * w * k, y + dy + piega * (x * x - 0.45) * 0.052, z + dz - x * x * 0.026] as Punto), punte(r), 12, 6);
  if (donna) { m(forma(`lab-giu${piega}`, () => arco(-0.018, 0.74, 0.006, 0.026)), col('labbra').lerp(v.pelle, 0.16), UNO, 0); m(forma(`lab-su${piega}`, () => arco(0.007, 0.95, 0.004, 0.019)), col('labbra'), UNO, 0); m(forma(`lab${piega}`, () => arco(-0.004, 1.1, 0.021, 0.0055)), col('inchiostro'), UNO, 0); }
  else m(forma(`bocca${piega}`, () => arco(0, 1, 0, 0.0125)), col('inchiostro'), UNO, 0);
}
/** La bocca aperta, attorno al suo centro: denti sopra, lingua sotto. */
export function boccaAperta(c: Costruttore, donna: boolean, base = FERMO) {
  const m = su(c, base, 1); if (donna) m(PALLA, col('labbra'), posa(0, 0, -0.008, 0.2, 0.176, 0.07), 0);
  m(PALLA, col('inchiostro'), posa(0, 0, 0, donna ? 0.158 : 0.21, donna ? 0.132 : 0.18, 0.07), 0); m(PALLA, col('--bianco'), posa(0, donna ? 0.036 : 0.05, 0.012, donna ? 0.112 : 0.15, 0.04, 0.052), 0); m(PALLA, col('--magenta'), posa(0, donna ? -0.034 : -0.046, 0.012, donna ? 0.09 : 0.125, donna ? 0.05 : 0.07, 0.055), 0);
}
export const POSTO_BOCCA = { f: [0, 0.175, 0.325], m: [0, 0.145, 0.355] } satisfies Record<'f' | 'm', Punto>;

/** Capelli lunghi, riga di lato, frangia che scivola, onde sulle spalle. */
export function chiomaLunga(c: Costruttore, chioma: Color, base = FERMO, spesso = 1) {
  const m = su(c, base, spesso), chiaro = chioma.clone().multiplyScalar(1.45), fondo = chioma.clone().multiplyScalar(0.72), f = (n: string, p: Punto[], r: number, colore = chioma, dove = 0.45, tratto = 0.018) => m(forma(`chioma-${n}`, () => ciocca(p, pancia(r, dove), 16, 8)), colore, UNO, tratto, true);
  m(PALLA, chioma, posa(0, 0.58, -0.085, 0.89, 0.86, 0.82), 0.022); m(PALLA, fondo, posa(0, 0.2, -0.27, 0.8, 1.0, 0.4), 0.02); // calotta e massa dietro la nuca
  for (const [i, x] of [-0.34, -0.17, 0, 0.17, 0.34].entries()) f(`dietro${i}`, [[x * 0.8, 0.72, -0.4], [x * 1.12, 0.3, -0.47], [x * 1.28, -0.08, -0.4], [x * 1.18, -0.34 - 0.04 * (i % 2), -0.44]], 0.135, i % 2 ? chiaro : chioma, 0.5);
  for (const l of [-1, 1]) { // due ciocche per lato: scendono davanti alle spalle e si aprono in punta
    f(`lato${l}`, [[l * 0.3, 0.84, 0.06], [l * 0.445, 0.56, 0.07], [l * 0.455, 0.2, 0.05], [l * 0.42, -0.1, 0.14], [l * 0.47, -0.36, 0.26]], 0.135, chioma, 0.55); f(`onda${l}`, [[l * 0.36, 0.7, -0.08], [l * 0.52, 0.32, -0.08], [l * 0.55, 0.02, -0.03], [l * 0.47, -0.22, 0.06], [l * 0.6, -0.42, 0.1]], 0.13, chiaro, 0.55);
  }
  f('frangia1', [[0.17, 0.925, 0.05], [0.02, 0.945, 0.27], [-0.23, 0.86, 0.33], [-0.4, 0.63, 0.24], [-0.45, 0.38, 0.15]], 0.128, chioma, 0.42); f('frangia2', [[0.18, 0.94, 0], [0, 0.99, 0.18], [-0.24, 0.9, 0.24], [-0.42, 0.68, 0.14]], 0.12, chiaro, 0.45);
  f('frangia3', [[0.15, 0.935, 0.06], [0.25, 0.905, 0.24], [0.385, 0.71, 0.225], [0.445, 0.46, 0.14]], 0.105, chioma, 0.42);
}

/** Capelli corti: ciuffo pettinato all'indietro a ciocche, basette. */
export function chiomaCorta(c: Costruttore, chioma: Color, base = FERMO, spesso = 1) {
  const m = su(c, base, spesso), chiaro = chioma.clone().multiplyScalar(1.7), f = (n: string, p: Punto[], r: number, colore = chioma) => m(forma(`corta-${n}`, () => ciocca(p, pancia(r, 0.4), 14, 8)), colore, UNO, 0.014, true);
  m(PALLA, chioma, posa(0, 0.61, -0.09, 0.86, 0.72, 0.78), 0.022);
  for (const [i, x] of [0.29, 0.15, 0.01, -0.13, -0.27].entries()) { const y = 0.05 - Math.abs(x + 0.04) * 0.36; f(`ciuffo${i}`, [[x + 0.07, 0.745 + y * 0.5, 0.29], [x + 0.03, 0.9 + y, 0.35], [x - 0.05, 0.985 + y, 0.17], [x - 0.08, 0.93 + y, -0.12], [x * 0.9 - 0.06, 0.72, -0.4]], 0.108, i % 2 ? chiaro : chioma); }
  for (const l of [-1, 1]) f(`basetta${l}`, [[l * 0.35, 0.74, 0.12], [l * 0.392, 0.56, 0.09], [l * 0.385, 0.38, 0.08]], 0.06);
}

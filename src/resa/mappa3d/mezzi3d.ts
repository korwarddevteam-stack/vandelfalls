// 3D (PO-171, PO-191): i mezzi in scena, inventati (nessuna livrea reale, REGOLE_PLAY §3). Tre forme dalla stessa chiamata:
// berlina (basse), furgone o camion (col muso), pullman e autobus (coi finestrini). Ruote tonde, vetri, fari e paraurti.
import { BufferAttribute, BufferGeometry, CylinderGeometry, Matrix4, type Color, type Group } from 'three';
import { CUBO } from './forme.ts';
import { col, Costruttore, posa } from './materiali.ts';

/** Solido lungo x visto di fianco: profilo (x, y) in senso antiorario, largo 1 su z. */
function fianco(xs: readonly (readonly [number, number])[]): BufferGeometry {
  const p: number[] = [], v = (i: number, z: number) => p.push(xs[i]![0], xs[i]![1], z), n = xs.length;
  for (let i = 1; i < n - 1; i++) { v(0, 0.5); v(i, 0.5); v(i + 1, 0.5); v(0, -0.5); v(i + 1, -0.5); v(i, -0.5); }
  for (let i = 0; i < n; i++) { const b = (i + 1) % n; v(i, 0.5); v(i, -0.5); v(b, -0.5); v(i, 0.5); v(b, -0.5); v(b, 0.5); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); return g;
}
const GOMMA = new CylinderGeometry(0.5, 0.5, 1, 10).translate(0, 0.5, 0);
const ruota = (x: number, z: number, r: number, w: number) => new Matrix4().makeRotationX(Math.PI / 2).premultiply(new Matrix4().makeTranslation(x, r, z - w / 2)).multiply(new Matrix4().makeScale(r * 2, w, r * 2));

export interface FormaMezzo { l: number; h: number; w: number; corpo: Color; fascia: Color; muso?: number; finestrini?: boolean }

/** Un mezzo da solo, da spostare e girare. */
export function mezzo(o: FormaMezzo): Group { const c = new Costruttore(); montaMezzo(c, o); return c.fine(); }

/** Un mezzo lungo x, col davanti verso +x, dentro una costruzione più grande: «dove» lo mette al suo posto. */
export function montaMezzo(tutto: Costruttore, o: FormaMezzo, dove = new Matrix4()): void {
  const c = { aggiungi(g: BufferGeometry, t: Color, m: Matrix4, tratto = 0) { tutto.aggiungi(g, t, m.premultiply(dove), tratto); return c; } }, { l, h, w } = o, muso = o.muso ?? 0, scuro = col('inchiostro'), vetro = col('vetro-spento'), ferro = col('ferro'), faro = col('finestra'), stop = col('--magenta'), basso = 0.55, a = -l / 2, b = l / 2;
  const box = (t: Color, x: number, y: number, z: number, sx: number, sy: number, sz: number, tratto = 0) => c.aggiungi(CUBO, t, posa(x, y, z, sx, sy, sz), tratto);
  const lati = (f: (s: -1 | 1) => void) => { f(-1); f(1); }, r = h < 2.6 ? 0.5 : 0.62;
  if (o.finestrini) {
    c.aggiungi(fianco([[a, basso], [b - 0.1, basso], [b, basso + h * 0.36], [b - 0.45, basso + h], [a + 0.15, basso + h], [a, basso + h * 0.85]]), o.corpo, posa(0, 0, 0, 1, 1, w), 0.18);
    box(o.fascia, -0.05, basso + h * 0.2, 0, l - 0.25, h * 0.15, w + 0.08);
    lati((s) => { const n = Math.max(3, Math.round((l - 1.6) / 1.7)), passo = (l - 1.5) / n; for (let i = 0; i < n; i++) { const x = a + 0.4 + (i + 0.5) * passo; box(vetro, x, basso + h * 0.47, s * (w / 2 + 0.02), passo - 0.24, h * 0.34, 0.08); if (i % 2) box(o.fascia, x, basso + h * 0.84, s * (w / 2 + 0.02), passo * 0.7, 0.1, 0.06); }
      box(scuro, b - 1.15, basso + 0.1, s * (w / 2 + 0.03), 0.95, h * 0.78, 0.06); box(vetro, b - 1.15, basso + 0.3, s * (w / 2 + 0.06), 0.7, h * 0.65, 0.06); });
    c.aggiungi(fianco([[b - 0.02, basso + h * 0.42], [b + 0.05, basso + h * 0.42], [b - 0.33, basso + h * 0.9], [b - 0.43, basso + h * 0.9]]), vetro, posa(0, 0, 0, 1, 1, w * 0.86), 0.05);
    box(ferro, -l * 0.12, basso + h, 0, l * 0.3, 0.28, w * 0.55, 0.06); // condizionatore sul tetto
  } else if (h < 2.6) {
    c.aggiungi(fianco([[a, 0.42], [b, 0.42], [b, h * 0.55], [b - muso * 0.95, h * 0.66], [a + 0.12, h * 0.68], [a, h * 0.6]]), o.corpo, posa(0, 0, 0, 1, 1, w), 0.13);
    c.aggiungi(fianco([[a + 0.45, h * 0.66], [b - muso, h * 0.66], [b - muso - 0.75, h * 1.12], [a + 1, h * 1.12]]), o.corpo, posa(0, 0, 0, 1, 1, w * 0.86), 0.12);
    lati((s) => { c.aggiungi(fianco([[a + 0.78, h * 0.7], [b - muso - 0.28, h * 0.7], [b - muso - 0.85, h * 1.05], [a + 1.1, h * 1.05]]), vetro, posa(0, 0, s * w * 0.43, 1, 1, 0.05), 0); box(o.fascia, -muso * 0.2, h * 0.42, s * (w / 2 + 0.01), l * 0.72, h * 0.09, 0.05); });
    c.aggiungi(fianco([[b - muso - 0.02, h * 0.7], [b - muso + 0.06, h * 0.7], [b - muso - 0.64, h * 1.07], [b - muso - 0.74, h * 1.07]]), vetro, posa(0, 0, 0, 1, 1, w * 0.74), 0);
  } else {
    const x = b - muso, cab = Math.min(1.5, l * 0.22);
    c.aggiungi(fianco([[a, basso], [b, basso], [b, basso + h * 0.42], [x - 0.02, basso + h * 0.56], [x - 0.75, basso + h], [a, basso + h]]), o.corpo, posa(0, 0, 0, 1, 1, w), 0.18);
    box(o.fascia, -0.02, basso + h * 0.22, 0, l - 0.06, h * 0.13, w + 0.07);
    c.aggiungi(fianco([[x - 0.02, basso + h * 0.6], [x + 0.06, basso + h * 0.58], [x - 0.62, basso + h * 0.95], [x - 0.74, basso + h * 0.95]]), vetro, posa(0, 0, 0, 1, 1, w * 0.86), 0.04);
    lati((s) => { c.aggiungi(fianco([[x - cab - 0.5, basso + h * 0.53], [x - 0.12, basso + h * 0.53], [x - 0.78, basso + h * 0.88], [x - cab - 0.5, basso + h * 0.88]]), vetro, posa(0, 0, s * (w / 2 + 0.02), 1, 1, 0.07), 0);
      box(scuro, x - cab - 0.72, basso + 0.15, s * (w / 2 + 0.03), 0.06, h * 0.75, 0.05); box(scuro, x + 0.02, basso + h * 0.56, s * (w / 2 + 0.24), 0.16, 0.5, 0.34, 0.03); });
    box(scuro, a - 0.02, basso + 0.2, 0, 0.06, h * 0.74, 0.06); // porte dietro
  }
  // Fari, stop, paraurti, targa, ruote coi cerchi
  const y = h < 2.6 ? h * 0.38 : basso + h * 0.24;
  lati((s) => { box(faro, b - 0.02, y, s * w * 0.34, 0.14, h < 2.6 ? 0.24 : 0.36, w * 0.2, 0.04); box(stop, a + 0.02, y, s * w * 0.38, 0.12, h < 2.6 ? 0.22 : 0.44, w * 0.15, 0.03); });
  box(ferro, b + 0.02, basso - 0.18, 0, 0.26, 0.34, w * 0.98, 0.05); box(ferro, a - 0.02, basso - 0.18, 0, 0.26, 0.34, w * 0.98, 0.05); box(col('--bianco'), b + 0.12, basso - 0.1, 0, 0.1, 0.2, 0.7);
  for (const x of l > 14 ? [-l * 0.34, -l * 0.22, l * 0.22, l * 0.34] : [-l * 0.31, l * 0.31]) lati((s) => { c.aggiungi(GOMMA, scuro, ruota(x, s * (w / 2 - 0.1), r + 0.05, 0.36), 0); box(ferro, x, r * 0.72, s * (w / 2 + 0.085), r * 0.62, r * 0.62, 0.04); });
}

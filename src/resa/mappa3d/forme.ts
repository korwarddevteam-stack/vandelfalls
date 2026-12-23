// 3D (PO-171, PO-173): le forme di base da cui si costruisce tutto, larghe 1 e appoggiate a terra.
import { BoxGeometry, BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, IcosahedronGeometry } from 'three';

export const CUBO = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
export const TUBO = new CylinderGeometry(0.5, 0.5, 1, 14).translate(0, 0.5, 0);
export const CIMA = new CylinderGeometry(0.34, 0.5, 1, 14).translate(0, 0.5, 0);
export const CONO = new ConeGeometry(0.5, 1, 9).translate(0, 0.5, 0);
export const CHIOMA = new IcosahedronGeometry(0.5, 1).translate(0, 0.5, 0);
/** Prisma lungo z con la sezione data (tetti): punti in senso antiorario. */
function prisma(xs: [number, number][]): BufferGeometry {
  const p: number[] = [], n = xs.length;
  for (let i = 1; i < n - 1; i++) {
    const [a, b, c] = [xs[0]!, xs[i]!, xs[i + 1]!];
    p.push(a[0], a[1], 0.5, b[0], b[1], 0.5, c[0], c[1], 0.5, a[0], a[1], -0.5, c[0], c[1], -0.5, b[0], b[1], -0.5);
  }
  for (let i = 0; i < n; i++) {
    const a = xs[i]!, b = xs[(i + 1) % n]!;
    p.push(a[0], a[1], 0.5, a[0], a[1], -0.5, b[0], b[1], -0.5, a[0], a[1], 0.5, b[0], b[1], -0.5, b[0], b[1], 0.5);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals();
  return g;
}
export const TETTO = prisma([[-0.55, 0], [0.55, 0], [0, 1]]);
export const DENTE = prisma([[-0.5, 0], [0.5, 0], [0.5, 1]]); // tetti a dente di sega delle fonderie

// Prova 3D (PO-171): la città attorno allo stadio, costruita una volta con seme fisso (caso.ts): terreno, strade, case,
// fonderie di Kiln e collina di Skyfield (D-032). Una maglia per tutto, più il contorno.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, Mesh,
  MeshBasicMaterial, PlaneGeometry, type CatmullRomCurve3,
} from 'three';
import { creaCaso } from '../../logica/caso.ts';
import { col, Costruttore, fumetto, posa } from './materiali.ts';
import { INCROCIO, terreno, VIE } from './luoghi.ts';
import type { Pianta } from './pianta.ts';

export const CUBO = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
export const TUBO = new CylinderGeometry(0.5, 0.5, 1, 10).translate(0, 0.5, 0);
const CIMA = new CylinderGeometry(0.34, 0.5, 1, 10).translate(0, 0.5, 0);
export const CONO = new ConeGeometry(0.5, 1, 7).translate(0, 0.5, 0);
const CHIOMA = new IcosahedronGeometry(0.5, 0).translate(0, 0.5, 0);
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
const DENTE = prisma([[-0.5, 0], [0.5, 0], [0.5, 1]]); // tetti a dente di sega delle fonderie

/** Striscia piatta lungo una curva (strade e linee). */
export function nastro(c: CatmullRomCurve3, largo: number, y: number, colore: Color, da = 0, a = 1): Mesh {
  const N = 40, p: number[] = [];
  const lato = (u: number) => { const q = c.getPointAt(u), t = c.getTangentAt(u); return [q.x - t.z * largo / 2, q.z + t.x * largo / 2, q.x + t.z * largo / 2, q.z - t.x * largo / 2] as const; };
  for (let i = 0; i < N; i++) {
    const [ax, az, bx, bz] = lato(da + ((a - da) * i) / N), [cx, cz, dx, dz] = lato(da + ((a - da) * (i + 1)) / N);
    p.push(ax, y, az, cx, y, cz, bx, y, bz, bx, y, bz, cx, y, cz, dx, y, dz);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals();
  const m = new Mesh(g, fumetto({ color: colore, side: DoubleSide })); m.receiveShadow = true;
  return m;
}

export interface Citta { gruppo: Group; ciminiere: [number, number, number][]; finestre: MeshBasicMaterial }

export function costruisciCitta(pianta: Pianta): Citta {
  const caso = creaCaso(171), r = () => caso.numero(), fra = (a: number, b: number) => a + r() * (b - a);
  const scegli = <T>(xs: T[]) => xs[Math.floor(r() * xs.length)]!;
  const gruppo = new Group(), c = new Costruttore(), luci: [number, number, number, number, number][] = [];

  // Terreno: piatto in città, la collina a destra; il colore passa dall'erba al selciato
  const piano = new PlaneGeometry(420, 420, 84, 84).rotateX(-Math.PI / 2), pos = piano.getAttribute('position') as BufferAttribute;
  const tinte = new Float32Array(pos.count * 3), suolo = col('suolo'), erba = col('erba'), scura = col('erba-scura');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = terreno(x, z); pos.setY(i, h);
    const k = h > 0.4 || Math.hypot(x, z) > 150 ? (r() < 0.5 ? erba : scura) : suolo;
    tinte.set([k.r, k.g, k.b], i * 3);
  }
  piano.setAttribute('color', new BufferAttribute(tinte, 3)); piano.computeVertexNormals();
  const terra = new Mesh(piano, fumetto({ vertexColors: true })); terra.receiveShadow = true; gruppo.add(terra);

  // Piazzale e strade
  const largo = new Mesh(new CylinderGeometry(1, 1, 0.12, 56).scale(47, 1, 41).translate(0, 0, 6), fumetto({ color: col('piazzale') }));
  largo.receiveShadow = true; gruppo.add(largo);
  for (const via of [...Object.values(VIE), INCROCIO]) {
    const vera = via !== INCROCIO;
    gruppo.add(nastro(via, vera ? 13 : 9, 0.1, col('marciapiede')), nastro(via, vera ? 9.4 : 6.6, 0.16, col('asfalto')));
    for (let u = 0.02; u < 0.97; u += vera ? 0.05 : 0.09) gruppo.add(nastro(via, 0.35, 0.2, col('linea'), u, u + (vera ? 0.024 : 0.045)));
  }

  const casa = (x: number, z: number, w: number, h: number, d: number, muro: Color, tetto: Color, y = 0) => {
    c.aggiungi(CUBO, muro, posa(x, y, z, w, h, d));
    if (r() < 0.6) c.aggiungi(TETTO, tetto, posa(x, y + h, z, w, fra(1.6, 3), d + 0.8, 0));
    else { c.aggiungi(CUBO, tetto, posa(x, y + h, z, w + 0.7, 0.6, d + 0.7)); if (h > 7) c.aggiungi(CUBO, muro, posa(x + w * 0.2, y + h + 0.6, z, 1.6, 1.6, 1.6)); }
    for (let fy = 1.8; fy < h - 1; fy += 2.4) for (let fx = -w / 2 + 1.4; fx < w / 2 - 0.8; fx += 2.2) if (r() < 0.62) luci.push([x + fx, y + fy, z + d / 2 + 0.06, 0, 1]);
  };
  const albero = (x: number, z: number, s = 1) => {
    const y = terreno(x, z);
    c.aggiungi(TUBO, col('legno'), posa(x, y, z, 0.5 * s, 1.6 * s, 0.5 * s), 0.1).aggiungi(CHIOMA, r() < 0.5 ? col('erba') : col('erba-scura'), posa(x, y + 1.2 * s, z, 3.2 * s, 3.4 * s, 3.2 * s, r() * 3), 0.2);
  };

  // Fonderie di Kiln: capannoni di mattoni, tetti a dente di sega, ciminiere
  const ciminiere: Citta['ciminiere'] = [];
  const mattoni = [col('mattone-1'), col('mattone-2'), col('mattone-3')], ferro = col('ferro');
  const fonderia = (x: number, z: number, n: number, alta: number) => {
    for (let i = 0; i < n; i++) {
      c.aggiungi(CUBO, mattoni[i % 3]!, posa(x + i * 7, 0, z, 7, 6, 15)).aggiungi(DENTE, ferro, posa(x + i * 7, 6, z, 7, 3.2, 15));
      for (let k = -5; k <= 5; k += 3.3) luci.push([x + i * 7 + 1.2, 3, z + 7.56, 0, 1.7]);
    }
    for (const [dx, h] of [[-3, alta], [n * 7 - 1, alta * 0.78]] as const) {
      c.aggiungi(CIMA, mattoni[1]!, posa(x + dx, 0, z - 9, 4, h, 4)).aggiungi(TUBO, col('linea'), posa(x + dx, h - 4, z - 9, 3, 1.4, 3)).aggiungi(TUBO, ferro, posa(x + dx, h, z - 9, 3.2, 0.9, 3.2));
      ciminiere.push([x + dx, h + 1.5, z - 9]);
    }
  };
  fonderia(-108, 48, 4, 31); fonderia(-88, 24, 3, 26); fonderia(-84, -34, 3, 30); fonderia(-62, -62, 2, 24);
  for (const [x, z] of [[-70, 44], [-66, 34], [-74, 12]] as const) c.aggiungi(TUBO, ferro, posa(x, 0, z, 6, 5, 6)).aggiungi(TUBO, mattoni[2]!, posa(x, 5, z, 6.4, 0.7, 6.4)); // serbatoi

  // Skyfield: ville chiare coi tetti azzurri sulla collina, cipressi
  const muri = [col('villa-1'), col('villa-2'), col('villa-3')], azzurro = col('tetto-villa');
  for (let i = 0; i < 46; i++) {
    const [cx, cz] = i % 5 < 3 ? [100, 24] : [96, -62], a = i * 2.4, q = 9 + (i % 9) * 4, x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q * 0.9, y = terreno(x, z);
    if (x < 58 || (z > 50 && x < 100) || Math.hypot(x - 84, z - 76) < 13) continue;
    if (i % 3 === 2) { c.aggiungi(CONO, scura, posa(x, y - 0.4, z, 2.6, 8, 2.6), 0.2); continue; }
    const w = fra(6, 8.5), h = fra(4.5, 7), d = fra(5.5, 7.5);
    c.aggiungi(CUBO, scegli(muri), posa(x, y - 3, z, w, h + 3, d)).aggiungi(TETTO, azzurro, posa(x, y + h, z, w, 2.6, d + 1));
    for (const fx of [-w / 4, w / 4]) luci.push([x + fx, y + h * 0.55, z + d / 2 + 0.06, 0, 1.3]);
  }

  // Isolati della città: più alti dietro lo stadio, bassi davanti perché non coprano niente
  const case5 = [1, 2, 3, 4, 5].map((n) => col(`casa-${n}`)), tetti = [1, 2, 3].map((n) => col(`tetto-${n}`));
  const radure = Object.values(pianta.posti).filter((p) => p.buca && p.id !== 'piazzale' && !/^strada_/.test(p.id));
  const vie = [...Object.values(VIE), INCROCIO, ...Object.values(pianta.vie)].flatMap((k) => k.getSpacedPoints(30));
  // Fra la camera e il posto inquadrato niente case: la visuale resta sgombra
  const visuali = Object.values(pianta.posti).filter((p) => (p.buca || p.tipo === 'retro') && p.id !== 'piazzale').map((p) => ({ p, az: pianta.riprese[p.id]!.az }));
  const davantiA = (x: number, z: number, m: number) => visuali.some(({ p, az }) => { const dx = x - p.x, dz = z - p.z, lungo = dx * Math.sin(az) + dz * Math.cos(az); return lungo > 0 && lungo < 48 && Math.abs(dx * Math.cos(az) - dz * Math.sin(az)) < 13 + m; });
  const libero = (x: number, z: number, m: number) => !davantiA(x, z, m) && (x / (49 + m)) ** 2 + ((z - 6) / (43 + m)) ** 2 > 1 && vie.every((p) => Math.hypot(p.x - x, p.z - z) > 8.5 + m) && radure.every((p) => Math.hypot(p.x - x, p.z - 2 - z) > 14 + m)
    && terreno(x, z) < 0.3 && !(x < -56 && z > 8 && z < 62) && !(x < -52 && x > -92 && z < -20 && z > -78);
  for (let gx = -144; gx <= 144; gx += 15) for (let gz = -136; gz <= 118; gz += 15) {
    for (let k = 0; k < 2; k++) {
      const x = gx + fra(-3, 3) + k * 7, z = gz + fra(-4, 4);
      if (!libero(x, z, 5)) { if (libero(x, z, 1.5)) albero(x, z, fra(0.8, 1.2)); continue; }
      const davanti = z > 44, h = davanti ? fra(3, 5) : fra(5, 9) + Math.max(0, -z - 45) * fra(0.05, 0.2);
      casa(x, z, fra(5.5, 7), h, fra(6, 9), scegli(case5), scegli(tetti));
    }
    const ax = gx + 7, az = gz + 7.5; if (r() < 0.5 && libero(ax, az, 1.5)) albero(ax, az);
  }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, x = Math.cos(a) * 44, z = 6 + Math.sin(a) * 38; if (Math.abs(x) > 9 && vie.every((p) => Math.hypot(p.x - x, p.z - z) > 8)) albero(x, z, 0.9); }
  gruppo.add(c.fine());

  // Finestre: accese la sera (il colore lo cambia la luce del momento)
  const finestre = new MeshBasicMaterial({ color: col('finestra') });
  const vetri = new InstancedMesh(new PlaneGeometry(0.9, 1.15), finestre, luci.length);
  luci.forEach(([x, y, z, g, s], i) => vetri.setMatrixAt(i, posa(x, y, z, s, s, 1, g)));
  gruppo.add(vetri);
  return { gruppo, ciminiere, finestre };
}

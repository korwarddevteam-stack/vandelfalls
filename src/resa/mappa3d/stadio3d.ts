// Prova 3D (PO-171): lo stadio. Catino a gradoni con le curve dei colori dei club (D-086), tribuna coperta sul lato lontano,
// prato, porte, torri faro. I posti a sedere servono anche alla folla (gente3d.ts).
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { token } from '../mappa/sfondo.ts';
import { CUBO, TUBO } from './citta3d.ts';
import { giro, STADIO } from './luoghi.ts';
import { col, Costruttore, fumetto, posa } from './materiali.ts';

export interface ClubDueColori { primario: Color; secondario: Color }
export type Lato = 'sx' | 'dx' | 'centro';
export const latoDi = (ang: number): Lato => { const c = Math.cos(ang); return c < -0.72 ? 'sx' : c > 0.72 ? 'dx' : 'centro'; };

/** Il posto della fila f (0 la più bassa) all'angolo dato. */
export function posto(f: number, ang: number): [number, number, number] {
  const { a, b, A, B, alto, file } = STADIO, k = (f + 0.5) / file, [x, z] = giro(a + (A - a) * k, b + (B - b) * k, ang);
  return [x, 1.6 + (alto - 1.6) * ((f + 1) / file), z];
}

function catino(club: { sx: ClubDueColori; dx: ClubDueColori }): Mesh {
  const { a, b, A, B, alto, file } = STADIO, N = 96, p: number[] = [], k: number[] = [];
  const grigio = [col('cemento'), col('cemento-scuro')];
  const tinta = (ang: number, f: number) => {
    const l = latoDi(ang), base = l === 'sx' ? club.sx.primario : l === 'dx' ? club.dx.primario : grigio[f % 2]!;
    return l === 'centro' ? base : base.clone().multiplyScalar(f % 2 ? 0.62 : 0.78);
  };
  const quad = (q: [number, number, number][], t: Color) => { for (const i of [0, 1, 2, 2, 1, 3]) { p.push(...q[i]!); k.push(t.r, t.g, t.b); } };
  const anello = (f: number) => { const u = f / file; return [a + (A - a) * u, b + (B - b) * u] as const; };
  const alta = (f: number) => 1.6 + (alto - 1.6) * (f / file);
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2, am = (a0 + a1) / 2;
    const pt = (r: readonly [number, number], y: number, g: number): [number, number, number] => { const [x, z] = giro(r[0], r[1], g); return [x, y, z]; };
    quad([pt([a, b], 0, a0), pt([a, b], 0, a1), pt([a, b], alta(0), a0), pt([a, b], alta(0), a1)], grigio[1]!);
    for (let f = 0; f < file; f++) {
      const t = tinta(am, f), r0 = anello(f), r1 = anello(f + 1);
      quad([pt(r0, alta(f), a0), pt(r0, alta(f), a1), pt(r0, alta(f + 1), a0), pt(r0, alta(f + 1), a1)], t.clone().multiplyScalar(0.7));
      quad([pt(r0, alta(f + 1), a0), pt(r0, alta(f + 1), a1), pt(r1, alta(f + 1), a0), pt(r1, alta(f + 1), a1)], t);
    }
    const f0 = [A, B] as const, f1 = [A + 1.4, B + 1.4] as const;
    quad([pt(f0, alto, a0), pt(f0, alto, a1), pt(f0, alto + 1.3, a0), pt(f0, alto + 1.3, a1)], grigio[1]!);
    quad([pt(f0, alto + 1.3, a0), pt(f0, alto + 1.3, a1), pt(f1, alto + 1.3, a0), pt(f1, alto + 1.3, a1)], grigio[0]!);
    const l = latoDi(am), fascia = l === 'sx' ? club.sx.primario : l === 'dx' ? club.dx.primario : grigio[1]!;
    quad([pt(f1, alto + 1.3, a0), pt(f1, alto + 1.3, a1), pt(f1, alto - 2.4, a0), pt(f1, alto - 2.4, a1)], fascia);
    quad([pt(f1, alto - 2.4, a0), pt(f1, alto - 2.4, a1), pt(f1, 0, a0), pt(f1, 0, a1)], i % 4 < 2 ? grigio[0]! : grigio[1]!.clone().multiplyScalar(0.62));
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(k), 3)); g.computeVertexNormals();
  const m = new Mesh(g, fumetto({ vertexColors: true, side: DoubleSide })); m.castShadow = m.receiveShadow = true;
  return m;
}

function prato(): Mesh {
  const c = document.createElement('canvas'); c.width = 768; c.height = 480; const f = c.getContext('2d')!;
  for (let i = 0; i < 12; i++) { f.fillStyle = token(i % 2 ? '--mappa-prato-1' : '--mappa-prato-2'); f.fillRect(i * 64, 0, 64, 480); }
  f.strokeStyle = f.fillStyle = token('--bianco'); f.lineWidth = 5; f.strokeRect(24, 20, 720, 440);
  f.beginPath(); f.moveTo(384, 20); f.lineTo(384, 460); f.moveTo(454, 240); f.arc(384, 240, 70, 0, 7); f.stroke();
  for (const x of [24, 644]) f.strokeRect(x, 130, 100, 220);
  for (const x of [24, 704]) f.strokeRect(x, 190, 40, 100);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const m = new Mesh(new PlaneGeometry(41, 25.6).rotateX(-Math.PI / 2).translate(0, 0.28, 0), fumetto({ map: t })); m.receiveShadow = true;
  return m;
}

export interface Stadio3D { gruppo: Group; coni: MeshBasicMaterial; lampade: MeshBasicMaterial }

export function costruisciStadio(club: { sx: ClubDueColori; dx: ClubDueColori }): Stadio3D {
  const gruppo = new Group(), c = new Costruttore(), grigio = col('cemento-scuro'), chiaro = col('cemento');
  gruppo.add(catino(club), prato());
  // pilastri del muro esterno, coi colori della curva
  for (let i = 0; i < 40; i++) {
    const a = ((i + 0.5) / 40) * Math.PI * 2, [x, z] = giro(STADIO.A + 2, STADIO.B + 2, a);
    c.aggiungi(CUBO, chiaro, posa(x, 0, z, 1, STADIO.alto + 0.6, 1, -a), 0.14);
  }
  // tribuna coperta (lato lontano): il tetto su sei colonne
  for (let i = 0; i < 6; i++) c.aggiungi(CUBO, grigio, posa(-17.5 + i * 7, STADIO.alto, -STADIO.B - 0.6, 0.8, 8, 0.8), 0.14);
  c.aggiungi(CUBO, chiaro, posa(0, STADIO.alto + 7.6, -STADIO.B + 3.6, 41, 0.9, 9.5), 0.25).aggiungi(CUBO, col('--giallo'), posa(0, STADIO.alto + 7.3, -STADIO.B + 8.4, 41, 1.5, 0.5), 0.2);
  // porte
  for (const s of [-1, 1]) {
    for (const z of [-2.2, 2.2]) c.aggiungi(CUBO, col('--bianco'), posa(s * 19.2, 0.2, z, 0.3, 2.3, 0.3), 0.08);
    c.aggiungi(CUBO, col('--bianco'), posa(s * 19.2, 2.4, 0, 0.3, 0.3, 4.7), 0.08);
  }
  // ingressi sul piazzale: tornelli e pensilina
  for (let i = -3; i <= 3; i++) c.aggiungi(CUBO, col('--giallo'), posa(i * 2.6, 0, STADIO.B + 4.6, 0.7, 1.7, 2), 0.14);
  c.aggiungi(CUBO, col('--nero'), posa(0, 4.6, STADIO.B + 4.2, 20, 0.8, 4), 0.2);
  for (const x of [-9.4, 9.4]) c.aggiungi(CUBO, grigio, posa(x, 0, STADIO.B + 5.6, 0.7, 4.7, 0.7), 0.12);
  // torri faro
  const lampade = new MeshBasicMaterial({ color: col('--mappa-faro') });
  const coni = new MeshBasicMaterial({ color: col('--mappa-faro'), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 41, z = sz * 25, g = Math.atan2(-x, -z);
    c.aggiungi(TUBO, grigio, posa(x, 0, z, 1.3, 31, 1.3), 0.16).aggiungi(CUBO, col('--nero'), posa(x, 30, z, 8, 5, 1.2, g), 0.2);
    const l = new Mesh(new PlaneGeometry(7.2, 4.2), lampade); l.position.set(x - sx * 0.62, 32.5, z - sz * 0.5); l.rotation.y = g; gruppo.add(l);
    const cono = new Mesh(new ConeGeometry(17, 52, 24, 1, true).translate(0, -26, 0), coni);
    cono.position.set(x, 32.5, z); cono.lookAt(0, 0, 0); cono.rotateX(-Math.PI / 2); gruppo.add(cono);
  }
  gruppo.add(c.fine());
  return { gruppo, coni, lampade };
}

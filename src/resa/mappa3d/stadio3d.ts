// Scena 3D (PO-171): lo stadio. Catino a gradoni con le curve dei colori dei club (D-086), tribuna coperta sul lato lontano,
// prato, porte, torri faro. I posti a sedere servono anche alla folla (gente3d.ts).
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, PlaneGeometry, RepeatWrapping, ShaderMaterial, SRGBColorSpace, type Matrix4 } from 'three';
import { token } from '../token.ts';
import { CAMPO } from './calcio.ts';
import { CUBO, TUBO } from './citta3d.ts';
import type { Ingombro } from './ingombri.ts';
import { giro, STADIO } from './luoghi.ts';
import { col, Costruttore, fumetto, posa } from './materiali.ts';

/** Quanto sale il parapetto sopra l'ultima fila: da sotto non si vedono teste a metà (PO-210). */
const PARAPETTO = 2.1;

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
      const t = i % 8 === 4 ? grigio[f % 2]!.clone().multiplyScalar(1.12) : tinta(am, f), r0 = anello(f), r1 = anello(f + 1);
      quad([pt(r0, alta(f), a0), pt(r0, alta(f), a1), pt(r0, alta(f + 1), a0), pt(r0, alta(f + 1), a1)], t.clone().multiplyScalar(0.7));
      quad([pt(r0, alta(f + 1), a0), pt(r0, alta(f + 1), a1), pt(r1, alta(f + 1), a0), pt(r1, alta(f + 1), a1)], t);
    }
    const f0 = [A, B] as const, f1 = [A + 1.4, B + 1.4] as const;
    const su = alto + PARAPETTO; quad([pt(f0, alto, a0), pt(f0, alto, a1), pt(f0, su, a0), pt(f0, su, a1)], grigio[1]!);
    quad([pt(f0, su, a0), pt(f0, su, a1), pt(f1, su, a0), pt(f1, su, a1)], grigio[0]!);
    const l = latoDi(am), fascia = l === 'sx' ? club.sx.primario : l === 'dx' ? club.dx.primario : grigio[1]!;
    quad([pt(f1, su, a0), pt(f1, su, a1), pt(f1, alto - 2.4, a0), pt(f1, alto - 2.4, a1)], fascia);
    quad([pt(f1, alto - 2.4, a0), pt(f1, alto - 2.4, a1), pt(f1, 0, a0), pt(f1, 0, a1)], i % 4 < 2 ? grigio[0]! : grigio[1]!.clone().multiplyScalar(0.62));
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(k), 3)); g.computeVertexNormals();
  const m = new Mesh(g, fumetto({ vertexColors: true, side: DoubleSide })); m.castShadow = m.receiveShadow = true;
  return m;
}

/** Il prato con le righe di un campo vero, in proporzione: aree, dischetti, lunette, cerchio, angoli (calcio.ts gioca sulle stesse misure). */
function prato(): Mesh {
  const k = 36, c = document.createElement('canvas'), X = 41, Z = 25.6; c.width = X * k; c.height = Math.round(Z * k); const f = c.getContext('2d')!, px = (x: number) => (x + X / 2) * k, pz = (z: number) => (z + Z / 2) * k, { lungo: L, largo: W, area, areaLarga, piccola, piccolaLarga } = CAMPO;
  for (let i = 0; i < 16; i++) { f.fillStyle = token(i % 2 ? '--mappa-prato-1' : '--mappa-prato-2'); f.fillRect((i * c.width) / 16, 0, c.width / 16 + 1, c.height); }
  f.strokeStyle = f.fillStyle = token('--bianco'); f.lineWidth = 5; const riga = (x: number, z: number, w: number, h: number) => f.strokeRect(px(x), pz(z), w * k, h * k), arco = (x: number, z: number, r: number, da: number, a: number) => { f.beginPath(); f.arc(px(x), pz(z), r * k, da, a); f.stroke(); }, punto = (x: number, z: number) => { f.beginPath(); f.arc(px(x), pz(z), 6, 0, 7); f.fill(); };
  riga(-L, -W, 2 * L, 2 * W); riga(0, -W, 0, 2 * W); arco(0, 0, 1.68 * 1.6, 0, 7); punto(0, 0);
  for (const s of [-1, 1]) {
    const A = area * 1.9, B = piccola * 1.9, dischetto = A * 0.667, r = 2.69, apre = Math.acos((A - dischetto) / r); riga(s < 0 ? -L : L - A, -areaLarga, A, 2 * areaLarga); riga(s < 0 ? -L : L - B, -piccolaLarga, B, 2 * piccolaLarga); punto(s * (L - dischetto), 0);
    arco(s * (L - dischetto), 0, r, (s < 0 ? 0 : Math.PI) - apre, (s < 0 ? 0 : Math.PI) + apre); for (const z of [-1, 1]) arco(s * L, z * W, 0.6, s < 0 ? (z < 0 ? 0 : -Math.PI / 2) : z < 0 ? Math.PI / 2 : Math.PI, s < 0 ? (z < 0 ? Math.PI / 2 : 0) : z < 0 ? Math.PI : Math.PI * 1.5);
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  const m = new Mesh(new PlaneGeometry(X, Z).rotateX(-Math.PI / 2).translate(0, 0.28, 0), fumetto({ map: t })); m.receiveShadow = true;
  return m;
}

/** Maxischermo: strisce coi colori del club e la «V» di Vandel Falls. Nessun risultato: quello lo dicono i testi. */
function schermo(k: ClubDueColori): CanvasTexture {
  const c = document.createElement('canvas'); c.width = 256; c.height = 140; const f = c.getContext('2d')!, tinta = (x: Color) => ['#', x.getHexString()].join('');
  f.fillStyle = tinta(k.primario); f.fillRect(0, 0, 256, 140); f.fillStyle = tinta(k.secondario); for (let i = -2; i < 9; i += 2) { f.beginPath(); f.moveTo(i * 32, 140); f.lineTo(i * 32 + 32, 140); f.lineTo(i * 32 + 82, 0); f.lineTo(i * 32 + 50, 0); f.fill(); }
  f.fillStyle = token('--giallo'); f.strokeStyle = token('--nero'); f.lineWidth = 9; f.beginPath(); [[82, 22], [112, 22], [128, 78], [144, 22], [174, 22], [142, 118], [114, 118]].forEach(([x, y], i) => (i ? f.lineTo(x!, y!) : f.moveTo(x!, y!))); f.closePath(); f.stroke(); f.fill();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

/** I cartelloni a bordo campo, il maxischermo e la porta: i nomi sono quelli dei club inventati della partita. */
function rete(): CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 32; const f = c.getContext('2d')!; f.strokeStyle = token('--bianco'); f.lineWidth = 3; f.strokeRect(0, 0, 32, 32);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(9, 4); return t;
}
function luminosi(club: { sx: ClubDueColori; dx: ClubDueColori }): { maglia: Mesh; tempo: { value: number } } {
  const { a, b } = STADIO, N = 72, p: number[] = [], u: number[] = [], tempo = { value: 0 };
  for (let i = 0; i < N; i++) { const [x0, z0] = giro(a - 0.7, b - 0.7, (i / N) * Math.PI * 2), [x1, z1] = giro(a - 0.7, b - 0.7, ((i + 1) / N) * Math.PI * 2);
    for (const [x, y, z, k] of [[x0, 0.3, z0, 0], [x1, 0.3, z1, 1], [x0, 1.4, z0, 0], [x0, 1.4, z0, 0], [x1, 0.3, z1, 1], [x1, 1.4, z1, 1]] as const) { p.push(x, y, z); u.push((i + k) / N, (y - 0.3) / 1.1); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(u), 2));
  const m = new ShaderMaterial({ side: DoubleSide, uniforms: { uTempo: tempo, uSx: { value: club.sx.primario }, uDx: { value: club.dx.primario }, uCampo: { value: col('inchiostro') }, uSegno: { value: col('--giallo') } },
    vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uTempo; uniform vec3 uSx, uDx, uCampo, uSegno; varying vec2 vU; void main() { float s = vU.x * 24. + uTempo * .25, k = floor(mod(s, 4.)); vec2 q = vec2(fract(s), vU.y);
      vec3 c = k < 1. ? uSx : k < 2. ? uCampo : k < 3. ? uDx : uSegno; float riga = step(.5, fract(q.x * 6. + q.y * .9)); c = mix(c, c * .62, riga * step(.12, q.x) * step(q.x, .88) * step(.2, q.y) * step(q.y, .8)); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` });
  return { maglia: new Mesh(g, m), tempo };
}

/** PO-210: porte (dietro la riga: chi ci capita esce verso la curva), panchine, tornelli e pilastri della pensilina: la gente non ci sta dentro. */
export const FERMI_STADIO: Ingombro[] = [...[-1, 1].flatMap((s) => [{ x: s * 18.4, z: 0, giro: 0, l: 4.2, w: CAMPO.porta * 2 + 0.3 }, { x: s * 7, z: -14.1, giro: 0, l: 6.4, w: 1.8 }, { x: s * 9.4, z: STADIO.B + 5.6, giro: 0, l: 0.7, w: 0.7 }]), ...[-3, -2, -1, 0, 1, 2, 3].map((i) => ({ x: i * 2.6, z: STADIO.B + 4.6, giro: 0, l: 0.8, w: 2.1 }))];
export interface Stadio3D { gruppo: Group; coni: MeshBasicMaterial; lampade: MeshBasicMaterial; notte: (si: boolean) => void; muovi: (t: number) => void }

export function costruisciStadio(club: { sx: ClubDueColori; dx: ClubDueColori }): Stadio3D {
  const gruppo = new Group(), c = new Costruttore(), grigio = col('cemento-scuro'), chiaro = col('cemento');
  gruppo.add(catino(club), prato());
  // pilastri del muro esterno, coi colori della curva
  for (let i = 0; i < 40; i++) {
    const a = ((i + 0.5) / 40) * Math.PI * 2, [x, z] = giro(STADIO.A + 2, STADIO.B + 2, a);
    c.aggiungi(CUBO, chiaro, posa(x, 0, z, 1, STADIO.alto + PARAPETTO - 0.7, 1, -a), 0.14);
  }
  // fra un pilastro e l'altro: arcata a terra, vetrata a metà, fascia chiara; sulle curve i drappi dei club
  const arcate = new MeshBasicMaterial({ color: col('inchiostro') }), vetrate = new MeshBasicMaterial({ color: col('vetro-spento') }), pA: Matrix4[] = [], pV: Matrix4[] = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2, [x, z] = giro(STADIO.A + 1.5, STADIO.B + 1.5, a), [x0, z0] = giro(STADIO.A + 2, STADIO.B + 2, a - 0.02), [x1, z1] = giro(STADIO.A + 2, STADIO.B + 2, a + 0.02), g = Math.atan2(-(z1 - z0), x1 - x0) + Math.PI, l = latoDi(a);
    const largo = Math.max(1.6, Math.hypot(...giro(STADIO.A + 2, STADIO.B + 2, a + 0.05).map((q, k) => q - giro(STADIO.A + 2, STADIO.B + 2, a - 0.05)[k]!) as [number, number]) * 0.95), fuori = 0.14, ox = x + Math.sin(g) * fuori, oz = z + Math.cos(g) * fuori;
    if (!(Math.abs(x) < 11 && z > 0)) pA.push(posa(ox, 2.1, oz, largo, 4.2, 1, g));
    pV.push(posa(ox, 7.6, oz, largo, 2.4, 1, g)); c.aggiungi(CUBO, chiaro, posa(ox, 5.2, oz, largo + 0.5, 0.5, 0.5, g), 0.08).aggiungi(CUBO, chiaro, posa(ox, 9.2, oz, largo + 0.5, 0.4, 0.5, g), 0.08);
    if (l !== 'centro' && i % 2 === 0) { const k = club[l]; c.aggiungi(CUBO, k.primario, posa(x + Math.sin(g) * 0.9, 3.4, z + Math.cos(g) * 0.9, 2, 8.4, 0.12, g), 0.08).aggiungi(CUBO, k.secondario, posa(x + Math.sin(g) * 0.98, 5.4, z + Math.cos(g) * 0.98, 2.02, 1.5, 0.12, g), 0); }
  }
  const pannelli = (xs: Matrix4[], m: MeshBasicMaterial) => { const o = new InstancedMesh(new PlaneGeometry(1, 1), m, xs.length); xs.forEach((q, i) => o.setMatrixAt(i, q)); return o; };
  const bordo = luminosi(club); gruppo.add(pannelli(pA, arcate), pannelli(pV, vetrate), bordo.maglia);
  // tribuna coperta (lato lontano): il tetto su sei colonne
  for (let i = 0; i < 6; i++) c.aggiungi(CUBO, grigio, posa(-17.5 + i * 7, STADIO.alto, -STADIO.B - 0.6, 0.8, 8, 0.8), 0.14);
  c.aggiungi(CUBO, chiaro, posa(0, STADIO.alto + 7.6, -STADIO.B + 3.6, 41, 0.9, 9.5), 0.25).aggiungi(CUBO, col('--giallo'), posa(0, STADIO.alto + 7.3, -STADIO.B + 8.4, 41, 1.5, 0.5), 0.2);
  // porte
  const maglie = new MeshBasicMaterial({ map: rete(), transparent: true, opacity: 0.55, side: DoubleSide, depthWrite: false, alphaTest: 0.05 });
  for (const s of [-1, 1]) {
    const dietro = new Mesh(new PlaneGeometry(CAMPO.porta * 2 + 0.1, 2.7), maglie); dietro.position.set(s * 20.3, 1.35, 0); dietro.rotation.set(0, Math.PI / 2, 0); const sopra = new Mesh(new PlaneGeometry(1.2, CAMPO.porta * 2 + 0.1), maglie); sopra.position.set(s * 19.75, 2.75, 0); sopra.rotation.x = -Math.PI / 2; gruppo.add(dietro, sopra); for (const z of [-CAMPO.porta, CAMPO.porta]) { const fianco = new Mesh(new PlaneGeometry(1.1, 2.6), maglie); fianco.position.set(s * 19.75, 1.3, z); gruppo.add(fianco); }
    for (const z of [-11.73, 11.73]) c.aggiungi(CUBO, col('--giallo'), posa(s * 19.2, 0.3, z, 0.1, 1.5, 0.1), 0.05).aggiungi(CUBO, col('--magenta'), posa(s * 18.9, 1.4, z, 0.6, 0.4, 0.06), 0.03); // bandierine
    c.aggiungi(CUBO, chiaro, posa(s * 7, 0.3, -14.1, 6, 1.5, 1.2), 0.1).aggiungi(CUBO, s < 0 ? club.sx.primario : club.dx.primario, posa(s * 7, 1.8, -13.9, 6.4, 0.2, 1.8), 0.08); // panchine
    for (const z of [-CAMPO.porta, CAMPO.porta]) c.aggiungi(CUBO, col('--bianco'), posa(s * 19.2, 0.2, z, 0.24, 2.6, 0.24), 0.07);
    c.aggiungi(CUBO, col('--bianco'), posa(s * 19.2, 2.75, 0, 0.24, 0.24, CAMPO.porta * 2 + 0.24), 0.07);
    // PO-210: il telaio dietro, così la rete sta appesa a qualcosa e non sembra sporgere dal palo
    for (const z of [-CAMPO.porta, CAMPO.porta]) c.aggiungi(CUBO, chiaro, posa(s * 20.3, 0.2, z, 0.1, 2.6, 0.1), 0.03).aggiungi(CUBO, chiaro, posa(s * 19.75, 2.72, z, 1.1, 0.1, 0.1), 0.03).aggiungi(CUBO, chiaro, posa(s * 19.75, 0.2, z, 1.1, 0.1, 0.1), 0.03);
    for (const y of [0.2, 2.72]) c.aggiungi(CUBO, chiaro, posa(s * 20.3, y, 0, 0.1, 0.1, CAMPO.porta * 2), 0.03);
  }
  // ingressi sul piazzale: tornelli e pensilina
  for (let i = -3; i <= 3; i++) c.aggiungi(CUBO, col('--giallo'), posa(i * 2.6, 0, STADIO.B + 4.6, 0.7, 1.7, 2), 0.14);
  c.aggiungi(CUBO, col('--nero'), posa(0, 4.6, STADIO.B + 4.2, 20, 0.8, 4), 0.2);
  for (const x of [-9.4, 9.4]) c.aggiungi(CUBO, grigio, posa(x, 0, STADIO.B + 5.6, 0.7, 4.7, 0.7), 0.12);
  // torri faro
  const lampade = new MeshBasicMaterial({ color: col('--mappa-faro') });
  const coni = new MeshBasicMaterial({ color: col('--mappa-faro'), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (sz < 0 ? 31 : 41), z = sz < 0 ? -34 : 25, g = Math.atan2(-x, -z);
    c.aggiungi(TUBO, grigio, posa(x, 0, z, 1.3, 31, 1.3), 0.16).aggiungi(CUBO, col('--nero'), posa(x, 30, z, 8, 5, 1.2, g), 0.2);
    const l = new Mesh(new PlaneGeometry(7.2, 4.2), lampade); l.position.set(x - sx * 0.62, 32.5, z - sz * 0.5); l.rotation.y = g; gruppo.add(l);
    const cono = new Mesh(new ConeGeometry(17, 52, 24, 1, true).translate(0, -26, 0), coni);
    cono.position.set(x, 32.5, z); cono.lookAt(0, 0, 0); cono.rotateX(-Math.PI / 2); gruppo.add(cono);
  }
  // maxischermi sopra i due angoli lontani, coi colori delle due squadre
  for (const s of [-1, 1]) {
    const g = s < 0 ? 0.62 : -0.62, x = s * 27.5, z = -24.5, k = s < 0 ? club.sx : club.dx;
    c.aggiungi(CUBO, col('--nero'), posa(x, STADIO.alto + 2.6, z, 11, 6.4, 0.8, g), 0.16); for (const d of [-3.6, 3.6]) c.aggiungi(CUBO, grigio, posa(x + d * Math.cos(g), STADIO.alto - 1, z - d * Math.sin(g), 0.5, 4, 0.5), 0.08);
    const v = new Mesh(new PlaneGeometry(10.2, 5.6), new MeshBasicMaterial({ map: schermo(k) })); v.position.set(x + Math.sin(g) * 0.46, STADIO.alto + 5.8, z + Math.cos(g) * 0.46); v.rotation.y = g; gruppo.add(v);
  }
  gruppo.add(c.fine());
  return { gruppo, coni, lampade, notte: (si) => { vetrate.color = si ? col('finestra').multiplyScalar(0.85) : col('vetro-spento'); arcate.color = si ? col('lampione').multiplyScalar(0.28) : col('inchiostro'); }, muovi: (t) => { bordo.tempo.value = t; } };
}

// Prova 3D (PO-171, D-287): materiali da fumetto (D-066). Luce a gradini, retino nelle ombre, contorno d'inchiostro.
// Il contorno è una copia nera di ogni solido, un po' più grande e girata verso l'interno: costa solo triangoli, niente
// passaggi in più sullo schermo (telefoni economici, D-006).
import {
  BackSide, BufferAttribute, BufferGeometry, Color, DataTexture, Group, Matrix3, Matrix4, Mesh, MeshBasicMaterial, MeshToonMaterial, NearestFilter,
  RedFormat, type Material,
} from 'three';
import { token } from '../mappa/sfondo.ts';

export const col = (nome: string) => new Color(token(nome.startsWith('--') ? nome : `--tre-${nome}`));

/** Valori condivisi da tutti i materiali: tempo, quanto è forte il sole (il retino si vede dove il sole non arriva). */
export const comuni = { uTempo: { value: 0 }, uSole: { value: 1 }, uPunto: { value: 5 }, uOrlo: { value: new Color(0, 0, 0) }, /** quanto è bagnato o bianco quello che guarda in su (meteo.ts) */ uBagnato: { value: 0 }, uBianco: { value: 0 } };

let gradini: DataTexture | null = null;
function scala() {
  if (gradini) return gradini;
  gradini = new DataTexture(new Uint8Array([95, 170, 255]), 3, 1, RedFormat);
  gradini.minFilter = gradini.magFilter = NearestFilter; gradini.needsUpdate = true;
  return gradini;
}

const RETINO = `#include <opaque_fragment>
  { float luce = dot(reflectedLight.directDiffuse, vec3(.333)) / max(.02, dot(diffuseColor.rgb, vec3(.333)));
    float buio = 1. - smoothstep(.02, .34 * uSole + .03, luce);
    vec2 q = mat2(.7071, -.7071, .7071, .7071) * gl_FragCoord.xy / uPunto;
    float r = .40 * buio, d = length(fract(q) - .5);
    gl_FragColor.rgb *= 1. - .30 * step(.02, r) * (1. - smoothstep(r - .1, r + .1, d));
    float orlo = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.); gl_FragColor.rgb += uOrlo * orlo * (.4 + diffuseColor.rgb);
    float su = smoothstep(.55, .9, dot(normalize(normal), viewMatrix[1].xyz)); gl_FragColor.rgb *= 1. - .34 * uBagnato * su; gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.78, .84, .95) * (.42 + .78 * clamp(luce, 0., 1.)), uBianco * su); }`;

/** Materiale a gradini col retino nelle ombre. */
export function fumetto(opz: ConstructorParameters<typeof MeshToonMaterial>[0] = {}, vertice?: (s: { vertexShader: string; uniforms: Record<string, unknown> }) => void) {
  const m = new MeshToonMaterial({ gradientMap: scala(), ...opz });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, comuni);
    s.fragmentShader = `uniform float uSole, uPunto, uBagnato, uBianco; uniform vec3 uOrlo;\n${s.fragmentShader}`.replace('#include <opaque_fragment>', RETINO);
    vertice?.(s);
  };
  m.customProgramCacheKey = () => `fumetto${vertice ? vertice.toString().length : ''}`;
  return m;
}

const inchiostro = () => new MeshBasicMaterial({ color: col('inchiostro'), side: BackSide });

/** Vertici e normali di una forma, sciolti una volta sola: le stesse dieci forme si ripetono migliaia di volte. */
const sciolte = new WeakMap<BufferGeometry, { pos: Float32Array; nor: Float32Array }>();
function sciogli(g: BufferGeometry) {
  let x = sciolte.get(g);
  if (!x) { const q = g.index ? g.toNonIndexed() : g; x = { pos: new Float32Array(q.getAttribute('position').array), nor: new Float32Array(q.getAttribute('normal').array) }; sciolte.set(g, x); if (q !== g) q.dispose(); }
  return x;
}
const NORMALI = new Matrix3();
/** Numeri in fila, in una memoria che raddoppia: con migliaia di solidi costa molto meno di una lista. */
class Fila {
  dati = new Float32Array(3072); n = 0;
  posto(quanti: number): number { const da = this.n; this.n += quanti; if (this.n > this.dati.length) { const piu = new Float32Array(Math.max(this.n, this.dati.length * 2)); piu.set(this.dati.subarray(0, da)); this.dati = piu; } return da; }
  fine() { return new BufferAttribute(this.dati.slice(0, this.n), 3); }
}

/** Accumula solidi colorati in una sola maglia (una chiamata di disegno) più quella del contorno. */
export class Costruttore {
  readonly #p = new Fila(); readonly #n = new Fila(); readonly #c = new Fila(); readonly #i = new Fila();

  aggiungi(g: BufferGeometry, colore: Color, m: Matrix4, tratto = 0.22, /** contorno lungo le normali: per le forme curve e lunghe (ciocche, busto) */ liscio = false): this {
    const { pos, nor } = sciogli(g), e = m.elements, k = NORMALI.getNormalMatrix(m).elements, quanti = pos.length, da = this.#p.posto(quanti), daC = this.#c.posto(quanti); this.#n.posto(quanti); const P = this.#p.dati, N = this.#n.dati, C = this.#c.dati;
    let ax = Infinity, ay = Infinity, az = Infinity, bx = -Infinity, by = -Infinity, bz = -Infinity;
    for (let i = 0; i < quanti; i += 3) {
      const a = pos[i]!, b = pos[i + 1]!, c = pos[i + 2]!, x = e[0]! * a + e[4]! * b + e[8]! * c + e[12]!, y = e[1]! * a + e[5]! * b + e[9]! * c + e[13]!, z = e[2]! * a + e[6]! * b + e[10]! * c + e[14]!;
      P[da + i] = x; P[da + i + 1] = y; P[da + i + 2] = z; if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; if (z < az) az = z; if (z > bz) bz = z;
      const u = nor[i]!, v = nor[i + 1]!, w = nor[i + 2]!, nx = k[0]! * u + k[3]! * v + k[6]! * w, ny = k[1]! * u + k[4]! * v + k[7]! * w, nz = k[2]! * u + k[5]! * v + k[8]! * w, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      N[da + i] = nx / l; N[da + i + 1] = ny / l; N[da + i + 2] = nz / l;
    }
    const lx = bx - ax, ly = by - ay, lz = bz - az, cx = (ax + bx) / 2, cy = (ay + by) / 2, cz = (az + bz) / 2, piu = (l: number) => (l + 2 * tratto) / Math.max(0.01, l), sx = piu(lx), sy = piu(ly), sz = piu(lz);
    const terra = ly > 2.4 ? Math.max(5, ly) : 0; // ombra di contatto: le cose alte si scuriscono verso terra
    const daI = tratto > 0 ? this.#i.posto(quanti) : 0, I = this.#i.dati;
    for (let i = 0; i < quanti; i += 3) {
      const x = P[da + i]!, y = P[da + i + 1]!, z = P[da + i + 2]!, o = terra ? 0.66 + 0.34 * Math.min(1, (y - ay) / Math.min(terra, ly)) : 1;
      C[daC + i] = colore.r * o; C[daC + i + 1] = colore.g * o; C[daC + i + 2] = colore.b * o; if (tratto > 0 && liscio) { I[daI + i] = x + N[da + i]! * tratto; I[daI + i + 1] = y + N[da + i + 1]! * tratto; I[daI + i + 2] = z + N[da + i + 2]! * tratto; } else if (tratto > 0) { I[daI + i] = cx + (x - cx) * sx; I[daI + i + 1] = cy + (y - cy) * sy; I[daI + i + 2] = cz + (z - cz) * sz; }
    }
    return this;
  }

  fine(ombra = true): Group {
    const gruppo = new Group(), g = new BufferGeometry();
    g.setAttribute('position', this.#p.fine()); g.setAttribute('normal', this.#n.fine()); g.setAttribute('color', this.#c.fine());
    const corpo = new Mesh(g, fumetto({ vertexColors: true })); corpo.castShadow = ombra; corpo.receiveShadow = true;
    const h = new BufferGeometry(); h.setAttribute('position', this.#i.fine());
    gruppo.add(corpo, new Mesh(h, inchiostro()));
    return gruppo;
  }
}

/** Matrice «posto, misura, giro» in una riga. */
const T = new Matrix4(), R = new Matrix4(), S = new Matrix4();
export const posa = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, giro = 0) =>
  new Matrix4().multiplyMatrices(T.makeTranslation(x, y, z), R.makeRotationY(giro)).multiply(S.makeScale(sx, sy, sz));

/** Libera la memoria della scheda grafica di tutto quello che sta sotto un oggetto. */
export function libera(radice: { traverse: (f: (o: unknown) => void) => void }) {
  radice.traverse((o) => {
    const x = o as { geometry?: BufferGeometry; material?: Material | Material[] };
    x.geometry?.dispose();
    for (const m of Array.isArray(x.material) ? x.material : x.material ? [x.material] : []) { (m as { map?: { dispose(): void } }).map?.dispose(); m.dispose(); }
  });
}

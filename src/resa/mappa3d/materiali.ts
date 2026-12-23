// Prova 3D (PO-171, D-287): materiali da fumetto (D-066). Luce a gradini, retino nelle ombre, contorno d'inchiostro.
// Il contorno è una copia nera di ogni solido, un po' più grande e girata verso l'interno: costa solo triangoli, niente
// passaggi in più sullo schermo (telefoni economici, D-006).
import {
  BackSide, BufferAttribute, BufferGeometry, Color, DataTexture, Group, Matrix4, Mesh, MeshBasicMaterial, MeshToonMaterial, NearestFilter,
  RedFormat, Vector3, type Material,
} from 'three';
import { token } from '../mappa/sfondo.ts';

export const col = (nome: string) => new Color(token(nome.startsWith('--') ? nome : `--tre-${nome}`));

/** Valori condivisi da tutti i materiali: tempo, quanto è forte il sole (il retino si vede dove il sole non arriva). */
export const comuni = { uTempo: { value: 0 }, uSole: { value: 1 }, uPunto: { value: 5 }, uOrlo: { value: new Color(0, 0, 0) } };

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
    float orlo = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.); gl_FragColor.rgb += uOrlo * orlo * (.4 + diffuseColor.rgb); }`;

/** Materiale a gradini col retino nelle ombre. */
export function fumetto(opz: ConstructorParameters<typeof MeshToonMaterial>[0] = {}, vertice?: (s: { vertexShader: string; uniforms: Record<string, unknown> }) => void) {
  const m = new MeshToonMaterial({ gradientMap: scala(), ...opz });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, comuni);
    s.fragmentShader = `uniform float uSole, uPunto; uniform vec3 uOrlo;\n${s.fragmentShader}`.replace('#include <opaque_fragment>', RETINO);
    vertice?.(s);
  };
  m.customProgramCacheKey = () => `fumetto${vertice ? vertice.toString().length : ''}`;
  return m;
}

const inchiostro = () => new MeshBasicMaterial({ color: col('inchiostro'), side: BackSide });

/** Accumula solidi colorati in una sola maglia (una chiamata di disegno) più quella del contorno. */
export class Costruttore {
  #p: number[] = []; #n: number[] = []; #c: number[] = []; #i: number[] = [];

  aggiungi(g: BufferGeometry, colore: Color, m: Matrix4, tratto = 0.22): this {
    const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m);
    const pos = q.getAttribute('position') as BufferAttribute, nor = q.getAttribute('normal') as BufferAttribute;
    q.computeBoundingBox();
    const b = q.boundingBox!, centro = b.getCenter(new Vector3()), lati = b.getSize(new Vector3());
    const s = [0, 1, 2].map((k) => (lati.getComponent(k) + 2 * tratto) / Math.max(0.01, lati.getComponent(k)));
    const terra = lati.y > 2.4 ? Math.max(5, lati.y) : 0; // ombra di contatto: le cose alte si scuriscono verso terra
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k), y = pos.getY(k), z = pos.getZ(k);
      this.#p.push(x, y, z); this.#n.push(nor.getX(k), nor.getY(k), nor.getZ(k)); const o = terra ? 0.66 + 0.34 * Math.min(1, (y - b.min.y) / Math.min(terra, lati.y)) : 1; this.#c.push(colore.r * o, colore.g * o, colore.b * o);
      if (tratto > 0) this.#i.push(centro.x + (x - centro.x) * s[0]!, centro.y + (y - centro.y) * s[1]!, centro.z + (z - centro.z) * s[2]!);
    }
    q.dispose();
    return this;
  }

  fine(ombra = true): Group {
    const gruppo = new Group(), g = new BufferGeometry(), f = (xs: number[]) => new BufferAttribute(new Float32Array(xs), 3);
    g.setAttribute('position', f(this.#p)); g.setAttribute('normal', f(this.#n)); g.setAttribute('color', f(this.#c));
    const corpo = new Mesh(g, fumetto({ vertexColors: true })); corpo.castShadow = ombra; corpo.receiveShadow = true;
    const h = new BufferGeometry(); h.setAttribute('position', f(this.#i));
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

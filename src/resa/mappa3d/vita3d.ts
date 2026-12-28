// La città viva (PO-175): lampi delle foto sugli spalti pieni, coriandoli quando si fa festa, uno stormo che gira sui tetti.
// Tutto nello shader: due gruppi di punti e una maglia, tre chiamate di disegno in più al massimo.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedBufferAttribute, InstancedMesh, MeshBasicMaterial, Points, ShaderMaterial } from 'three';
import { creaCaso } from '../../logica/caso.ts';
import { col, comuni, posa } from './materiali.ts';
import { STADIO } from './luoghi.ts';
import { posto, type ClubDueColori } from './stadio3d.ts';

const LAMPI = 90, CORIANDOLI = 420, UCCELLI = 16;

export class Vita {
  readonly misura = { value: 800 };
  readonly #lampi: Points; readonly #coriandoli: Points; readonly #stormo: InstancedMesh; readonly #forza = { value: 1 };

  constructor(club: { sx: ClubDueColori; dx: ClubDueColori }) {
    const caso = creaCaso(175), r = () => caso.numero();
    const punti = (n: number, fai: (i: number) => { dove: [number, number, number]; tinta: Color }) => {
      const p: number[] = [], s: number[] = [], t: number[] = [], g = new BufferGeometry(), a = (v: number[]) => new BufferAttribute(new Float32Array(v), 3);
      for (let i = 0; i < n; i++) { const { dove, tinta } = fai(i); p.push(...dove); s.push(r(), r(), r()); t.push(tinta.r, tinta.g, tinta.b); }
      g.setAttribute('position', a(p)); g.setAttribute('seme', a(s)); g.setAttribute('tinta', a(t)); return g;
    };
    const bianco = new Color(1, 1, 1);
    this.#lampi = new Points(punti(LAMPI, () => { const [x, y, z] = posto(Math.floor(r() * STADIO.file), r() * Math.PI * 2); return { dove: [x, y + 1.9, z], tinta: bianco }; }), new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTempo: comuni.uTempo, uMisura: this.misura, uForza: this.#forza },
      // ognuno lampeggia per un ventesimo del suo giro, mai tutti insieme e mai la scena intera: niente luce a scatti
      vertexShader: `attribute vec3 seme; uniform float uTempo, uMisura, uForza; varying float vA;
        void main() { float e = fract(uTempo * (.10 + .08 * seme.y) + seme.x); vA = smoothstep(0., .012, e) * (1. - smoothstep(.012, .05, e)) * uForza;
          vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = vA <= 0. ? 0. : uMisura * 2.6 / -q.z; }`,
      fragmentShader: `varying float vA; void main() { vec2 q = abs(gl_PointCoord - .5) * 2.; float stella = max(0., 1. - length(q)) * .7 + max(0., 1. - q.x * 9. - q.y) + max(0., 1. - q.y * 9. - q.x); gl_FragColor = vec4(1., 1., .94, min(1., stella) * vA); }`,
    }));
    const tinte = [club.sx.primario, club.dx.primario, col('--giallo'), bianco];
    this.#coriandoli = new Points(punti(CORIANDOLI, (i) => { const a = r() * Math.PI * 2, k = Math.sqrt(r()); return { dove: [Math.cos(a) * 36 * k, 0, Math.sin(a) * 26 * k], tinta: tinte[i % 4]! }; }), new ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uTempo: comuni.uTempo, uMisura: this.misura },
      vertexShader: `attribute vec3 seme, tinta; uniform float uTempo, uMisura; varying vec3 vT; varying float vA, vG;
        void main() { float e = fract(seme.x + uTempo * (.05 + .03 * seme.y)); vec3 p = position; p.y = 34. * (1. - e) + 3.; p.x += sin(uTempo * 1.3 + seme.z * 30.) * 1.6; p.z += cos(uTempo * 1.1 + seme.y * 30.) * 1.6;
          vA = smoothstep(0., .06, e) * (1. - smoothstep(.9, 1., e)); vG = uTempo * (2. + 4. * seme.y) + seme.z * 6.3; vT = tinta * (.75 + .35 * abs(sin(vG * 1.7)));
          vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = uMisura * .95 / -q.z; }`,
      fragmentShader: `varying vec3 vT; varying float vA, vG; void main() { vec2 q = gl_PointCoord - .5; q = mat2(cos(vG), -sin(vG), sin(vG), cos(vG)) * q; if (abs(q.x) > .34 || abs(q.y) > .06 + .16 * abs(cos(vG))) discard; gl_FragColor = vec4(vT, vA);
          #include <colorspace_fragment>
        }`,
    }));
    const ala = new BufferGeometry(); // due ali e un corpo: l'apertura la muove lo shader
    ala.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0.35, 0, 0, -0.35, -1.5, 0, -0.25, 0, 0, 0.35, 1.5, 0, -0.25, 0, 0, -0.35, 0, 0, 0.9, 0.16, 0, 0, -0.16, 0, 0, 0, 0, -0.8, -0.16, 0, 0, 0.16, 0, 0]), 3));
    ala.setAttribute('volo', new InstancedBufferAttribute(new Float32Array(Array.from({ length: UCCELLI }, () => [r(), r(), r()]).flat()), 3));
    const penna = new MeshBasicMaterial({ color: col('inchiostro'), side: DoubleSide });
    penna.onBeforeCompile = (s) => {
      s.uniforms.uTempo = comuni.uTempo;
      s.vertexShader = `attribute vec3 volo; uniform float uTempo;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
  float g = uTempo * .16 + volo.x * .75, R = 52. + 16. * volo.y; transformed.y += abs(position.x) * .75 * sin(uTempo * 9. + volo.z * 6.3);
  float ro = -g; transformed.xz = mat2(cos(ro), sin(ro), -sin(ro), cos(ro)) * transformed.xz; transformed += vec3(cos(g) * R, 40. + 7. * volo.z + 2. * sin(uTempo * .7 + volo.y * 9.), sin(g) * R);`);
    };
    this.#stormo = new InstancedMesh(ala, penna, UCCELLI); for (let i = 0; i < UCCELLI; i++) this.#stormo.setMatrixAt(i, posa(0, 0, 0));
    for (const x of this.lista) { x.frustumCulled = false; x.visible = false; } this.#lampi.renderOrder = this.#coriandoli.renderOrder = 3;
  }
  get lista() { return [this.#lampi, this.#coriandoli, this.#stormo]; }
  /** pieni: gente sugli spalti; festa: piovono coriandoli; notte: niente uccelli, lampi più forti */
  scena(q: { pieni: boolean; festa: boolean; notte: boolean }) {
    this.#lampi.visible = q.pieni; this.#forza.value = q.notte ? 1 : 0.55; this.#coriandoli.visible = q.festa; this.#giorno = !q.notte; this.stormo(this.#fuori);
  }
  /** PO-210: dalla sala operativa gli uccelli sono troppo vicini, sagome nere fuori dalla finestra */
  stormo(fuori: boolean) { this.#fuori = fuori; this.#stormo.visible = fuori && this.#giorno; }
  #giorno = false; #fuori = true;
}

// 3D (PO-209): le bandiere. Ognuna ha chi la porta: l'asta sta nella mano destra, davanti alla spalla, mai sopra la testa. Una maglia
// sola per gruppo, attaccata alle persone: segue passo e salto, ondeggia col braccio e il telo sta aperto verso chi guarda.
import { BufferAttribute, CylinderGeometry, DoubleSide, InstancedBufferAttribute, InstancedMesh, PlaneGeometry, type BufferGeometry, type Matrix4 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { col, fumetto } from './materiali.ts';
import { ASTA, manoDi } from './portabandiera.ts';
import type { ClubDueColori } from './stadio3d.ts';

/** Asta e telo attorno alla mano (0, 0, 0), in altezze di persona: x lungo il telo, y in su. */
function sagoma(): BufferGeometry {
  const asta = new CylinderGeometry(ASTA.raggio, ASTA.raggio, ASTA.sotto + ASTA.sopra, 5).toNonIndexed().translate(0, (ASTA.sopra - ASTA.sotto) / 2, 0), telo = new PlaneGeometry(ASTA.telo[0], ASTA.telo[1], 9, 2).toNonIndexed().translate(ASTA.telo[0] / 2, ASTA.sopra - ASTA.telo[1] / 2 - 0.03, 0);
  asta.setAttribute('uv', new BufferAttribute(new Float32Array(asta.getAttribute('position').count * 2).fill(-1), 2)); // fuori dal telo
  return mergeGeometries([asta, telo])!;
}

const MOTO = `vec3 vento = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]) + vec3(.42, 0., -.15)); float alto = length(instanceMatrix[0].xyz);
  vec3 lungo = vec3(dot(instanceMatrix[0].xyz, vento), 0., dot(instanceMatrix[2].xyz, vento)) / alto, largo = vec3(-lungo.z, 0., lungo.x); bool telo = uv.x > -.5;
  float gonfia = telo ? cos(uv.x * 7. - uTempo * 6.5 + polso.x) * .45 * uv.x : 0.;`;
const POSA = `float foga = clamp(polso.y * 3.2, 0., 1.), piega = sin(uTempo * (1.7 + foga) + polso.x * 1.3) * (.05 + .3 * foga); vec3 q = position * polso.z;
  if (telo) { q.z += sin(uv.x * 7. - uTempo * 6.5 + polso.x) * .085 * uv.x * polso.z; q.y -= uv.x * uv.x * .07 * polso.z; }
  q.xy = mat2(cos(piega), -sin(piega), sin(piega), cos(piega)) * q.xy;
  transformed = lungo * q.x + vec3(0., q.y, 0.) + largo * q.z + uMano; transformed.y += abs(sin(uTempo * 5. + polso.x)) * polso.y; transformed.x += sin(uTempo * 2.5 + polso.x) * polso.y * .25 * uMano.y;
  vTela = uv; vPrimo = primo; vSecondo = secondo; vTipo = mod(float(gl_InstanceID), 3.);`;
/** Tre disegni coi due colori del club (fasce, croce, quarti) e il bordo d'inchiostro come tutto il resto. */
const TELA = `if (vTela.x < -.5) diffuseColor.rgb = uLegno; else {
    vec2 u = vTela; float due = vTipo < .5 ? step(.334, u.y) * step(u.y, .667) : vTipo < 1.5 ? max(step(abs(u.y - .5), .13), step(abs(u.x - .36), .085)) : abs(step(.5, u.x) - step(.5, u.y));
    vec2 bordo = min(u, 1. - u) * vec2(1.6, 1.); diffuseColor.rgb = mix(uInchiostro, mix(vPrimo, vSecondo, due), smoothstep(.03, .055, min(bordo.x, bordo.y))); }`;

export class Bandiere {
  readonly maglia: InstancedMesh; readonly #polso: InstancedBufferAttribute; readonly #primo: InstancedBufferAttribute; readonly #secondo: InstancedBufferAttribute; readonly massimo: number;
  constructor(massimo: number) {
    this.massimo = massimo; const g = sagoma(), attributo = (n: string) => { const a = new InstancedBufferAttribute(new Float32Array(massimo * 3), 3); g.setAttribute(n, a); return a; };
    this.#polso = attributo('polso'); this.#primo = attributo('primo'); this.#secondo = attributo('secondo');
    const m = fumetto({ side: DoubleSide }, (s) => {
      const q = s as typeof s & { fragmentShader: string }, vari = 'varying vec2 vTela; varying vec3 vPrimo, vSecondo; varying float vTipo;'; Object.assign(q.uniforms, { uMano: { value: manoDi() }, uLegno: { value: col('legno') }, uInchiostro: { value: col('inchiostro') } });
      q.vertexShader = `attribute vec3 polso, primo, secondo; uniform float uTempo; uniform vec3 uMano; ${vari}\n${q.vertexShader}`.replace('#include <beginnormal_vertex>', `${MOTO}\n  vec3 objectNormal = normalize(largo + lungo * gonfia + vec3(0., .5, 0.));`).replace('#include <begin_vertex>', `#include <begin_vertex>\n  ${POSA}`);
      q.fragmentShader = `uniform vec3 uLegno, uInchiostro; ${vari}\n${q.fragmentShader}`.replace('#include <color_fragment>', TELA);
    });
    this.maglia = new InstancedMesh(g, m, massimo); this.maglia.frustumCulled = false; this.maglia.count = 0;
  }
  /** La bandiera i è di chi ha questa matrice; fase e salto sono i suoi, così la mano e l'asta si muovono insieme. */
  porta(i: number, chi: Matrix4) { this.maglia.setMatrixAt(i, chi); }
  veste(i: number, club: ClubDueColori, fase: number, salto: number, grande = 1) { this.#polso.setXYZ(i, fase, salto, grande); club.primario.toArray(this.#primo.array, i * 3); club.secondario.toArray(this.#secondo.array, i * 3); }
  fatto(n: number, vestite = true) { this.maglia.count = Math.min(n, this.massimo); this.maglia.instanceMatrix.needsUpdate = true; if (vestite) this.#polso.needsUpdate = this.#primo.needsUpdate = this.#secondo.needsUpdate = true; }
}

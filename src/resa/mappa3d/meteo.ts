// Il tempo che fa (PO-178, pacchetto B). Piove, grandina o sale la nebbia quando lo dice una chiamata, finché la si vede; in tre
// serate, dove nessun testo dice il contrario, il tempo è atmosfera. Solo resa: niente cambia nelle regole né nei conti.
import { Color, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three';
import { creaCaso } from '../../logica/caso.ts';
import type { InCorso } from '../../logica/missione.ts';
import { col, comuni } from './materiali.ts';

export type Tempo = 'sereno' | 'pioggia' | 'grandine' | 'neve' | 'nebbia';
/** Le chiamate il cui testo approvato parla del tempo che fa. */
export const CHIAMATE_METEO: Record<string, Tempo> = {
  'e02.imp_acquazzone': 'pioggia', 'e03.imp_nebbia': 'nebbia', 'e07.imp_scroscio': 'pioggia', 'e08.imp_grandine': 'grandine', 'e11.imp_acquazzone': 'pioggia', 'e14.imp_ombrelli': 'pioggia', 'e16.imp_nebbia': 'nebbia',
  'e19.imp_gocciolio': 'pioggia', 'e25.imp_tettoia': 'pioggia', 'e27.imp_grondaia': 'pioggia', 'e28.imp_nebbia_porto': 'nebbia', 'e35.imp_nebbia': 'nebbia',
};
/** Serate col loro tempo: da quale ondata. */
export const SERATE_METEO: Record<string, { tempo: Tempo; da: number }> = { e09: { tempo: 'pioggia', da: 2 }, e23: { tempo: 'pioggia', da: 3 }, e31: { tempo: 'neve', da: 1 } };

/** Che tempo fa: lo dice la chiamata aperta, o quella a cui si è appena risposto; altrimenti la serata. */
export function meteoDi(ep: string, ondata: number, storia: Pick<InCorso, 'ondata' | 'scelte'> | null, aperta?: string): Tempo {
  const ultima = storia?.scelte.at(-1), id = aperta ?? (ultima && ultima.ondata === ondata ? ultima.chiamata : ''), sera = SERATE_METEO[ep];
  return CHIAMATE_METEO[`${ep}.${id.replace(/_v$/, '')}`] ?? (sera && ondata >= sera.da ? sera.tempo : 'sereno');
}

/** lungo e largo di ogni goccia, quanto cade in fretta, quanto la porta il vento, quanto si vede */
const FORME: Record<'pioggia' | 'grandine' | 'neve', { lungo: number; largo: number; cade: number; vento: number; velo: number; tondo: number }> = {
  pioggia: { lungo: 3, largo: 0.09, cade: 46, vento: 7, velo: 0.8, tondo: 0 }, grandine: { lungo: 0.55, largo: 0.34, cade: 58, vento: 5, velo: 0.95, tondo: 1 }, neve: { lungo: 0.42, largo: 0.42, cade: 4.2, vento: 1.6, velo: 0.95, tondo: 1 },
};
/** Cielo e terra: quanto si spegne il sole, quanto si avvicina la foschia, quanto è bagnato o bianco. */
export const ARIA: Record<Tempo, { sole: number; foschia: number; bagnato: number; bianco: number }> = {
  sereno: { sole: 1, foschia: 0, bagnato: 0, bianco: 0 }, pioggia: { sole: 0.62, foschia: 0.35, bagnato: 1, bianco: 0 }, grandine: { sole: 0.6, foschia: 0.35, bagnato: 0.6, bianco: 0.45 },
  neve: { sole: 0.85, foschia: 0.3, bagnato: 0, bianco: 0.8 }, nebbia: { sole: 0.8, foschia: 1, bagnato: 0.3, bianco: 0 },
};
const GOCCE = 1500;

/** Gocce, chicchi e fiocchi: una sola chiamata di disegno, tutto nello shader, attorno a quello che si guarda. */
export class Precipita {
  readonly maglia: Mesh; readonly #u;
  constructor() {
    const caso = creaCaso(178), g = new InstancedBufferGeometry(), piano = new PlaneGeometry(1, 1), semi = new Float32Array(GOCCE * 3); for (let i = 0; i < semi.length; i++) semi[i] = caso.numero();
    g.index = piano.index; g.setAttribute('position', piano.getAttribute('position')); g.setAttribute('seme', new InstancedBufferAttribute(semi, 3)); g.instanceCount = GOCCE;
    this.#u = { uTempo: comuni.uTempo, uCentro: { value: new Vector3() }, uTaglia: { value: new Vector2(1, 1) }, uCade: { value: 1 }, uVento: { value: 0 }, uVelo: { value: 1 }, uTondo: { value: 0 }, uTinta: { value: new Color() } };
    this.maglia = new Mesh(g, new ShaderMaterial({
      transparent: true, depthWrite: false, blending: NormalBlending, uniforms: this.#u,
      vertexShader: `attribute vec3 seme; uniform vec3 uCentro; uniform vec2 uTaglia; uniform float uTempo, uCade, uVento, uTondo; varying vec2 vQ; varying float vA;
        void main() { vec3 box = vec3(120., 50., 120.), giu = vec3(uVento, -uCade * (.85 + .3 * seme.x), 0.), p = seme * box + giu * uTempo; p.x += uTondo * sin(uTempo * .9 + seme.z * 40.) * 1.2;
          vec3 c = vec3(uCentro.x, 24., uCentro.z); p = mod(p - c, box) - box * .5 + c;
          vec3 su = normalize(-giu), lato = normalize(cross(su, cameraPosition - p)); if (uTondo > .5) su = normalize(cross(cameraPosition - p, lato));
          float d = distance(cameraPosition, p); vA = smoothstep(5., 14., d); vQ = position.xy * 2.;
          gl_Position = projectionMatrix * viewMatrix * vec4(p + lato * position.x * max(uTaglia.x, d * .0016) + su * position.y * uTaglia.y, 1.); }`,
      fragmentShader: `uniform vec3 uTinta; uniform float uVelo, uTondo; varying vec2 vQ; varying float vA;
        void main() { float a = uTondo > .5 ? 1. - smoothstep(.75, 1., length(vQ)) : 1. - abs(vQ.y); gl_FragColor = vec4(uTinta, a * uVelo * vA);
          #include <colorspace_fragment>
        }`,
    }));
    this.maglia.frustumCulled = false; this.maglia.renderOrder = 6; this.maglia.visible = false;
  }
  tempo(t: Tempo, notte: boolean, /** telefoni che faticano: meno gocce */ quota = 1) {
    (this.maglia.geometry as InstancedBufferGeometry).instanceCount = Math.round(GOCCE * quota);
    const f = t === 'pioggia' || t === 'grandine' || t === 'neve' ? FORME[t] : null; this.maglia.visible = !!f; if (!f) return;
    const u = this.#u; u.uTaglia.value.set(f.largo, f.lungo); u.uCade.value = f.cade; u.uVento.value = f.vento; u.uVelo.value = f.velo; u.uTondo.value = f.tondo; u.uTinta.value = col('--bianco').multiplyScalar(notte ? 0.8 : 1);
  }
  centro(x: number, z: number) { this.#u.uCentro.value.set(x, 0, z); }
}

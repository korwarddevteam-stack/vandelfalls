// Scena 3D (PO-171): fumo a fumetto (la «cortina di fumo» del titolo): ciminiere di Kiln, fumogeni in curva, cortina del film.
// Un solo gruppo di punti: ogni sbuffo nasce, sale, si allarga e svanisce nello shader.
import { BufferAttribute, BufferGeometry, Color, NormalBlending, Points, ShaderMaterial, Vector3 } from 'three';
import { creaCaso } from '../../logica/caso.ts';
import { col, comuni } from './materiali.ts';

export interface Sorgente { dove: [number, number, number]; largo: number; sale: number; lato: number; n: number; colore: Color; vento?: number }

export class Fumo {
  readonly punti: Points; readonly quanto = { value: 1 }; readonly misura = { value: 800 };
  constructor(xs: Sorgente[], seme = 5, /** nuvole grandi: bordo sfumato, senza il tratto nero */ morbido = false, /** palloncini: tondi e col bordo netto */ tondo = false) {
    const caso = creaCaso(seme), r = () => caso.numero(), pos: number[] = [], seme3: number[] = [], par: number[] = [], tinte: number[] = [];
    for (const s of xs) for (let i = 0; i < s.n; i++) {
      pos.push(s.dove[0] + (r() - 0.5) * 2 * s.largo, s.dove[1], s.dove[2] + (r() - 0.5) * 2 * s.largo);
      seme3.push((i + r()) / s.n, r(), r()); par.push(s.sale, s.lato, s.vento ?? 0.3); tinte.push(s.colore.r, s.colore.g, s.colore.b);
    }
    const g = new BufferGeometry(), a = (v: number[]) => new BufferAttribute(new Float32Array(v), 3);
    g.setAttribute('position', a(pos)); g.setAttribute('seme', a(seme3)); g.setAttribute('par', a(par)); g.setAttribute('tinta', a(tinte));
    const m = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: NormalBlending,
      uniforms: { uTempo: comuni.uTempo, uQuanto: this.quanto, uMisura: this.misura, uOrlo: { value: col('inchiostro') }, uMorbido: { value: morbido ? 1 : 0 }, /** più è basso, più si vede attraverso */ uVelo: { value: 1 }, uTondo: { value: morbido || tondo ? 1 : 0 }, uLuce: { value: new Vector3(1, 1, 1) } },
      vertexShader: `attribute vec3 seme, par, tinta; uniform float uTempo, uQuanto, uMisura; varying vec3 vT; varying float vA, vS;
        void main() { float e = fract(seme.x + uTempo * .11 * (.8 + seme.y * .4)); vec3 p = position;
          p.y += e * par.x; p.x += e * par.x * par.z + sin(uTempo * .8 + seme.y * 20.) * e * 2.; p.z += (seme.z - .5) * e * par.x * .5;
          vA = smoothstep(0., .08, e) * (1. - smoothstep(.62, 1., e)) * clamp((uQuanto * 1.15 - seme.y) / .15, 0., 1.); vS = seme.y * 40. + e * 2.; vT = tinta * (.86 + .22 * seme.z);
          vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = vA <= 0. ? 0. : uMisura * par.y * (.45 + e * .9) / -q.z; }`,
      fragmentShader: `uniform vec3 uOrlo, uLuce; uniform float uMorbido, uTondo, uVelo; varying vec3 vT; varying float vA, vS;
        void main() { vec2 q = gl_PointCoord - .5; float giro = atan(q.y, q.x) + vS, d = length(q) / mix(.87 + .13 * abs(sin(giro * 2.5)), 1., uTondo); if (d > .5) discard; // sbuffi a lobi, non palle
          float l = length(q - vec2(-.10, -.12)) + .03 * sin(giro * 5.) * (1. - uTondo), ombra = mix(step(.29, l) * .75 + step(.43, l) * .55 - step(l, .13) * .45, smoothstep(.1, .5, l) * .8, uMorbido);
          vec3 c = mix(vT, vT * .74, ombra) * uLuce; c = mix(c, uOrlo, smoothstep(.465, .485, d) * .42 * (1. - uMorbido)); gl_FragColor = vec4(c, vA * .9 * uVelo * mix(1., smoothstep(.5, .3, d), uMorbido));
          #include <colorspace_fragment>
        }`,
    });
    this.punti = new Points(g, m); this.punti.frustumCulled = false; this.punti.renderOrder = 4;
  }
  luce(c: Color) { ((this.punti.material as ShaderMaterial).uniforms.uLuce!.value as Vector3).set(c.r, c.g, c.b); }
}

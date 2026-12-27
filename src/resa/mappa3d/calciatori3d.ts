// 3D (PO-200): i calciatori e il pallone. Divisa da calcio (maglia, calzoncini, calzettoni, scarpini, numero sulla schiena), portieri
// coi guanti, terna in nero; gambe e braccia che si piegano davvero, mosse dallo shader. La partita la gioca calcio.ts.
import { BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, Group, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, SphereGeometry, SRGBColorSpace, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { spento } from '../../interruttori.ts';
import { token } from '../token.ts';
import { aVuoto, Calcio, CAMPO, type Uomo } from './calcio.ts';
import { col, fumetto } from './materiali.ts';
import { divise } from './divise.ts';
import { STATURA, TRATTO } from './statura.ts';
import type { ClubDueColori } from './stadio3d.ts';

const ALTO = STATURA.calciatore, TERRA = 0.3, N = 25;
/** Che pezzo è. Fino a 9 il busto e la testa; 10 e 20 le gambe sinistra e destra, 30 e 40 le braccia. */
const P = { maglia: 0, bordo: 1, vita: 2, pelle: 3, occhio: 4, capelli: 5, coda: 6, numero: 7 } as const;
const GAMBA = { calzoncino: 0, coscia: 1, calzettone: 2, scarpa: 3, risvolto: 4 } as const, BRACCIO = { manica: 0, pelle: 1, mano: 2, guanto: 3, bandiera: 4, polsino: 5 } as const;

function sagoma(): BufferGeometry {
  const pezzo = (g: BufferGeometry, x: number, y: number, z: number, k: number, tratto: number = TRATTO) => {
    const q = g.index ? g.toNonIndexed() : g, v = q.getAttribute('position'), n = new Float32Array(v.count * 3);
    for (let i = 0; i < v.count; i++) { const a = v.getX(i), b = v.getY(i), c = v.getZ(i), l = Math.hypot(a, b, c) || 1; n[i * 3] = (a / l) * tratto; n[i * 3 + 1] = (b / l) * tratto; n[i * 3 + 2] = (c / l) * tratto; }
    q.translate(x, y, z); q.deleteAttribute('uv'); q.setAttribute('pezzo', new BufferAttribute(new Float32Array(v.count).fill(k), 1)); q.setAttribute('guscio', new BufferAttribute(n, 3)); return q;
  };
  const tubo = (su: number, giu: number, alto: number, lati = 7) => new CylinderGeometry(su, giu, alto, lati, 1), lati = [-1, 1] as const;
  const busto = new LatheGeometry(([[0.135, -0.15], [0.14, -0.06], [0.178, 0.08], [0.165, 0.13], [0.06, 0.165]] as const).map(([r, y]) => new Vector2(r, y)), 10).scale(1.08, 1, 0.72);
  return mergeGeometries([
    ...lati.flatMap((l) => { const g = l < 0 ? 10 : 20, b = l < 0 ? 30 : 40; return [
      pezzo(tubo(0.082, 0.1, 0.16), l * 0.078, 0.405, 0, g + GAMBA.calzoncino), pezzo(tubo(0.06, 0.047, 0.17), l * 0.078, 0.315, 0, g + GAMBA.coscia, 0.014),
      pezzo(tubo(0.053, 0.056, 0.03), l * 0.078, 0.225, 0, g + GAMBA.risvolto, 0.014), pezzo(tubo(0.05, 0.036, 0.17), l * 0.078, 0.135, 0, g + GAMBA.calzettone, 0.016), pezzo(new BoxGeometry(0.082, 0.055, 0.17), l * 0.078, 0.032, 0.035, g + GAMBA.scarpa, 0.014),
      pezzo(tubo(0.062, 0.066, 0.14), l * 0.205, 0.63, 0, b + BRACCIO.manica), pezzo(tubo(0.067, 0.067, 0.022), l * 0.205, 0.556, 0, b + BRACCIO.polsino, 0.012), pezzo(tubo(0.036, 0.029, 0.2, 6), l * 0.205, 0.465, 0, b + BRACCIO.pelle, 0.013),
      pezzo(new SphereGeometry(0.036, 6, 4), l * 0.205, 0.352, 0, b + BRACCIO.mano, 0.013), pezzo(new BoxGeometry(0.1, 0.12, 0.07), l * 0.205, 0.335, 0, b + BRACCIO.guanto, 0.014),
      pezzo(new BoxGeometry(0.026, 0.038, 0.018), l * 0.047, 0.872, 0.122, P.occhio, 0),
    ]; }),
    pezzo(new BoxGeometry(0.012, 0.012, 0.3), 0.205, 0.34, 0.17, 40 + BRACCIO.bandiera, 0), pezzo(new BoxGeometry(0.012, 0.15, 0.16), 0.205, 0.4, 0.25, 40 + BRACCIO.bandiera, 0.01),
    pezzo(tubo(0.142, 0.15, 0.07, 10).scale(1.08, 1, 0.76), 0, 0.475, 0, P.vita), pezzo(busto, 0, 0.62, 0, P.maglia), pezzo(tubo(0.062, 0.075, 0.03, 8), 0, 0.768, 0.004, P.bordo, 0.01), pezzo(tubo(0.045, 0.05, 0.07, 6), 0, 0.775, 0, P.pelle, 0.01),
    pezzo(new SphereGeometry(0.126, 10, 7), 0, 0.862, 0.008, P.pelle), pezzo(new SphereGeometry(0.143, 10, 4, 0, Math.PI * 2, 0, 1.38).rotateX(-0.34), 0, 0.878, -0.012, P.capelli, 0.016), pezzo(new SphereGeometry(0.055, 6, 4), 0, 0.93, -0.145, P.coda, 0.014),
  ])!;
}

/** Il corpo si piega nello shader. gioco = falcata, quanto corre (0-1), gesto, a che punto è il gesto (0-1). */
const TESTA_SHADER = 'attribute float pezzo; attribute vec4 gioco; attribute vec4 tipo;\nvec3 piega(vec3 p, float y, float z, float a) { float c = cos(a), s = sin(a), u = p.y - y, w = p.z - z; return vec3(p.x, y + u * c + w * s, z + w * c - u * s); }\n';
const MOTO = `{ float corre = gioco.y, gesto = gioco.z, q = gioco.w, colpo = 0., su = 0., largo = .1 + .12 * corre, gomito = .25 + 1.15 * corre, accuccia = .1;
  if (gesto > .5 && gesto < 1.5) colpo = mix(-1.05 * smoothstep(0., .3, q), 1.35, smoothstep(.3, .52, q)) * (1. - smoothstep(.62, 1., q));
  bool para = gesto > 1.5 && gesto < 2.5, butta = gesto > 2.5 && gesto < 3.5, tiene = gesto > 3.5 && gesto < 4.5, pronto = gesto > 6.5 && gesto < 7.5, alza = gesto > 7.5;
  if (para) su = 2.9 * smoothstep(0., .2, q) * (1. - smoothstep(.75, 1., q)); if (butta) su = 2.9 + .5 * smoothstep(.1, .5, q) - 1.7 * smoothstep(.62, .85, q); if (tiene) su = .95;
  if (gesto > 5.5 && gesto < 6.5) colpo = 1.25 * smoothstep(0., .3, q) * (1. - smoothstep(.6, 1., q)); if (pronto) { accuccia = .55; largo = .75; gomito = .7; } if (gesto > 4.5 && gesto < 5.5) largo = .9;
  if (para || butta) gomito = .15; if (tiene) gomito = .8; if (abs(colpo) > .05) largo = .7;
  float parte = pezzo < 9.5 ? 0. : pezzo < 19.5 ? 1. : pezzo < 29.5 ? 2. : pezzo < 39.5 ? 3. : 4., lato = parte == 1. || parte == 3. ? -1. : 1., f = gioco.x + (lato > 0. ? 3.14159 : 0.), oscilla = sin(f), avanti = max(0., cos(f));
  if (parte > .5 && parte < 2.5) { float coscia = corre * .85 * oscilla + accuccia, ginocchio = accuccia * 1.9 + corre * (.3 + 1.35 * avanti);
    if (lato > 0. && abs(colpo) > .05) { coscia = colpo; ginocchio = colpo < 0. ? 1.3 : .12; }
    if (position.y < .245) transformed = piega(transformed, .245, 0., ginocchio);
    transformed = piega(transformed, .47, 0., -coscia); if (pronto) transformed.x += lato * .07 * (.47 - transformed.y) / .47; }
  else {
    if (parte > 2.5) { float b = position.y - .69; if (position.y < .545) transformed = piega(transformed, .55, 0., -gomito);
      transformed = piega(transformed, .69, 0., -(su > 0. ? su : -corre * .8 * oscilla)); if (alza && lato > 0.) transformed = piega(transformed, .69, 0., -2.9);
      float a = lato * largo * (su > 1. ? -.15 : 1.), c = cos(a), s = sin(a); vec2 h = transformed.xy - vec2(lato * .19, .69); transformed.xy = vec2(lato * .19, .69) + vec2(h.x * c - h.y * s, h.y * c + h.x * s); }
    transformed = piega(transformed, .47, 0., .2 * corre + (pronto ? .28 : 0.) + (butta ? -.25 + .5 * smoothstep(.5, .8, q) : 0.) + (gesto > 4.5 && gesto < 5.5 ? -.35 + .9 * smoothstep(.3, .55, q) : 0.)); }
  transformed.y += corre * .045 * abs(cos(gioco.x)) - (pronto ? .06 : .004);
  float vale = 1.; if (pezzo == 33. || pezzo == 43.) vale = tipo.x; if (pezzo == 32. || pezzo == 42.) vale = 1. - tipo.x; if (pezzo == 44.) vale = tipo.y; if (pezzo == 6.) vale = tipo.w > 3.5 ? 1. : 0.; if (pezzo == 5. && tipo.w < .5) vale = 0.;
  if (vale < .5) transformed = vec3(0., .6, 0.); }`;
const TINTE = `float k = pezzo < 9.5 ? pezzo : mod(pezzo, 10.); bool gamba = pezzo > 9.5 && pezzo < 29.5, braccio = pezzo > 29.5; vec3 cute = uPelli[int(tipo.z)];
  if (gamba) vColor.xyz = k < .5 ? calzoncini : k < 1.5 ? cute : k < 2.5 ? calzettoni : k < 3.5 ? uScuro : calzoncini;
  else if (braccio) vColor.xyz = k < .5 ? vColor.xyz : k < 2.5 ? (k < 1.5 && tipo.x > .5 ? vColor.xyz : cute) : k < 3.5 ? uPanna : k < 4.5 ? uSegno : calzoncini;
  else vColor.xyz = k < .5 ? vColor.xyz : k < 2.5 ? calzoncini : k < 3.5 ? cute : k < 4.5 ? uScuro : uChiome[int(mod(tipo.w, 4.))];`;

/** I numeri delle maglie, cinque per riga, bianchi col bordo nero: si leggono su ogni colore. */
function numeri(): CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 320; const f = c.getContext('2d')!; f.font = ['700 50', `px ${getComputedStyle(document.documentElement).getPropertyValue('--font-titoli')}`].join(''); f.textAlign = 'center'; f.textBaseline = 'middle'; f.lineJoin = 'round'; f.lineWidth = 9; f.strokeStyle = token('--nero'); f.fillStyle = token('--bianco');
  for (let n = 1; n < 25; n++) { const x = (n % 5) * 64 + 32, y = Math.floor(n / 5) * 64 + 34; f.strokeText(String(n), x, y); f.fillText(String(n), x, y); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

/** Il pallone coi pentagoni: per ogni punto della sfera, la faccia più vicina fra i dodici pentagoni e i venti esagoni. */
export function cuoio(): CanvasTexture {
  const F = (1 + Math.sqrt(5)) / 2, penta: Vector3[] = [], esa: Vector3[] = [], w = 256, h = 128;
  for (const a of [-1, 1]) for (const b of [-F, F]) penta.push(new Vector3(0, a, b), new Vector3(a, b, 0), new Vector3(b, 0, a)); for (const v of penta) v.normalize();
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) { const [a, b, c] = [penta[i]!, penta[j]!, penta[k]!]; if (a.dot(b) > 0.4 && b.dot(c) > 0.4 && a.dot(c) > 0.4) esa.push(a.clone().add(b).add(c).normalize()); }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const f = c.getContext('2d')!, q = f.createImageData(w, h), tinta = (n: string) => new Color(token(n)).convertLinearToSRGB(), nero = tinta('--nero'), bianco = tinta('--bianco'), p = new Vector3();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = (x / w) * Math.PI * 2, b = (y / h) * Math.PI; p.set(-Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b));
    let P5 = -1, E1 = -1, E2 = -1; for (const v of penta) P5 = Math.max(P5, p.dot(v) - 0.034); for (const v of esa) { const d = p.dot(v); if (d > E1) { E2 = E1; E1 = d; } else if (d > E2) E2 = d; }
    const t = P5 > E1 ? nero : E1 - Math.max(E2, P5) < 0.018 ? nero : bianco, i = (y * w + x) * 4; q.data[i] = t.r * 255; q.data[i + 1] = t.g * 255; q.data[i + 2] = t.b * 255; q.data[i + 3] = 255;
  }
  f.putImageData(q, 0, 0); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

const GESTI: Record<Uomo['gesto'], number> = { niente: 0, calcio: 1, tuffo: 2, rimessa: 3, presa: 4, testa: 5, contrasto: 6, pronto: 7, segnala: 8 };
const SU = new Vector3(0, 1, 0), ASSE = new Vector3(), Q = new Quaternion(), Q2 = new Quaternion(), POS = new Vector3(), MIS = new Vector3(), M = new Matrix4();

/** La partita in scena: ventidue giocatori, l'arbitro, due assistenti e il pallone. */
export class Partita {
  readonly gruppo = new Group(); readonly calcio = new Calcio();
  #gente: InstancedMesh; #palla = new Group(); #ombra: Mesh; #gioco: InstancedBufferAttribute; #prima = [0, 0]; #terra: InstancedMesh; #corsa = new Float32Array(N); #inizio = true; #giocava = false;

  constructor(club: { sx: ClubDueColori; dx: ClubDueColori }) {
    const g = sagoma(), scuro = col('inchiostro'), d = divise(club, col), per = (n: number, fai: (i: number) => number[]) => new InstancedBufferAttribute(new Float32Array(Array.from({ length: N }, (_, i) => fai(i)).flat()), n), canali = (c: Color) => [c.r, c.g, c.b], quale = (i: number) => (i > 21 ? d.terna : d.squadre[i < 11 ? 0 : 1]![i % 11 === 0 ? 'portiere' : 'campo']);
    this.#gioco = per(4, () => [0, 0, 0, 0]); g.setAttribute('gioco', this.#gioco); g.setAttribute('calzoncini', per(3, (i) => canali(quale(i).calzoncini))); g.setAttribute('calzettoni', per(3, (i) => canali(quale(i).calzettoni)));
    g.setAttribute('tipo', per(4, (i) => [i < 22 && i % 11 === 0 ? 1 : 0, i > 22 ? 1 : 0, [0, 1, 0, 2, 3, 1, 0, 3, 2, 0, 1][(i * 4) % 11]!, [1, 2, 3, 1, 5, 2, 0, 1, 7, 3, 2, 1, 4][(i * 5) % 13]!])); // guanti, bandierina, pelle, capelli
    const valori = { uPelli: { value: [1, 2, 3, 4].map((k) => col(`pelle-${k}`)) }, uChiome: { value: [4, 1, 2, 3].map((k) => col(`capelli-${k}`)) }, uScuro: { value: scuro }, uPanna: { value: col('mezzo-bianco') }, uSegno: { value: col('--magenta') } };
    this.#gente = new InstancedMesh(g, fumetto({}, (s) => { Object.assign(s.uniforms, valori); s.vertexShader = `${TESTA_SHADER}attribute vec3 calzoncini, calzettoni; uniform vec3 uPelli[4], uChiome[4], uScuro, uPanna, uSegno;\n${s.vertexShader}`.replace('#include <color_vertex>', `#include <color_vertex>\n  ${TINTE}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n  ${MOTO}`); }), N);
    for (let i = 0; i < N; i++) this.#gente.setColorAt(i, quale(i).maglia);
    const nero = new MeshBasicMaterial({ color: scuro, side: BackSide }); nero.onBeforeCompile = (s) => { s.vertexShader = `${TESTA_SHADER}attribute vec3 guscio;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n  ${MOTO}\n  transformed += guscio;`); };
    const contorno = new InstancedMesh(g, nero, N); contorno.instanceMatrix = this.#gente.instanceMatrix;
    // il numero sta sulla schiena e si piega col busto
    const dorso = new PlaneGeometry(0.2, 0.2).rotateY(Math.PI).translate(0, 0.635, -0.142); dorso.setAttribute('pezzo', new BufferAttribute(new Float32Array(4).fill(P.numero), 1)); dorso.setAttribute('gioco', this.#gioco); dorso.setAttribute('tipo', g.getAttribute('tipo')); dorso.setAttribute('cifra', per(1, (i) => [this.calcio.uomini[i]!.numero]));
    const cifre = new MeshBasicMaterial({ map: numeri(), transparent: true, alphaTest: 0.35 }); cifre.onBeforeCompile = (s) => { s.vertexShader = `${TESTA_SHADER}attribute float cifra;\n${s.vertexShader}`.replace('#include <uv_vertex>', '#include <uv_vertex>\n  vMapUv = vec2((mod(cifra, 5.) + uv.x) / 5., 1. - (floor(cifra / 5.) + 1. - uv.y) / 5.);').replace('#include <begin_vertex>', `#include <begin_vertex>\n  ${MOTO}`); };
    const schiene = new InstancedMesh(dorso, cifre, 22); schiene.instanceMatrix = this.#gente.instanceMatrix;
    const ombra = () => new MeshBasicMaterial({ color: scuro, transparent: true, opacity: 0.32, depthWrite: false });
    this.#terra = new InstancedMesh(new CircleGeometry(0.44, 14).rotateX(-Math.PI / 2), ombra(), N); this.#ombra = new Mesh(new CircleGeometry(CAMPO.raggio * 0.95, 14).rotateX(-Math.PI / 2), ombra());
    const sfera = new SphereGeometry(CAMPO.raggio, 20, 14); this.#palla.add(new Mesh(sfera, fumetto({ map: cuoio() })), new Mesh(new SphereGeometry(CAMPO.raggio + 0.045, 16, 12), new MeshBasicMaterial({ color: scuro, side: BackSide })));
    this.gruppo.add(this.#gente, contorno, schiene, this.#terra, this.#ombra, this.#palla); this.gruppo.traverse((o) => { o.frustumCulled = false; });
  }

  muovi(t: number, dt: number, siGioca: boolean) {
    if (!this.gruppo.visible) return; const c = this.calcio, b = c.palla;
    if (this.#inizio) { this.#inizio = false; if (siGioca) for (let i = 0; i < 14 * 30; i++) c.avanza(1 / 30); else for (let i = 0; i < 8 * 30; i++) c.avanza(1 / 30, false); } // si arriva a partita già cominciata
    if (this.#giocava && !siGioca && dt < 0.005) for (let i = 0; i < 8 * 30; i++) c.avanza(1 / 30, false); // immagine ferma (riduci movimento): si vedono già raccolti
    this.#giocava = siGioca;
    if (spento('C200P01')) aVuoto(c, t, siGioca); else c.avanza(dt, siGioca);
    c.uomini.forEach((u, i) => {
      const va = Math.hypot(u.vx, u.vz), corre = Math.min(1, va / 3.9), k = u.dura ? Math.min(1, u.g / u.dura) : 0; this.#corsa[i]! += (corre - this.#corsa[i]!) * Math.min(1, dt * 10); this.#gioco.setXYZW(i, u.passo, this.#corsa[i]!, GESTI[u.gesto], k);
      let su = 0; Q.setFromAxisAngle(SU, u.giro);
      if (u.gesto === 'tuffo') { const e = Math.min(1, k / 0.28) * (1 - Math.max(0, (k - 0.72) / 0.28)), fx = Math.sin(u.giro), fz = Math.cos(u.giro); ASSE.set(fx, 0, fz); Q2.setFromAxisAngle(ASSE, u.lato * (Math.sign(fx) || 1) * 1.4 * e); Q.premultiply(Q2); su = 0.75 * Math.sin(Math.min(1, k / 0.42) * Math.PI) + 0.16 * e; }
      if (u.gesto === 'testa') su = 0.6 * Math.sin(k * Math.PI);
      this.#gente.setMatrixAt(i, M.compose(POS.set(u.x, TERRA + su, u.z), Q, MIS.setScalar(ALTO))); this.#terra.setMatrixAt(i, M.makeTranslation(u.x, TERRA + 0.03, u.z));
    });
    this.#gente.instanceMatrix.needsUpdate = this.#terra.instanceMatrix.needsUpdate = this.#gioco.needsUpdate = true;
    const dx = b.x - this.#prima[0]!, dz = b.z - this.#prima[1]!, d = Math.hypot(dx, dz); this.#prima = [b.x, b.z]; // rotola nel verso in cui va
    if (d > 0.0005 && d < 3) this.#palla.quaternion.premultiply(Q2.setFromAxisAngle(ASSE.set(dz / d, 0, -dx / d), d / CAMPO.raggio));
    this.#palla.position.set(b.x, TERRA + b.y, b.z); this.#ombra.position.set(b.x, TERRA + 0.04, b.z); this.#ombra.scale.setScalar(1 + Math.max(0, b.y) * 0.14);
  }
}

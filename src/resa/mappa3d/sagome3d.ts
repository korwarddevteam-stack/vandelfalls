// 3D (PO-171, PO-191): la sagoma delle persone in scena. Una forma sola con dentro tutti i pezzi possibili (capelli lunghi, coda,
// berretto, sciarpa, fascia della divisa): lo shader decide chi è chi dal numero della persona e dal ruolo, e i pezzi che non
// servono si chiudono in un punto. Così uomini, donne, tifosi e unità restano una sola chiamata di disegno per gruppo.
import { BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, CylinderGeometry, InstancedBufferAttribute, InstancedMesh, LatheGeometry, MeshBasicMaterial, SphereGeometry, Vector2, type Color } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { col, comuni, fumetto } from './materiali.ts';
import { spento } from '../../interruttori.ts';
import { BRACCIO } from './portabandiera.ts';
import { TRATTO } from './statura.ts';

/** Che pezzo è: decide il colore, come si muove e su chi si vede. Le gambe stanno fra 1.9 e 3.1, le braccia da 4.9 in su. */
const P = { maglia: 0, sciarpa: 0.3, fascia: 0.4, viso: 1, occhio: 1.7, bocca: 1.8, gambaS: 2, scarpaS: 2.2, scarpaD: 2.8, gambaD: 3, capelli: 4, lunghi: 4.3, coda: 4.4, cuffia: 4.5, berretto: 4.6, visiera: 4.7, braccioS: 5, manoS: 5.5, braccioD: 6, manoD: 6.5 } as const;

/** Sagoma alta 1, che guarda verso +z. «guscio» è di quanto si gonfia ogni vertice per il contorno d'inchiostro. */
function sagoma(/** da lontano (spalti): pochi triangoli, niente dettagli */ semplice = false): BufferGeometry {
  const pezzo = (g: BufferGeometry, x: number, y: number, z: number, k: number, tratto: number = TRATTO) => {
    const q = g.index ? g.toNonIndexed() : g, v = q.getAttribute('position'), n = new Float32Array(v.count * 3);
    for (let i = 0; i < v.count; i++) { const a = v.getX(i), b = v.getY(i), c = v.getZ(i), l = Math.hypot(a, b, c) || 1; n[i * 3] = (a / l) * tratto; n[i * 3 + 1] = (b / l) * tratto; n[i * 3 + 2] = (c / l) * tratto; }
    q.translate(x, y, z); q.deleteAttribute('uv'); q.setAttribute('pelle', new BufferAttribute(new Float32Array(v.count).fill(k), 1)); q.setAttribute('guscio', new BufferAttribute(n, 3)); return q;
  };
  if (semplice) return mergeGeometries([
    // PO-210: due gambe con le scarpe, spalle chiuse e braccia attaccate: la curva si guarda anche da vicino
    ...([-1, 1] as const).flatMap((l) => [
      pezzo(new CylinderGeometry(0.085, 0.068, 0.32, 4, 1, true), l * 0.085, 0.215, 0, l < 0 ? P.gambaS : P.gambaD), pezzo(new BoxGeometry(0.12, 0.075, 0.2), l * 0.085, 0.0375, 0.03, l < 0 ? P.scarpaS : P.scarpaD),
      pezzo(new CylinderGeometry(0.072, 0.052, 0.36, 4), l * 0.232, 0.555, 0, l < 0 ? P.braccioS : P.braccioD), pezzo(new BoxGeometry(0.075, 0.085, 0.075), l * 0.232, 0.345, 0, l < 0 ? P.manoS : P.manoD),
    ]),
    pezzo(new LatheGeometry([[0.175, -0.2], [0.22, 0.13], [0.08, 0.21]].map(([r, y]) => new Vector2(r, y)), 6, Math.PI / 6).scale(1, 1, 0.75), 0, 0.54, 0, P.maglia),
    pezzo(new SphereGeometry(0.15, 6, 4), 0, 0.855, 0.012, P.viso), pezzo(new SphereGeometry(0.168, 6, 2, 0, Math.PI * 2, 0, 1.45), 0, 0.875, -0.022, P.capelli),
  ])!;
  const lati = [-1, 1] as const, busto = new LatheGeometry(([[0.165, -0.2], [0.158, -0.08], [0.2, 0.09], [0.185, 0.16], [0.07, 0.21]] as const).map(([r, y]) => new Vector2(r, y)), 8).scale(1.06, 1, 0.76);
  return mergeGeometries([
    ...lati.flatMap((l) => [
      pezzo(new CylinderGeometry(0.075, 0.058, 0.33, 5, 1, true), l * 0.082, 0.2, 0, l < 0 ? P.gambaS : P.gambaD), pezzo(new BoxGeometry(0.115, 0.07, 0.2), l * 0.085, 0.035, 0.03, l < 0 ? P.scarpaS : P.scarpaD, 0.012),
      pezzo(new CylinderGeometry(0.064, 0.046, 0.34, 5), l * 0.25, 0.54, 0, l < 0 ? P.braccioS : P.braccioD), pezzo(new BoxGeometry(0.075, 0.085, 0.08), l * 0.25, 0.345, 0, l < 0 ? P.manoS : P.manoD, 0.012),
      pezzo(new BoxGeometry(0.03, 0.044, 0.02), l * 0.054, 0.87, 0.146, P.occhio, 0),
    ]),
    pezzo(busto, 0, 0.55, 0, P.maglia), pezzo(new BoxGeometry(0.056, 0.014, 0.02), 0, 0.797, 0.142, P.bocca, 0),
    pezzo(new CylinderGeometry(0.115, 0.15, 0.08, 7, 1, true), 0, 0.735, 0.005, P.sciarpa, 0.012), pezzo(new BoxGeometry(0.075, 0.17, 0.03), 0.06, 0.63, 0.15, P.sciarpa, 0.014),
    pezzo(new CylinderGeometry(0.212, 0.196, 0.06, 8, 1, true).scale(1.06, 1, 0.8), 0, 0.575, 0, P.fascia, 0),
    pezzo(new SphereGeometry(0.146, 8, 5), 0, 0.855, 0.012, P.viso), pezzo(new SphereGeometry(0.166, 8, 3, 0, Math.PI * 2, 0, 1.4).rotateX(-0.3), 0, 0.872, -0.016, P.capelli, 0.012),
    pezzo(new SphereGeometry(0.15, 7, 4).scale(1.3, 1.62, 0.7), 0, 0.775, -0.07, P.lunghi, 0.012), pezzo(new SphereGeometry(0.07, 5, 3).scale(0.9, 1.9, 0.9), 0, 0.8, -0.21, P.coda, 0.012),
    pezzo(new SphereGeometry(0.182, 8, 3, 0, Math.PI * 2, 0, 1.45).rotateX(-0.12), 0, 0.888, -0.01, P.cuffia, 0.012), pezzo(new CylinderGeometry(0.19, 0.172, 0.12, 9), 0, 0.98, -0.012, P.berretto, 0.012), pezzo(new BoxGeometry(0.24, 0.024, 0.13), 0, 0.925, 0.175, P.visiera, 0.014),
  ])!;
}

/** Chi è la persona: numero → uomo o donna, capelli, sciarpa, berretto. salto.w è il ruolo: 0 gente (0,25 se porta una bandiera), 1 agente, 2 steward, 3 in campo, 4 agente col berretto bianco, 5 un uomo preciso della storia (il presidente, il capo della curva). */
const CHI = `int io = gl_InstanceID, chi = (io * 7 + 3) % 11, quinto = (io * 3 + 1) % 5; bool unita = salto.w > .5 && (salto.w < 2.5 || abs(salto.w - 4.) < .5), gente = salto.w < .5, donna = (io * 5 + 2) % 9 < 4 && (salto.w < 2.5 || abs(salto.w - 4.) < .5);
  float serve = 1.;
  if (pelle > .25 && pelle < .35) serve = gente && quinto < 2 ? 1. : 0.;
  else if (pelle > .35 && pelle < .45) serve = unita ? 1. : 0.;
  else if (pelle > 4.25 && pelle < 4.35) serve = donna && !unita && io % 3 != 0 ? 1. : 0.;
  else if (pelle > 4.35 && pelle < 4.45) serve = donna && (unita || io % 3 == 0) ? 1. : 0.;
  else if (pelle > 4.55 && pelle < 4.65) serve = unita && abs(salto.w - 2.) > .5 ? 1. : 0.;
  else if (pelle > 4.45 && pelle < 4.55) serve = (gente && quinto == 3) || abs(salto.w - 2.) < .5 ? 1. : 0.;
  else if (pelle > 4.65 && pelle < 4.75) serve = unita ? 1. : 0.;`;

/** Un numero come lo vuole lo shader. */
const n = (x: number) => x.toFixed(4);
/** Movimento, uguale per la persona e per il contorno: salto e braccia alzate con l'umore, passo con «cammina». */
const moto = () => `float forza = clamp(salto.y * 3.2, 0., 1.), onda = sin(uTempo * 5. + salto.x), passo = sin(uTempo * 7. + salto.x) * salto.z;
  if (donna && pelle < .45) transformed.x *= mix(.84, .93, smoothstep(.47, .64, position.y)); // vita più stretta
  if (serve < .5) transformed = vec3(0., .84, 0.);
  if (pelle > 5.9 && gente && salto.w > ${spento('C209B01') ? '9.' : '.1'}) { vec2 b = vec2(position.z, position.y - ${n(BRACCIO.spallaY)}); transformed.yz = vec2(${n(BRACCIO.spallaY)} + b.x * ${n(Math.sin(BRACCIO.alza))} + b.y * ${n(Math.cos(BRACCIO.alza))}, b.x * ${n(Math.cos(BRACCIO.alza))} - b.y * ${n(Math.sin(BRACCIO.alza))}); } // PO-209: il braccio che regge l'asta
  else if (pelle > 4.9) { float lato = pelle < 5.9 ? -1. : 1.; vec2 q = transformed.xy - vec2(lato * .235, .69);
    float a = lato * ((donna ? .08 : .12) + forza * step(.45, fract(salto.x * 1.7)) * (2.35 + .35 * onda)); transformed.xy = vec2(lato * (donna ? .215 : .235), .69) + mat2(cos(a), sin(a), -sin(a), cos(a)) * q;
    transformed.z += passo * lato * -.5 * (.69 - position.y); }
  else if (pelle > 1.9 && pelle < 3.1) transformed.z += passo * (pelle < 2.5 ? -1. : 1.) * .62 * (.36 - position.y);
  transformed.y += abs(onda) * salto.y; transformed.x += sin(uTempo * 2.5 + salto.x) * salto.y * .25 * position.y;`;

const TINTE = `bool nuda = (pelle > .5 && pelle < 1.5) || (pelle > 5.2 && pelle < 5.8) || pelle > 6.2; vec3 veste = vColor.xyz, altro = dot(veste, vec3(.3, .6, .1)) > .3 ? uScuro * 1.6 : uPanna;
  if (nuda) vColor.xyz = uPelli[chi < 6 ? 0 : chi < 8 ? 1 : chi < 10 ? 2 : 3];
  else if (pelle > .25 && pelle < .35) vColor.xyz = altro;
  else if (pelle > .35 && pelle < .45) vColor.xyz = uPanna;
  else if (pelle > 1.6 && pelle < 1.75) vColor.xyz = uScuro;
  else if (pelle > 1.75 && pelle < 1.85) vColor.xyz = uPelli[chi < 6 ? 0 : chi < 8 ? 1 : chi < 10 ? 2 : 3] * vec3(.5, .22, .22);
  else if (pelle > 2.1 && pelle < 2.9) vColor.xyz = gente && io % 2 == 0 ? uPanna * .8 : uScuro;
  else if (pelle > 1.9 && pelle < 3.1) vColor.xyz = unita ? uCalzoni[0] * .7 : uCalzoni[(io * 3 + chi) % 4];
  else if (pelle > 3.9 && pelle < 4.45) vColor.xyz = uChiome[(chi * 3) % 4];
  else if (pelle > 4.45 && pelle < 4.55) vColor.xyz = unita ? uScuro * 1.6 : altro;
  else if (pelle > 4.55 && pelle < 4.65) vColor.xyz = salto.w > 3.5 ? uPanna : uCalzoni[0];
  else if (pelle > 4.65 && pelle < 4.75) vColor.xyz = uScuro;`;

export function maglia(n: number, contorno = false): InstancedMesh {
  const g = sagoma(!contorno), scuro = col('inchiostro'), pelli = [1, 2, 3, 4].map((k) => col(`pelle-${k}`)), chiome = [1, 2, 3, 4].map((k) => col(`capelli-${k}`)), calzoni = ['divisa', 'inchiostro', 'ferro', 'mezzo'].map(col), panna = col('mezzo-bianco');
  g.setAttribute('salto', new InstancedBufferAttribute(new Float32Array(n * 4), 4)); // fase, ampiezza, cammina, ruolo
  const m = fumetto({}, (s) => {
    Object.assign(s.uniforms, { uPelli: { value: pelli }, uChiome: { value: chiome }, uCalzoni: { value: calzoni }, uScuro: { value: scuro }, uPanna: { value: panna } });
    s.vertexShader = `attribute float pelle; attribute vec4 salto; uniform float uTempo; uniform vec3 uPelli[4], uChiome[4], uCalzoni[4], uScuro, uPanna;\n${s.vertexShader}`
      .replace('#include <color_vertex>', `#include <color_vertex>\n  ${CHI}\n  ${TINTE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  ${moto()}`);
  });
  const x = new InstancedMesh(g, m, n); x.setColorAt(0, pelli[0]!); /* colore per persona già dal primo disegno, anche a gruppo vuoto */ x.frustumCulled = false; x.receiveShadow = false;
  if (contorno) { // la stessa gente, un po' gonfiata e nera, girata verso l'interno; segue posti e numero della maglia
    const nero = new MeshBasicMaterial({ color: scuro, side: BackSide });
    nero.onBeforeCompile = (s) => { s.uniforms.uTempo = comuni.uTempo; s.vertexShader = `attribute float pelle; attribute vec3 guscio; attribute vec4 salto; uniform float uTempo;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n  ${CHI}\n  ${moto()}\n  transformed += guscio * serve;`); };
    const o = new InstancedMesh(g, nero, n); o.instanceMatrix = x.instanceMatrix; o.frustumCulled = false; x.add(o);
    const terra = new InstancedMesh(new CircleGeometry(0.27, 10).rotateX(-Math.PI / 2).translate(0, 0.035, 0), new MeshBasicMaterial({ color: scuro, transparent: true, opacity: 0.34, depthWrite: false }), n); // l'ombra ai piedi: chi salta la lascia a terra
    terra.instanceMatrix = x.instanceMatrix; terra.frustumCulled = false; x.add(terra); seguaci.set(x, [o, terra]);
  }
  return x;
}
/** Il contorno e le ombre di un gruppo sono sempre tanti quante le persone. */
const seguaci = new WeakMap<InstancedMesh, InstancedMesh[]>();
export const quanti = (m: InstancedMesh, n: number) => { m.count = n; for (const o of seguaci.get(m) ?? []) o.count = n; };

/** Il ruolo si riconosce dal colore della divisa: chi mette in scena le persone non deve dirlo due volte. */
export function ruoli(): (q: { colore: Color; divisa?: boolean; uomo?: boolean }) => number {
  const agente = col('divisa').getHex(), steward = col('gilet').getHex(), bianco = col('--bianco').getHex();
  return ({ colore, divisa, uomo }) => { const c = colore.getHex(); return uomo ? 5 : c === agente ? 1 : c === steward && divisa ? 2 : c === bianco && divisa ? 4 : 0; };
}

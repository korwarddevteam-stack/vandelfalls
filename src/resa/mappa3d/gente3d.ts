// Prova 3D (PO-171): le persone. Una sagoma sola (corpo, gambe, testa) ripetuta con l'instancing: spalti, cortei, giocatori e
// unità costano una chiamata di disegno per gruppo. Chi sta sugli spalti salta nello shader, senza lavoro del processore.
import { BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, InstancedBufferAttribute, InstancedMesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, type CatmullRomCurve3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { creaCaso } from '../../logica/caso.ts';
import { col, comuni, fumetto, posa } from './materiali.ts';
import { STADIO } from './luoghi.ts';
import { abbina, dolce } from './passaggi.ts';
import { latoDi, posto, type ClubDueColori, type Lato } from './stadio3d.ts';

/** Sagoma alta 1. «pelle» dice di che colore è il pezzo e come si muove: 0 maglia, 1 viso e mani, 2 e 3 le gambe, 4 capelli, 5 e 6 le braccia. */
function sagoma(/** da lontano (spalti): metà dei triangoli */ semplice = false): BufferGeometry {
  const pezzo = (g: BufferGeometry, x: number, y: number, z: number, k: number) => { const q = (g.index ? g.toNonIndexed() : g).translate(x, y, z); q.deleteAttribute('uv'); q.setAttribute('pelle', new BufferAttribute(new Float32Array(q.getAttribute('position').count).fill(k), 1)); return q; };
  const braccio = (l: -1 | 1) => pezzo(new CylinderGeometry(0.062, 0.05, 0.34, 5), l * 0.255, 0.54, 0, l < 0 ? 5 : 6), mano = (l: -1 | 1) => pezzo(new BoxGeometry(0.085, 0.085, 0.085), l * 0.255, 0.35, 0, l < 0 ? 5.5 : 6.5);
  if (semplice) return mergeGeometries([
    pezzo(new BoxGeometry(0.3, 0.36, 0.16), 0, 0.18, 0, 1.95), pezzo(new CylinderGeometry(0.215, 0.17, 0.38, 6, 1, true).scale(1, 1, 0.75), 0, 0.54, 0, 0),
    pezzo(new CylinderGeometry(0.07, 0.055, 0.4, 4, 1, true), -0.255, 0.52, 0, 5), pezzo(new CylinderGeometry(0.07, 0.055, 0.4, 4, 1, true), 0.255, 0.52, 0, 6),
    pezzo(new SphereGeometry(0.15, 6, 4), 0, 0.855, 0.012, 1), pezzo(new SphereGeometry(0.168, 6, 2, 0, Math.PI * 2, 0, 1.45), 0, 0.875, -0.022, 4),
  ])!;
  return mergeGeometries([
    pezzo(new BoxGeometry(0.125, 0.36, 0.15), -0.085, 0.18, 0, 2), pezzo(new BoxGeometry(0.125, 0.36, 0.15), 0.085, 0.18, 0, 3),
    pezzo(new CylinderGeometry(0.215, 0.17, 0.38, 8).scale(1, 1, 0.72), 0, 0.54, 0, 0), braccio(-1), braccio(1), mano(-1), mano(1),
    pezzo(new SphereGeometry(0.145, 8, 6), 0, 0.855, 0.012, 1), pezzo(new SphereGeometry(0.163, 8, 4, 0, Math.PI * 2, 0, 1.45), 0, 0.875, -0.022, 4),
  ])!;
}

/** Movimento delle persone, uguale per la maglia e per il contorno: salto e braccia alzate con l'umore, passo con «cammina». */
const MOTO = `float forza = clamp(salto.y * 3.2, 0., 1.), onda = sin(uTempo * 5. + salto.x), passo = sin(uTempo * 7. + salto.x) * salto.z;
  if (pelle > 4.9) { float lato = pelle < 5.9 ? -1. : 1.; vec2 q = transformed.xy - vec2(lato * .235, .69);
    float a = lato * (.12 + forza * step(.45, fract(salto.x * 1.7)) * (2.35 + .35 * onda)); transformed.xy = vec2(lato * .235, .69) + mat2(cos(a), sin(a), -sin(a), cos(a)) * q;
    transformed.z += passo * lato * -.5 * (.69 - position.y); }
  else if (pelle > 1.9 && pelle < 3.1) transformed.z += passo * (pelle < 2.5 ? -1. : 1.) * .62 * (.36 - position.y);
  transformed.y += abs(onda) * salto.y; transformed.x += sin(uTempo * 2.5 + salto.x) * salto.y * .25 * position.y;`;

function maglia(n: number, contorno = false): InstancedMesh {
  const g = sagoma(!contorno), scuro = col('inchiostro'), pelli = [1, 2, 3, 4].map((k) => col(`pelle-${k}`)), chiome = [1, 2, 3, 4].map((k) => col(`capelli-${k}`));
  g.setAttribute('salto', new InstancedBufferAttribute(new Float32Array(n * 3), 3)); // fase, ampiezza, cammina
  const m = fumetto({}, (s) => {
    Object.assign(s.uniforms, { uPelli: { value: pelli }, uChiome: { value: chiome }, uScuro: { value: scuro } });
    s.vertexShader = `attribute float pelle; attribute vec3 salto; uniform float uTempo; uniform vec3 uPelli[4], uChiome[4], uScuro;\n${s.vertexShader}`
      .replace('#include <color_vertex>', `#include <color_vertex>
  int chi = int(mod(float(gl_InstanceID) * 7. + 3., 11.)); int tipo = chi < 6 ? 0 : chi < 8 ? 1 : chi < 10 ? 2 : 3;
  bool nuda = (pelle > .5 && pelle < 1.5) || (pelle > 5.2 && pelle < 5.8) || pelle > 6.2;
  vColor.xyz = nuda ? uPelli[tipo] : pelle > 1.9 && pelle < 3.1 ? mix(uScuro, vColor.xyz, .12 * float(chi % 3)) : pelle > 3.9 && pelle < 4.1 ? uChiome[(chi * 3) % 4] : vColor.xyz;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  ${MOTO}`);
  });
  const x = new InstancedMesh(g, m, n); x.setColorAt(0, pelli[0]!); /* colore per persona già dal primo disegno, anche a gruppo vuoto */ x.frustumCulled = false; x.receiveShadow = false;
  if (contorno) { // la stessa gente, un po' gonfiata e nera, girata verso l'interno; segue posti e numero della maglia
    const nero = new MeshBasicMaterial({ color: scuro, side: BackSide });
    nero.onBeforeCompile = (s) => { s.uniforms.uTempo = comuni.uTempo; s.vertexShader = `attribute float pelle; attribute vec3 salto; uniform float uTempo;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n  ${MOTO}\n  transformed += normalize(position - vec3(pelle > 1.9 && pelle < 3.1 ? (pelle < 2.5 ? -.085 : .085) : pelle > 4.9 ? (pelle < 5.9 ? -.255 : .255) : 0., pelle < .5 || pelle > 4.9 ? .54 : pelle > 1.9 && pelle < 3.1 ? .18 : .86, 0.)) * .035;`); };
    const o = new InstancedMesh(g, nero, n); o.instanceMatrix = x.instanceMatrix; o.frustumCulled = false; x.add(o); ombre.set(x, o);
  }
  return x;
}
/** Il contorno di un gruppo ha sempre tante persone quante la sua maglia. */
const ombre = new WeakMap<InstancedMesh, InstancedMesh>();
const quanti = (m: InstancedMesh, n: number) => { m.count = n; const o = ombre.get(m); if (o) o.count = n; };
export const tinta = (m: InstancedMesh, i: number, c: Color) => m.setColorAt(i, c);

/** Spalti: una maglia per lato, così ogni curva ha il suo umore e quanta gente ha. */
export class Spalti {
  readonly maglie: Record<Lato, InstancedMesh>;
  #pieni: Record<Lato, number>;
  constructor(club: { sx: ClubDueColori; dx: ClubDueColori }) {
    const caso = creaCaso(9), r = () => caso.numero(), posti: Record<Lato, [number, number, number, number][]> = { sx: [], dx: [], centro: [] };
    for (let f = 0; f < STADIO.file; f++) { const n = 118 + f * 9; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, scala = Math.floor((a / (Math.PI * 2)) * 96) % 8 === 4; if (r() < 0.9 && !scala) { const [x, y, z] = posto(f, a); posti[latoDi(a)].push([x, y, z, a]); } } }
    const vari = [col('--mappa-folla-1'), col('--mappa-folla-2'), col('--mappa-folla-3'), col('--giallo'), col('--magenta')];
    const fai = (l: Lato) => {
      const xs = posti[l]; for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [xs[i], xs[j]] = [xs[j]!, xs[i]!]; } // mescolati: con meno gente si svuota ovunque
      const m = maglia(xs.length), s = m.geometry.getAttribute('salto');
      xs.forEach(([x, y, z], i) => {
        const h = 1.9 + r() * 0.4; m.setMatrixAt(i, posa(x, y, z, h, h, h, Math.atan2(-x, -z)));
        const c = l === 'centro' ? vari[Math.floor(r() * (r() < 0.2 ? 5 : 3))]! : i % 4 ? club[l].primario : club[l].secondario;
        m.setColorAt(i, c); s.setXY(i, r() * 6.28, 0.12);
      });
      return m;
    };
    this.maglie = { sx: fai('sx'), dx: fai('dx'), centro: fai('centro') };
    this.#pieni = { sx: posti.sx.length, dx: posti.dx.length, centro: posti.centro.length };
  }
  /** quota 0-1 di posti occupati e quanto saltano le due curve */
  imposta(quota: number, umore: { sx: number; dx: number }) {
    for (const l of ['sx', 'dx', 'centro'] as const) {
      const m = this.maglie[l], s = m.geometry.getAttribute('salto') as InstancedBufferAttribute, k = l === 'centro' ? 0.03 : umore[l];
      m.count = Math.round(this.#pieni[l] * quota);
      for (let i = 0; i < s.count; i++) s.setY(i, i % 3 ? k : k * 0.3); s.needsUpdate = true;
    }
  }
  get lista() { return Object.values(this.maglie); }
}

/** Gente che cammina lungo una via, con le bandiere. */
export class Corteo {
  readonly gente: InstancedMesh; readonly aste: InstancedMesh; readonly teli: InstancedMesh;
  #via: CatmullRomCurve3; #fila: { u: number; x: number; h: number }[]; #passo = 0;
  constructor(via: CatmullRomCurve3, n: number, club: ClubDueColori, bandiere = 0, /** solo ai lati della via (scorta) */ bordo = 0) {
    const caso = creaCaso(n * 31 + bandiere), r = () => caso.numero();
    this.#via = via; this.#fila = Array.from({ length: n }, (_, i) => ({ u: (i + r()) / n, x: bordo ? (i % 2 ? bordo : -bordo) : (r() - 0.5) * 6.4, h: 2.5 + r() * 0.5 }));
    this.gente = maglia(n, true); const s = this.gente.geometry.getAttribute('salto');
    for (let i = 0; i < n; i++) { this.gente.setColorAt(i, i % 4 ? club.primario : club.secondario); s.setXYZ(i, r() * 6.28, 0.1, 1); }
    this.aste = new InstancedMesh(new CylinderGeometry(0.07, 0.07, 1, 4).translate(0, 0.5, 0), fumetto({ color: col('legno') }), Math.max(1, bandiere));
    const telo = new PlaneGeometry(1, 0.62, 8, 1).translate(0.5, 0, 0);
    this.teli = new InstancedMesh(telo, fumetto({ side: 2 }, (q) => {
      q.vertexShader = `uniform float uTempo;\n${q.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.z += sin(position.x * 6. - uTempo * 7. + float(gl_InstanceID)) * .16 * position.x;');
    }), Math.max(1, bandiere));
    for (let i = 0; i < bandiere; i++) this.teli.setColorAt(i, i % 3 ? club.primario : club.secondario);
    this.aste.count = this.teli.count = bandiere;
    for (const m of this.lista) m.frustumCulled = false;
  }
  get lista() { return [this.gente, this.aste, this.teli]; }
  visibile(si: boolean) { for (const m of this.lista) m.visible = si; }
  /** dt secondi; da/a: tratto della via occupato (0 quartiere, 1 stadio); verso +1 allo stadio, −1 via dallo stadio; passo 0 = fermi */
  muovi(dt: number, da: number, a: number, verso: 1 | -1, passo: number) {
    if (!this.gente.visible) return;
    this.#passo += dt * passo * 0.022 * verso;
    const n = this.aste.count;
    this.#fila.forEach((g, i) => {
      const u = da + (a - da) * ((((g.u + this.#passo) % 1) + 1) % 1), p = this.#via.getPointAt(u), t = this.#via.getTangentAt(u), rot = Math.atan2(t.x * verso, t.z * verso);
      const x = p.x + t.z * g.x, z = p.z - t.x * g.x;
      this.gente.setMatrixAt(i, posa(x, 0.2, z, g.h, g.h, g.h, rot));
      if (i < n) { this.aste.setMatrixAt(i, posa(x, 1.6, z, 1, 5, 1)); this.teli.setMatrixAt(i, posa(x, 5.6, z, 3.4, 3, 3.4, 0.35)); }
    });
    for (const m of this.lista) m.instanceMatrix.needsUpdate = true;
  }
}

/** La partita: undici contro undici e il pallone, che gira fra punti fissi (nessun risultato: lo dicono i testi). */
export class Partita {
  readonly gente: InstancedMesh; readonly palla: InstancedMesh;
  #base: [number, number][] = [];
  constructor(club: { sx: ClubDueColori; dx: ClubDueColori }) {
    this.gente = maglia(22, true); this.palla = new InstancedMesh(new SphereGeometry(0.45, 8, 6), fumetto({ color: col('--bianco') }), 1);
    const schema: [number, number][] = [[-18, 0], [-13, -8], [-14, -3], [-14, 3], [-13, 8], [-7, -6], [-8, 0], [-7, 6], [-2, -8], [-1, 0], [-2, 8]];
    for (let i = 0; i < 22; i++) {
      const [x, z] = schema[i % 11]!, casa = i < 11; this.#base.push(casa ? [x, z] : [-x, z + 0.8]);
      this.gente.setColorAt(i, i % 11 === 0 ? col('--giallo') : casa ? club.sx.primario : club.dx.primario);
      this.gente.geometry.getAttribute('salto').setXYZ(i, i, 0.03, 1);
    }
    this.gente.frustumCulled = this.palla.frustumCulled = false;
  }
  get lista() { return [this.gente, this.palla]; }
  muovi(t: number, siGioca: boolean) {
    const px = siGioca ? 14 * Math.sin(t * 0.43) + 3 * Math.sin(t * 1.7) : 0, pz = siGioca ? 8 * Math.sin(t * 0.71 + 1) : 0;
    this.palla.setMatrixAt(0, posa(px, 0.7 + (siGioca ? Math.abs(Math.sin(t * 2.3)) * 1.4 : 0), pz)); this.palla.instanceMatrix.needsUpdate = true;
    this.#base.forEach(([x, z], i) => {
      const forte = i % 11 === 0 ? 0.08 : 0.42, k = siGioca ? 1 : 0, w = Math.sin(t * 0.9 + i * 1.7) * 1.2 * k;
      const gx = x + (px - x) * forte * k + w, gz = z + (pz - z) * forte * k + w * 0.6;
      this.gente.setMatrixAt(i, posa(gx, 0.3, gz, 2.1, 2.1, 2.1, Math.atan2(px - gx, pz - gz)));
    });
    this.gente.instanceMatrix.needsUpdate = true;
  }
}

export interface Persona { x: number; y?: number; z: number; h: number; colore: Color; giro?: number; salto?: number; /** da che parte arriva e se ne va */ fuori?: readonly [number, number] }
interface Mossa { p: Persona; da: Persona; a: Persona; verso: number; ritardo: number; dura: number; /** 1 arriva da fuori, −1 se ne va */ fuori: 0 | 1 | -1 }

/** Gruppi fermi (piazzale, unità schierate, chi sta davanti a un furgone): posizioni decise da chi li usa. Dopo una risposta
 *  (PO-178) chi cambia posto ci va a piedi, chi serve arriva di corsa, chi non serve più se ne va. */
export class Gruppo {
  readonly gente: InstancedMesh; readonly massimo: number; #ora: Persona[] = []; #mosse: Mossa[] = []; #t = 0;
  constructor(massimo: number) { this.massimo = massimo; this.gente = maglia(massimo, true); quanti(this.gente, 0); this.gente.frustumCulled = false; }
  get vivo() { return this.#mosse.length > 0; }
  #scrivi(xs: readonly { q: Persona; cammina: number }[]) {
    const s = this.gente.geometry.getAttribute('salto') as InstancedBufferAttribute, n = Math.min(xs.length, this.massimo);
    for (let i = 0; i < n; i++) { const { q, cammina } = xs[i]!; this.gente.setMatrixAt(i, posa(q.x, q.y ?? 0.15, q.z, q.h, q.h, q.h, q.giro ?? 0)); this.gente.setColorAt(i, q.colore); s.setXYZ(i, i * 1.7, q.salto ?? 0.02, cammina); }
    quanti(this.gente, n); this.gente.instanceMatrix.needsUpdate = true; s.needsUpdate = true; if (this.gente.instanceColor) this.gente.instanceColor.needsUpdate = true;
  }
  metti(xs: Persona[], vivo = false) {
    const prima = this.#ora, dopo = xs.slice(0, this.massimo); this.#ora = dopo; this.#mosse = []; this.#t = 0;
    if (!vivo) { this.#scrivi(dopo.map((q) => ({ q, cammina: 0 }))); return; }
    const con = (q: Persona) => ({ ...q, tinta: `${q.colore.getHex()}/${Math.round(q.h)}` }), { da, via } = abbina(prima.map(con), dopo.map(con));
    const fuori = (q: Persona): Persona => { const [x, z] = q.fuori ?? [q.x < 0 ? -14 : 14, 5]; return { ...q, x: q.x + x, z: q.z + z }; };
    const mossa = (p: Persona, a: Persona, i: number, f: Mossa['fuori']): Mossa => { const d = Math.hypot(a.x - p.x, a.z - p.z); return { p: f < 0 ? p : a, da: p, a, verso: Math.atan2(a.x - p.x, a.z - p.z), ritardo: d < 0.3 ? 0 : (i % 7) * 0.05, dura: d < 0.3 ? 0.01 : Math.min(1.5, Math.max(0.5, d / 10)), fuori: f }; };
    this.#mosse = [...dopo.map((q, i) => { const k = da[i]; return k === null || k === undefined ? mossa(fuori(q), q, i, 1) : mossa(prima[k]!, q, i, 0); }), ...via.map((k, i) => mossa(prima[k]!, fuori(prima[k]!), i, -1))].slice(0, this.massimo);
    this.muovi(0);
  }
  muovi(dt: number) {
    if (!this.#mosse.length) return;
    this.#t += dt; let aperte = 0;
    const xs = this.#mosse.map(({ p, da, a, verso, ritardo, dura, fuori }) => {
      const k = Math.min(1, Math.max(0, (this.#t - ritardo) / dura)), e = dolce(k), va = k < 1 && dura > 0.1, bordo = fuori > 0 ? k : fuori < 0 ? 1 - k : 1; if (k < 1) aperte++;
      const ya = da.y ?? 0.15, h = Math.max(0.001, p.h * Math.min(1, bordo * 6));
      return { q: { ...p, x: da.x + (a.x - da.x) * e, y: ya + ((a.y ?? 0.15) - ya) * e, z: da.z + (a.z - da.z) * e, h, giro: va ? verso : a.giro ?? 0 }, cammina: va ? 1 : 0 };
    });
    if (aperte) this.#scrivi(xs); else this.metti(this.#ora);
  }
}

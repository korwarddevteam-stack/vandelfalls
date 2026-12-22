// Prova 3D (PO-171): le persone. Una sagoma sola (corpo, gambe, testa) ripetuta con l'instancing: spalti, cortei, giocatori e
// unità costano una chiamata di disegno per gruppo. Chi sta sugli spalti salta nello shader, senza lavoro del processore.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, InstancedBufferAttribute, InstancedMesh, PlaneGeometry, SphereGeometry, type CatmullRomCurve3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { creaCaso } from '../../logica/caso.ts';
import { col, fumetto, posa } from './materiali.ts';
import { STADIO } from './luoghi.ts';
import { latoDi, posto, type ClubDueColori, type Lato } from './stadio3d.ts';

/** Sagoma alta 1: «pelle» 1 sulla testa, 2 sulle gambe (scure), 0 sul corpo (colore della persona). */
function sagoma(): BufferGeometry {
  const pezzo = (g: BufferGeometry, y: number, k: number) => { const q = g.translate(0, y, 0); q.deleteAttribute('uv'); q.setAttribute('pelle', new BufferAttribute(new Float32Array(q.getAttribute('position').count).fill(k), 1)); return q; };
  return mergeGeometries([
    pezzo(new BoxGeometry(0.3, 0.36, 0.2), 0.18, 2),
    pezzo(new CylinderGeometry(0.24, 0.17, 0.4, 6), 0.54, 0),
    pezzo(new SphereGeometry(0.17, 7, 5), 0.87, 1),
  ])!;
}

function maglia(n: number): InstancedMesh {
  const g = sagoma(), pelle = col('pelle'), scuro = col('inchiostro');
  g.setAttribute('salto', new InstancedBufferAttribute(new Float32Array(n * 2), 2)); // fase, ampiezza
  const m = fumetto({}, (s) => {
    Object.assign(s.uniforms, { uPelle: { value: pelle }, uScuro: { value: scuro } });
    s.vertexShader = `attribute float pelle; attribute vec2 salto; uniform float uTempo; uniform vec3 uPelle, uScuro;\n${s.vertexShader}`
      .replace('#include <color_vertex>', '#include <color_vertex>\n  vColor.xyz = pelle > 1.5 ? uScuro : pelle > .5 ? uPelle : vColor.xyz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.y += abs(sin(uTempo * 5. + salto.x)) * salto.y; transformed.x += sin(uTempo * 2.5 + salto.x) * salto.y * .25 * position.y;');
  });
  const x = new InstancedMesh(g, m, n); x.setColorAt(0, pelle); /* colore per persona già dal primo disegno, anche a gruppo vuoto */ x.frustumCulled = false; x.receiveShadow = false;
  return x;
}
export const tinta = (m: InstancedMesh, i: number, c: Color) => m.setColorAt(i, c);

/** Spalti: una maglia per lato, così ogni curva ha il suo umore e quanta gente ha. */
export class Spalti {
  readonly maglie: Record<Lato, InstancedMesh>;
  #pieni: Record<Lato, number>;
  constructor(club: { sx: ClubDueColori; dx: ClubDueColori }) {
    const caso = creaCaso(9), r = () => caso.numero(), posti: Record<Lato, [number, number, number, number][]> = { sx: [], dx: [], centro: [] };
    for (let f = 0; f < STADIO.file; f++) { const n = 118 + f * 9; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; if (r() < 0.9) { const [x, y, z] = posto(f, a); posti[latoDi(a)].push([x, y, z, a]); } } }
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
    this.gente = maglia(n); const s = this.gente.geometry.getAttribute('salto');
    for (let i = 0; i < n; i++) { this.gente.setColorAt(i, i % 4 ? club.primario : club.secondario); s.setXY(i, r() * 6.28, 0.13); }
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
    this.gente = maglia(22); this.palla = new InstancedMesh(new SphereGeometry(0.45, 8, 6), fumetto({ color: col('--bianco') }), 1);
    const schema: [number, number][] = [[-18, 0], [-13, -8], [-14, -3], [-14, 3], [-13, 8], [-7, -6], [-8, 0], [-7, 6], [-2, -8], [-1, 0], [-2, 8]];
    for (let i = 0; i < 22; i++) {
      const [x, z] = schema[i % 11]!, casa = i < 11; this.#base.push(casa ? [x, z] : [-x, z + 0.8]);
      this.gente.setColorAt(i, i % 11 === 0 ? col('--giallo') : casa ? club.sx.primario : club.dx.primario);
      this.gente.geometry.getAttribute('salto').setXY(i, i, 0.06);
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

/** Gruppi fermi (piazzale, unità schierate, chi sta davanti a un furgone): posizioni decise da chi li usa. */
export class Gruppo {
  readonly gente: InstancedMesh;
  readonly massimo: number;
  constructor(massimo: number) { this.massimo = massimo; this.gente = maglia(massimo); this.gente.count = 0; this.gente.frustumCulled = false; }
  metti(xs: { x: number; y?: number; z: number; h: number; colore: Color; giro?: number; salto?: number }[]) {
    const s = this.gente.geometry.getAttribute('salto') as InstancedBufferAttribute, n = Math.min(xs.length, this.massimo);
    for (let i = 0; i < n; i++) { const q = xs[i]!; this.gente.setMatrixAt(i, posa(q.x, q.y ?? 0.15, q.z, q.h, q.h, q.h, q.giro ?? 0)); this.gente.setColorAt(i, q.colore); s.setXY(i, i * 1.7, q.salto ?? 0.02); }
    this.gente.count = n; this.gente.instanceMatrix.needsUpdate = true; s.needsUpdate = true; if (this.gente.instanceColor) this.gente.instanceColor.needsUpdate = true;
  }
}

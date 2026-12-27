// Scena 3D (PO-171): le persone in scena, ripetute con l'instancing (sagome3d.ts): spalti, cortei e unità costano una
// chiamata di disegno per gruppo. Chi sta sugli spalti salta nello shader, senza lavoro del processore.
import { Color, CylinderGeometry, InstancedMesh, PlaneGeometry, type CatmullRomCurve3, type InstancedBufferAttribute } from 'three';
import { creaCaso } from '../../logica/caso.ts';
import { col, fumetto, posa } from './materiali.ts';
import { STADIO } from './luoghi.ts';
import { abbina, dolce } from './passaggi.ts';
import { maglia, quanti, ruoli } from './sagome3d.ts';
import { STATURA } from './statura.ts';
import { latoDi, posto, type ClubDueColori, type Lato } from './stadio3d.ts';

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
        const h = STATURA.spalti + r() * STATURA.vario; m.setMatrixAt(i, posa(x, y, z, h, h, h, Math.atan2(-x, -z)));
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
    this.#via = via; this.#fila = Array.from({ length: n }, (_, i) => ({ u: (i + r()) / n, x: bordo ? (i % 2 ? bordo : -bordo) : (r() - 0.5) * 6.4, h: STATURA.corteo + r() * STATURA.passo }));
    this.gente = maglia(n, true); const s = this.gente.geometry.getAttribute('salto');
    for (let i = 0; i < n; i++) { this.gente.setColorAt(i, i % 4 ? club.primario : club.secondario); s.setXYZW(i, r() * 6.28, 0.1, 1, bordo ? 1 : 0); }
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
      if (i < n) { this.aste.setMatrixAt(i, posa(x, 1.2, z, 1, 4.6, 1)); this.teli.setMatrixAt(i, posa(x, 4.8, z, 3, 2.6, 3, 0.35)); }
    });
    for (const m of this.lista) m.instanceMatrix.needsUpdate = true;
  }
}

export interface Persona { x: number; y?: number; z: number; h: number; colore: Color; giro?: number; salto?: number; /** un uomo preciso della storia */ uomo?: boolean; /** in servizio: agente, steward, municipale */ divisa?: boolean; /** da che parte arriva e se ne va */ fuori?: readonly [number, number] }
interface Mossa { p: Persona; da: Persona; a: Persona; verso: number; ritardo: number; dura: number; /** 1 arriva da fuori, −1 se ne va */ fuori: 0 | 1 | -1 }

/** Gruppi fermi (piazzale, unità schierate, chi sta davanti a un furgone): posizioni decise da chi li usa. Dopo una risposta
 *  (PO-178) chi cambia posto ci va a piedi, chi serve arriva di corsa, chi non serve più se ne va. */
export class Gruppo {
  readonly gente: InstancedMesh; readonly massimo: number; #ora: Persona[] = []; #mosse: Mossa[] = []; #t = 0;
  constructor(massimo: number) { this.massimo = massimo; this.gente = maglia(massimo, true); quanti(this.gente, 0); this.gente.frustumCulled = false; }
  get vivo() { return this.#mosse.length > 0; }
  #scrivi(xs: readonly { q: Persona; cammina: number }[]) {
    const s = this.gente.geometry.getAttribute('salto') as InstancedBufferAttribute, n = Math.min(xs.length, this.massimo), ruolo = ruoli();
    for (let i = 0; i < n; i++) { const { q, cammina } = xs[i]!; this.gente.setMatrixAt(i, posa(q.x, q.y ?? 0.15, q.z, q.h, q.h, q.h, q.giro ?? 0)); this.gente.setColorAt(i, q.colore); s.setXYZW(i, i * 1.7, q.salto ?? 0.02, cammina, ruolo(q)); }
    quanti(this.gente, n); this.gente.instanceMatrix.needsUpdate = true; s.needsUpdate = true; if (this.gente.instanceColor) this.gente.instanceColor.needsUpdate = true;
  }
  metti(xs: Persona[], vivo = false) {
    const prima = this.#ora, dopo = xs.slice(0, this.massimo); this.#ora = dopo; this.#mosse = []; this.#t = 0;
    if (!vivo) { this.#scrivi(dopo.map((q) => ({ q, cammina: 0 }))); return; }
    const con = (q: Persona) => ({ ...q, tinta: `${q.colore.getHex()}/${q.divisa ? 'd' : q.uomo ? 'u' : 'g'}` }), { da, via } = abbina(prima.map(con), dopo.map(con));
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

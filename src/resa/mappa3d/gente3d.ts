// Scena 3D (PO-171): le persone in scena, ripetute con l'instancing (sagome3d.ts): spalti, cortei e unità costano una
// chiamata di disegno per gruppo. Chi sta sugli spalti salta nello shader, senza lavoro del processore.
import { Matrix4, type Color, type CatmullRomCurve3, type InstancedBufferAttribute, type InstancedMesh, type MeshToonMaterial } from 'three';
import { spento } from '../../interruttori.ts';
import { creaCaso } from '../../logica/caso.ts';
import { Bandiere } from './bandiere3d.ts';
import { aggira, distanzia, LARGO, STRADA, visto, type Ingombro, type Intoppo, type Punto } from './ingombri.ts';
import { col, posa } from './materiali.ts';
import { STADIO } from './luoghi.ts';
import { abbina, dolce } from './passaggi.ts';
import { PORTA, scegliPorta } from './portabandiera.ts';
import { maglia, quanti, ruoli } from './sagome3d.ts';
import { STATURA } from './statura.ts';
import { latoDi, posto, type ClubDueColori, type Lato } from './stadio3d.ts';

/** Sugli spalti sventola uno su tanti. */
const UNA_OGNI = 26;
/** Quanta via occupa un corteo fermo: la fila è più stretta di quando cammina. */
const STRETTO = 0.67;
export const tinta = (m: InstancedMesh, i: number, c: Color) => m.setColorAt(i, c);

/** Spalti: una maglia per lato, così ogni curva ha il suo umore e quanta gente ha. */
export class Spalti {
  readonly maglie: Record<Lato, InstancedMesh>;
  #pieni: Record<Lato, number>; readonly #bandiere: Record<'sx' | 'dx', Bandiere>;
  readonly #club: { sx: ClubDueColori; dx: ClubDueColori };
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
        m.setColorAt(i, c); s.setXYZW(i, r() * 6.28, 0.12, 0, l !== 'centro' && i % UNA_OGNI === 3 ? PORTA : 0);
      });
      return m;
    };
    this.maglie = { sx: fai('sx'), dx: fai('dx'), centro: fai('centro') };
    const sventola = (l: 'sx' | 'dx') => { const m = this.maglie[l], b = new Bandiere(Math.ceil(posti[l].length / UNA_OGNI)), q = new Matrix4(); for (let k = 0; k * UNA_OGNI + 3 < posti[l].length; k++) { m.getMatrixAt(k * UNA_OGNI + 3, q); b.porta(k, q); } m.add(b.maglia); return b; };
    this.#bandiere = { sx: sventola('sx'), dx: sventola('dx') }; this.#club = club;
    this.#pieni = { sx: posti.sx.length, dx: posti.dx.length, centro: posti.centro.length };
  }
  /** quota 0-1 di posti occupati e quanto saltano le due curve */
  imposta(quota: number, umore: { sx: number; dx: number }) {
    for (const l of ['sx', 'dx', 'centro'] as const) {
      const m = this.maglie[l], s = m.geometry.getAttribute('salto') as InstancedBufferAttribute, k = l === 'centro' ? 0.03 : umore[l];
      m.count = Math.round(this.#pieni[l] * quota);
      for (let i = 0; i < s.count; i++) s.setY(i, i % 3 ? k : k * 0.3); s.needsUpdate = true;
      if (l === 'centro') continue; const b = this.#bandiere[l], n = Math.max(0, Math.ceil((m.count - 3) / UNA_OGNI));
      for (let q = 0; q < n; q++) { const i = q * UNA_OGNI + 3; b.veste(q, this.#club[l], s.getX(i), s.getY(i), 0.9); } b.fatto(n);
    }
  }
  /** la curva di destra al buio, bandiere comprese */
  ombra(c: Color) { for (const m of [this.maglie.dx, this.#bandiere.dx.maglia]) (m.material as MeshToonMaterial).color = c; }
  get lista() { return Object.values(this.maglie); }
}

/** Gente che cammina lungo una via, con le bandiere. */
export class Corteo {
  readonly gente: InstancedMesh; readonly bandiere: Bandiere;
  #via: CatmullRomCurve3; #lunga: number; #fila: { u: number; x: number; h: number }[]; #porta: number[]; #passo = 0; #intoppi: (Intoppo & { k: number; verso: 1 | -1 })[] = [];
  constructor(via: CatmullRomCurve3, n: number, club: ClubDueColori, bandiere = 0, /** solo ai lati della via (scorta) */ bordo = 0) {
    const caso = creaCaso(n * 31 + bandiere), r = () => caso.numero();
    this.#via = via; this.#lunga = via.getLength(); this.#fila = Array.from({ length: n }, (_, i) => ({ u: (i + r()) / n, x: bordo ? (i % 2 ? bordo : -bordo) : (r() - 0.5) * 6.4, h: STATURA.corteo + r() * STATURA.passo }));
    if (!bordo) distanzia(this.#fila, this.#lunga * STRETTO, 3.2);
    this.#porta = portaCorteo(this.#fila, bandiere, this.#lunga);
    this.gente = maglia(n, true); this.bandiere = new Bandiere(Math.max(1, bandiere)); const s = this.gente.geometry.getAttribute('salto');
    for (let i = 0; i < n; i++) { this.gente.setColorAt(i, i % 4 ? club.primario : club.secondario); s.setXYZW(i, r() * 6.28, 0.1, 1, bordo ? 1 : this.#porta.includes(i) ? PORTA : 0); }
    this.#porta.forEach((i, k) => this.bandiere.veste(k, club, s.getX(i), 0.1)); this.bandiere.fatto(bandiere); this.gente.add(this.bandiere.maglia); this.gente.frustumCulled = false;
  }
  get lista() { return [this.gente]; }
  visibile(si: boolean) { this.gente.visible = si; }
  /** PO-210: quello che c'è sulla via e a cui si gira attorno; «piano»: la fila si stringe e si riallarga camminando, senza scatti. */
  strada(ostacoli: readonly Ingombro[], /** chi ci sta fermo */ gente: readonly Punto[], piano = false) {
    const nuovi = fondi([...intoppiDi(this.#via, this.#lunga, ostacoli), ...capannelli(this.#via, this.#lunga, gente)]), uguale = (a: Intoppo, b: Intoppo) => Math.abs(a.s - b.s) < 0.2 && Math.abs(a.da - b.da) < 0.2 && Math.abs(a.a - b.a) < 0.2, prima = this.#intoppi;
    this.#intoppi = [...nuovi.map((o) => ({ ...o, k: piano ? prima.find((p) => uguale(p, o))?.k ?? 0 : 1, verso: 1 as const })), ...(piano ? prima.filter((p) => !nuovi.some((o) => uguale(p, o))).map((p) => ({ ...p, verso: -1 as const })) : [])];
  }
  /** dt secondi; da/a: tratto della via occupato (0 quartiere, 1 stadio); verso +1 allo stadio, −1 via dallo stadio; passo 0 = fermi */
  muovi(dt: number, da: number, a: number, verso: 1 | -1, passo: number) {
    if (!this.gente.visible) return;
    this.#passo += dt * passo * 0.022 * verso;
    for (const o of this.#intoppi) o.k = Math.min(1, Math.max(0, o.k + (o.verso * dt) / 1.2)); this.#intoppi = this.#intoppi.filter((o) => o.k > 0 || o.verso > 0);
    this.#fila.forEach((g, i) => {
      const u = da + (a - da) * ((((g.u + this.#passo) % 1) + 1) % 1), p = this.#via.getPointAt(u), t = this.#via.getTangentAt(u), rot = Math.atan2(t.x * verso, t.z * verso), k = this.#porta.indexOf(i), lato = aggira(u * this.#lunga, g.x, this.#intoppi, k >= 0);
      const q = posa(p.x + t.z * lato, 0.2, p.z - t.x * lato, g.h, g.h, g.h, rot); this.gente.setMatrixAt(i, q);
      if (k >= 0) this.bandiere.porta(k, q);
    });
    this.gente.instanceMatrix.needsUpdate = true; this.bandiere.fatto(this.#porta.length, false);
  }
}
/** Chi porta le bandiere in un corteo: sparsi lungo tutta la fila, con l'asta lontana dalle teste all'andata e al ritorno. */
export function portaCorteo(fila: readonly { u: number; x: number; h: number }[], n: number, lunga: number): number[] {
  if (spento('C209B02')) return Array.from({ length: n }, (_, i) => i); // rosso: com'era, tutte in testa al corteo
  const xs = fila.map((g) => ({ x: g.x, z: g.u * lunga * STRETTO, h: g.h })), tratto = fila.length / Math.max(1, n);
  return Array.from({ length: n }, (_, k) => scegliPorta(xs, 1, [0, Math.PI], (i) => i >= Math.floor(k * tratto) && i < Math.floor((k + 1) * tratto))[0]?.i ?? Math.floor(k * tratto));
}
/** Gli ingombri che toccano la via, visti da chi ci cammina. */
export function intoppiDi(via: CatmullRomCurve3, lunga: number, ostacoli: readonly Ingombro[]): Intoppo[] {
  if (spento('C210I01') || !ostacoli.length) return [];
  const punti = via.getSpacedPoints(160), out: Intoppo[] = [];
  for (const o of ostacoli) {
    let k = 0, d = Infinity; punti.forEach((p, i) => { const q = Math.hypot(p.x - o.x, p.z - o.z); if (q < d) { d = q; k = i; } }); if (d > 9) continue;
    const p = punti[k]!, t = via.getTangentAt(k / 160), traverso = (o.x - p.x) * t.z - (o.z - p.z) * t.x, [a, b] = visto({ x: o.x + t.x, z: o.z + t.z }, o), lungo = (o.l * Math.abs(a) + o.w * Math.abs(b)), largo = (o.l * Math.abs(b) + o.w * Math.abs(a)) / 2;
    if (Math.abs(traverso) - largo < 3.2 + LARGO && passa(traverso - largo, traverso + largo)) out.push({ s: (k / 160) * lunga, lungo, da: traverso - largo, a: traverso + largo });
  }
  return out.sort((a, b) => a.s - b.s);
}

/** La gente ferma in mezzo alla via, a capannelli: chi cammina passa dal lato libero invece che in mezzo alle persone. */
export function capannelli(via: CatmullRomCurve3, lunga: number, gente: readonly Punto[]): Intoppo[] {
  if (spento('C210I01') || !gente.length) return [];
  const punti = via.getSpacedPoints(160), xs: [number, number][] = [], out: Intoppo[] = [];
  for (const o of gente) { let k = 0, d = Infinity; punti.forEach((p, i) => { const q = Math.hypot(p.x - o.x, p.z - o.z); if (q < d) { d = q; k = i; } }); if (d > STRADA) continue; const p = punti[k]!, t = via.getTangentAt(k / 160); xs.push([(k / 160) * lunga, (o.x - p.x) * t.z - (o.z - p.z) * t.x]); }
  xs.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < xs.length;) { let k = i + 1; while (k < xs.length && xs[k]![0] - xs[k - 1]![0] < 2.5) k++; const g = xs.slice(i, k), a = g[0]![0], b = g.at(-1)![0], tr = g.map((q) => q[1]), da = Math.min(...tr) - LARGO, fino = Math.max(...tr) + LARGO; i = k; if (da < 3.2 && fino > -3.2 && passa(da, fino)) out.push({ s: (a + b) / 2, lungo: b - a + 2 * LARGO, da, a: fino }); }
  return out;
}
/** C'è posto per passare di qua o di là? Se la strada è tutta occupata si va sul marciapiede. */
const passa = (da: number, a: number) => Math.max(STRADA - a, da + STRADA) > -1.8;
/** Due intoppi affiancati si aggirano insieme, dalla stessa parte. */
export function fondi(xs: Intoppo[]): Intoppo[] {
  const out: Intoppo[] = [];
  for (const o of [...xs].sort((a, b) => a.s - b.s)) {
    const p = out.at(-1), da = p ? Math.min(p.da, o.da) : 0, a = p ? Math.max(p.a, o.a) : 0;
    if (p && o.s - p.s - (o.lungo + p.lungo) / 2 < 3 && passa(da, a)) { const inizio = Math.min(p.s - p.lungo / 2, o.s - o.lungo / 2), fine = Math.max(p.s + p.lungo / 2, o.s + o.lungo / 2); out[out.length - 1] = { s: (inizio + fine) / 2, lungo: fine - inizio, da, a }; } else out.push(o);
  }
  return out;
}

export interface Persona { x: number; y?: number; z: number; h: number; colore: Color; giro?: number; salto?: number; /** porta una bandiera; grande = quante volte una normale */ bandiera?: { club: ClubDueColori; grande: number }; /** tiene qualcosa con la mano alzata (un microfono) */ mano?: boolean; /** un uomo preciso della storia */ uomo?: boolean; /** in servizio: agente, steward, municipale */ divisa?: boolean; /** da che parte arriva e se ne va */ fuori?: readonly [number, number] }
interface Mossa { p: Persona; da: Persona; a: Persona; verso: number; ritardo: number; dura: number; /** 1 arriva da fuori, −1 se ne va */ fuori: 0 | 1 | -1 }

/** Gruppi fermi (piazzale, unità schierate, chi sta davanti a un furgone): posizioni decise da chi li usa. Dopo una risposta
 *  (PO-178) chi cambia posto ci va a piedi, chi serve arriva di corsa, chi non serve più se ne va. */
export class Gruppo {
  readonly gente: InstancedMesh; readonly massimo: number; #ora: Persona[] = []; #mosse: Mossa[] = []; #t = 0; readonly #bandiere: Bandiere | null;
  constructor(massimo: number, /** quante bandiere al massimo */ bandiere = 0) { this.massimo = massimo; this.gente = maglia(massimo, true); quanti(this.gente, 0); this.gente.frustumCulled = false; this.#bandiere = bandiere ? new Bandiere(bandiere) : null; if (this.#bandiere) this.gente.add(this.#bandiere.maglia); }
  get vivo() { return this.#mosse.length > 0; }
  /** chi c'è, a cose fatte */ get chi(): readonly Persona[] { return this.#ora; }
  #scrivi(xs: readonly { q: Persona; cammina: number }[]) {
    const s = this.gente.geometry.getAttribute('salto') as InstancedBufferAttribute, n = Math.min(xs.length, this.massimo), ruolo = ruoli(), b = this.#bandiere; let k = 0;
    for (let i = 0; i < n; i++) { const { q, cammina } = xs[i]!, m = posa(q.x, q.y ?? 0.15, q.z, q.h, q.h, q.h, q.giro ?? 0), porta = b && q.bandiera && k < b.massimo ? q.bandiera : null; this.gente.setMatrixAt(i, m); this.gente.setColorAt(i, q.colore); s.setXYZW(i, i * 1.7, q.salto ?? 0.02, cammina, porta || q.mano ? PORTA : ruolo(q)); if (b && porta) { b.porta(k, m); b.veste(k++, porta.club, i * 1.7, q.salto ?? 0.02, porta.grande); } }
    b?.fatto(k);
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

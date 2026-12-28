// Scena 3D (PO-171): chi entra in scena per una chiamata o per una scelta (regia.ts): mezzi, transenne, striscione, capo della
// curva, e le unità schierate dal giocatore. Mezzi e divise sono inventati: nessuna livrea reale (REGOLE_PLAY §3).
import { CanvasTexture, CylinderGeometry, DoubleSide, Group, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, type Color, type CatmullRomCurve3, type Object3D } from 'three';
import type { Disposizione } from '../../logica/tipi.ts';
import { spento } from '../../interruttori.ts';
import { token } from '../token.ts';
import { CONO, CUBO, TETTO, TUBO } from './citta3d.ts';
import { Gruppo, type Persona } from './gente3d.ts';
import { RICETTE } from './oggetti3d.ts';
import { astaDi, manoDi } from './portabandiera.ts';
import { ingombriDi, sistema, type Ingombro } from './ingombri.ts';
import { INCROCIO, VIE } from './luoghi.ts';
import { mezzo } from './mezzi3d.ts';
import { col, Costruttore, posa } from './materiali.ts';
import { Passaggi, type Modo } from './passaggi.ts';
import { STATURA } from './statura.ts';
import type { Pianta, Posto } from './pianta.ts';
import type { Scena3D } from './regia.ts';
import { posto, type ClubDueColori } from './stadio3d.ts';

export function sullaVia(g: Group, via: CatmullRomCurve3, u: number, lato = 0, traverso = false) {
  const p = via.getPointAt(u), t = via.getTangentAt(u);
  g.position.set(p.x + t.z * lato, 0.15, p.z - t.x * lato); g.rotation.y = Math.atan2(-t.z, t.x) + (traverso ? Math.PI / 2 : 0);
}

export function transenne(n: number): Group {
  const c = new Costruttore(), rosso = col('--mappa-transenna'), bianco = col('--bianco');
  for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * 2.7; c.aggiungi(CUBO, i % 2 ? rosso : bianco, posa(0, 0.72, z, 0.25, 0.68, 2.5), 0.1); for (const d of [-1, 1]) c.aggiungi(CUBO, rosso, posa(0, 0, z + d, 0.25, 0.74, 0.25), 0.08); }
  return c.fine();
}

function striscione(): Mesh {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 224; const f = c.getContext('2d')!;
  f.fillStyle = token('--mappa-cartellone'); f.fillRect(0, 0, 1024, 224); f.strokeStyle = token('--nero'); f.lineWidth = 14; f.strokeRect(7, 7, 1010, 210);
  f.fillStyle = token('--nero'); f.textAlign = 'center'; f.textBaseline = 'middle'; f.font = ['700 98', `px ${getComputedStyle(document.documentElement).getPropertyValue('--font-titoli')}`].join('');
  f.fillText('KILLJOY AD INTERIM', 512, 118, 960);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const m = new Mesh(new PlaneGeometry(17, 3.7), new MeshBasicMaterial({ map: t, side: DoubleSide })); m.position.set(22.6, 3.6, 0); m.rotation.y = -Math.PI / 2;
  return m;
}

/** Dove si mettono le unità di un settore: centro della fila, passo fra una e l'altra, da che parte guardano. */
interface Spiazzo { x: number; y: number; z: number; dx: number; dz: number; giro: number; furgone?: [number, number, number] }
const SPIAZZI: Record<string, Spiazzo> = {
  curva_cinderwick: { x: -21.6, y: 0.3, z: 0, dx: 0, dz: 1.5, giro: -Math.PI / 2 },
  curva_larkspire: { x: 21.6, y: 0.3, z: 0, dx: 0, dz: 1.5, giro: Math.PI / 2 },
  piazzale: { x: 0, y: 0.15, z: 45.5, dx: 1.7, dz: 0, giro: 0, furgone: [-19, 40, 0.5] },
  strada_cinderwick: { x: -33, y: 0.15, z: 61.5, dx: 1.5, dz: -0.55, giro: -0.4, furgone: [-46, 69, 0.4] },
  strada_larkspire: { x: 33, y: 0.15, z: 61.5, dx: 1.5, dz: 0.55, giro: 0.4, furgone: [46, 69, 2.7] },
};

/** Lo spiazzo di un posto qualunque: curve e strade davanti come nell'episodio 1, gli altri luoghi sul loro fronte. */
function spiazzoDi(p: Posto): Spiazzo {
  if (p.lato === 'sx') return SPIAZZI.curva_cinderwick!; if (p.lato === 'dx') return SPIAZZI.curva_larkspire!;
  if (p.alto) return { x: 0, y: 0.3, z: -14.4, dx: 1.5, dz: 0, giro: Math.PI };
  if (p.id === 'piazzale') return SPIAZZI.piazzale!;
  if (p.tipo === 'strada' && p.buca === 'davanti-sx') return SPIAZZI.strada_cinderwick!; if (p.tipo === 'strada' && p.buca === 'davanti-dx') return SPIAZZI.strada_larkspire!;
  return { x: p.x, y: 0.15, z: p.z + 8.5, dx: 1.6, dz: 0, giro: 0, ...(p.tipo === 'tornelli' ? {} : { furgone: [p.x + (p.x > 0 ? 13 : -13), p.z + 4, p.x > 0 ? 2.7 : 0.4] as [number, number, number] }) };
}

/** Le cose che spuntano sul posto; gli altri pezzi sono mezzi e arrivano guidando. */
const FERMI = new Set(['chiuso', 'bancarella', 'capo', 'forzata', 'chiusa', 'striscione']);

/** PO-184: il cane dei cinofili, col muso verso +x. */
function cane(): Group {
  const c = new Costruttore(), m = (n: string, x: number, y: number, z: number, w: number, h: number, d: number) => c.aggiungi(CUBO, col(n), posa(x, y, z, w, h, d), 0.08);
  m('legno', 0, 0.8, 0, 2, 0.8, 0.8); m('legno', 1.15, 1.4, 0, 0.85, 0.8, 0.75); m('inchiostro', 1.75, 1.45, 0, 0.5, 0.4, 0.45); m('--magenta', 0.75, 1.05, 0, 0.3, 0.75, 0.9); m('legno', -1.2, 1.3, 0, 0.25, 0.9, 0.25);
  for (const x of [-0.75, 0.75]) for (const z of [-0.25, 0.25]) m('legno', x, 0, z, 0.28, 0.9, 0.28);
  for (const z of [-0.25, 0.25]) m('inchiostro', 1, 2.1, z, 0.25, 0.45, 0.2);
  const g = c.fine(); g.scale.setScalar(0.52); return g;
}

/** PO-201: il segnale sopra chi conta nella storia (il capo della curva, il presidente, il tizio della chiamata). */
export function segnale(): Group {
  const c = new Costruttore(); c.aggiungi(CONO, col('--giallo'), new Matrix4().makeRotationX(Math.PI).multiply(new Matrix4().makeScale(0.85, 0.85, 0.85)), 0.1).aggiungi(TUBO, col('--giallo'), posa(0, 0, 0, 0.4, 0.55, 0.4), 0.1);
  return c.fine(false);
}

/** PO-210: chi intervista e chi riprende, uno di fronte all'altro: posti attorno a un punto. */
export function troupe(x: number, z: number, k: (n: string) => Color): Persona[] {
  return [{ x: x - 1.2, z: z - 0.5, h: STATURA.gente, colore: k('--magenta'), giro: 1.05, salto: 0.03, mano: true }, { x: x + 2.1, z: z + 1.4, h: STATURA.gente, colore: k('--ciano'), giro: 1.05 - Math.PI, salto: 0.01 }];
}
/** Il microfono nella mano di chi parla e la telecamera sul treppiede davanti a chi riprende, girata verso chi parla. */
export function attrezzi(voce: Persona, cine: Persona, k: (n: string) => Color, club: ClubDueColori): Group[] {
  const fai = (r: 'microfono' | 'telecamera', x: number, y: number, z: number, giro: number) => { const b = new Costruttore(); RICETTE[r](b, k, club); const g = b.fine(); g.position.set(x, y, z); g.rotation.y = giro; return g; };
  const giro = Math.atan2(voce.x - cine.x, voce.z - cine.z), m = astaDi(voce, voce.giro ?? 0), y = voce.y ?? 0.15; cine.giro = giro;
  return [fai('microfono', m.x, y + manoDi().y * voce.h, m.z, 0), fai('telecamera', cine.x + Math.sin(giro) * 0.95, cine.y ?? 0.15, cine.z + Math.cos(giro) * 0.95, giro)];
}

export class Attori {
  #passi = new Passaggi(); #arrivi = new Passaggi(); // le cose della scena, i furgoni delle squadre
  readonly gruppo = new Group(); readonly unita = new Gruppo(110); readonly comparse = new Gruppo(130, 1);
  readonly #segnali = { capo: segnale(), tribuna: segnale() }; #lampi: Mesh[] = []; #pezzi: Record<string, Group | Mesh>; #furgoni: Record<string, Group> = {}; #soccorsi: Record<string, Group> = {}; #cani: Record<string, Group> = {}; #auto: Record<string, Group> = {};
  readonly #troupe: Persona[]; #divisa = col('divisa'); #gilet = col('gilet'); #neutri = [1, 2, 3].map((n) => col(`--mappa-folla-${n}`));
  readonly club: { sx: ClubDueColori; dx: ClubDueColori }; readonly spiazzi: Record<string, Spiazzo>;
  constructor(club: { sx: ClubDueColori; dx: ClubDueColori }, pianta: Pianta) {
    this.club = club; this.spiazzi = Object.fromEntries(Object.values(pianta.posti).map((p) => [p.id, spiazzoDi(p)]));
    const giallo = col('--giallo'), bianco = col('mezzo-bianco'), blu = col('mezzo');
    const furgone = (lampeggia = true) => { const g = mezzo({ l: 7.5, h: 3.3, w: 3.1, corpo: blu, fascia: giallo, muso: 1.6 }); if (lampeggia) this.#lampeggiante(g, 1, 4); return g; };
    const pullman = () => mezzo({ l: 13, h: 3.9, w: 3.5, corpo: club.dx.primario, fascia: club.dx.secondario, finestrini: true });
    const metti = <T extends Group | Mesh>(g: T, x: number, z: number, giro = 0) => { g.position.set(x, g.position.y || 0.15, z); g.rotation.y = giro || g.rotation.y; return g; };
    const mezzoSoccorso = () => { const g = mezzo({ l: 7, h: 3.4, w: 3.1, corpo: bianco, fascia: col('--magenta'), muso: 1.5 }); this.#lampeggiante(g, 0.5, 4.1); return g; }, ambulanza = mezzoSoccorso();
    const gelati = mezzo({ l: 6, h: 3.4, w: 3, corpo: col('gelati'), fascia: bianco, muso: 1.2 });
    { const c = new Costruttore(); c.aggiungi(CONO, col('--mappa-lastricato'), posa(0, 4.4, 0, 1.6, 2.2, 1.6, 0)).aggiungi(TUBO, bianco, posa(0, 6, 0, 1.9, 1.2, 1.9)); gelati.add(c.fine()); }
    const tram = mezzo({ l: 19, h: 4.1, w: 3.5, corpo: col('tram'), fascia: bianco, finestrini: true });
    const tv = mezzo({ l: 7, h: 3.3, w: 3, corpo: bianco, fascia: col('--ciano'), muso: 1.4 });
    { const c = new Costruttore(); c.aggiungi(TUBO, col('ferro'), posa(-1.5, 4, 0, 0.4, 2, 0.4)).aggiungi(CONO, bianco, posa(-1.5, 5.4, 0, 3, 1.4, 3)); tv.add(c.fine()); }
    const intervista = troupe(9.4, 48.4, col), servizio = new Group(); servizio.add(metti(tv, 17.6, 46.6, 2.7), ...attrezzi(intervista[0]!, intervista[1]!, col, club.dx)); this.#troupe = intervista;
    const banco = new Costruttore(); banco.aggiungi(CUBO, col('legno'), posa(0, 0, 0, 4.6, 1.5, 1.8)).aggiungi(TETTO, club.sx.primario, posa(0, 4, 0, 5.4, 1.5, 3));
    for (const x of [-2.2, 2.2]) banco.aggiungi(CUBO, col('legno'), posa(x, 0, -0.7, 0.25, 4, 0.25), 0.08);
    for (let i = 0; i < 6; i++) banco.aggiungi(CUBO, i % 2 ? club.sx.secondario : club.sx.primario, posa(-1.9 + i * 0.76, 1.5, 0.4, 0.5, 0.2, 1.4), 0.06);
    const capo = new Costruttore(); capo.aggiungi(CONO, bianco, new Matrix4().makeTranslation(0.8, 4.15, 0).multiply(new Matrix4().makeRotationZ(Math.PI / 2)).multiply(new Matrix4().makeScale(0.6, 0.8, 0.6)), 0.08).aggiungi(CUBO, col('ferro'), posa(-0.4, 0, 0, 2, 2.4, 3));
    const porta = (aperta: boolean) => { const c = new Costruttore(); c.aggiungi(CUBO, col('inchiostro'), posa(0, 0, 0, 3.6, 4.8, 0.4)); c.aggiungi(CUBO, aperta ? col('--magenta') : col('ferro'), aperta ? posa(2.6, 0, 1.3, 0.3, 4.4, 3) : posa(0, 0, 0.3, 3, 4.4, 0.3)); return c.fine(); };
    const [p1, p2] = [pullman(), pullman()], fila = new Group(); fila.add(p1, p2);
    const posto = furgone(); const blocco = new Group(), tr = transenne(5); blocco.add(tr, posto); sullaVia(tr, VIE.strada_cinderwick!, 0.74); sullaVia(posto, VIE.strada_cinderwick!, 0.8, 0, true);
    const chiuso = transenne(4); sullaVia(chiuso, INCROCIO, 0.5);
    const rin = new Group(), r1 = furgone(), r2 = furgone(); r1.position.set(13, 0.15, 42); r1.rotation.y = 2.8; r2.position.set(22, 0.15, 38); r2.rotation.y = 2.6; rin.add(r1, r2);
    const camion = mezzo({ l: 9.5, h: 4.1, w: 3.4, corpo: col('camion'), fascia: giallo, muso: 1.8 }); sullaVia(camion, VIE.strada_cinderwick!, 0.77); this.#lampeggiante(camion, 2, 5);
    const guida = furgone(); sullaVia(guida, VIE.strada_cinderwick!, 0.88);
    sullaVia(ambulanza, VIE.strada_larkspire!, 0.5, -1.5);
    this.#pezzi = { pullman: fila, blocco, chiuso, rinforzi: rin, guida, camion, ambulanza, gelati: metti(gelati, 7, 40, 0.3), tram: metti(tram, 1, 53, 0.06), troupe: servizio,
      bancarella: metti(banco.fine(), -29, 47, 0.5), capo: metti(capo.fine(), -22.6, 0), forzata: metti(porta(true), -13.5, 29.2, -0.12), chiusa: metti(porta(false), -13.5, 29.2, -0.12), striscione: striscione() };
    for (const [id, s] of Object.entries(this.spiazzi)) if (s.furgone) { const g = furgone(); g.position.set(s.furgone[0], 0.15, s.furgone[1]); g.rotation.y = s.furgone[2]; this.#furgoni[id] = g; }
    for (const [id, s] of Object.entries(this.spiazzi)) { const g = mezzoSoccorso(), v = Math.sign(s.x) || 1; g.position.set(s.x - v * 13, 0.15, s.z - 1); g.rotation.y = v > 0 ? 0.4 : 2.7; g.visible = false; this.#soccorsi[id] = g; } // PO-183
    for (const [id, s] of Object.entries(this.spiazzi)) { const g = cane(); g.position.set(s.x + Math.sin(s.giro) * 4.6 + 0.9, s.y, s.z + Math.cos(s.giro) * 4.6); g.rotation.y = s.giro - Math.PI / 2; g.visible = false; this.#cani[id] = g; } // PO-184
    for (const [id, s] of Object.entries(this.spiazzi)) { const g = mezzo({ l: 5, h: 2.3, w: 2.6, corpo: bianco, fascia: col('--ciano'), muso: 1.4 }), v = Math.sign(s.x) || 1; this.#lampeggiante(g, 0.2, 2.8); g.position.set(s.x - v * 12, 0.15, s.z - 1); g.rotation.y = v > 0 ? 0.4 : 2.7; g.visible = false; this.#auto[id] = g; } // PO-186
    this.gruppo.add(...Object.values(this.#pezzi), ...Object.values(this.#furgoni), ...Object.values(this.#soccorsi), ...Object.values(this.#cani), ...Object.values(this.#auto), this.unita.gente, this.comparse.gente, ...Object.values(this.#segnali)); this.#segnali.capo.position.set(-23, 5.7, 0); this.#segnali.tribuna.position.set(0, 14.7, -21.4);
  }
  #lampeggiante(g: Group, x: number, y: number) {
    for (const s of [-1, 1]) { const l = new Mesh(new CylinderGeometry(0.42, 0.42, 0.6, 8), new MeshBasicMaterial({ color: col('lampeggiante') })); l.position.set(x, y, s * 0.8); g.add(l); this.#lampi.push(l); }
  }

  /** PO-210: lo spazio a terra di quello che c'è adesso, da fermo: chi arriva guidando conta già dove si ferma */
  get ingombri(): Ingombro[] { return [...this.#qui.values()].flat(); }
  readonly #qui = new Map<string, Ingombro[]>(); readonly #posati = new Map<Object3D, Ingombro[]>();
  #segna(nome: string, o: Object3D, si: boolean, mobile = false) { if (!si) { this.#qui.delete(nome); return; } let x = mobile ? undefined : this.#posati.get(o); if (!x) { x = ingombriDi(o); this.#posati.set(o, x); } this.#qui.set(nome, x); }
  get vivi() { return this.#passi.vivi || this.#arrivi.vivi; }
  /** Fa comparire o sparire un pezzo: di colpo, oppure arrivando e andando via (PO-178). */
  #mostra(o: Group | Mesh, nome: string, si: boolean, racconta: boolean, passi = this.#passi) {
    if (o.visible === si || !racconta) { o.visible = si; return; }
    const parti = ['pullman', 'rinforzi', 'blocco', 'troupe'].includes(nome) ? o.children : [o]; o.visible = true;
    parti.forEach((x, i) => { const modo: Modo = FERMI.has(nome) || (nome === 'blocco' && i === 0) || (nome === 'troupe' && i > 0) ? 'cosa' : 'mezzo'; if (si) passi.entra(x, modo, i * 0.2); else passi.esce(x, modo, () => { o.visible = false; }); });
  }

  scena(s: Scena3D, momento: number, racconta = false, ostacoli: readonly Ingombro[] = []) {
    this.#passi.finisci(); this.#segnali.capo.visible = s.capo; this.#segnali.tribuna.visible = s.tribuna;
    const p = this.#pezzi, [pa, pb] = (p.pullman as Group).children as [Group, Group], erano = p.pullman!.visible ? [pa.position.clone(), pb.position.clone()] : null, si = (k: string, v: boolean) => { if (k !== 'pullman') { this.#segna(k, p[k]!, v); this.#mostra(p[k]!, k, v, racconta); } };
    si('pullman', !!s.pullman); si('blocco', s.corteo === 'fermo' && !s.rifiuti); si('guida', s.corteo === 'scortato'); si('chiuso', s.incrocio === 'chiuso'); si('rinforzi', s.rinforzi);
    si('camion', s.rifiuti); si('ambulanza', s.ambulanza); si('gelati', s.gelati); si('tram', s.tram); si('troupe', s.troupe); si('bancarella', s.bancarella); si('capo', s.capo);
    si('forzata', s.porta === 'forzata'); si('chiusa', s.porta === 'chiusa'); si('striscione', s.striscione);
    const [a, b] = (p.pullman as Group).children as [Group, Group], via = VIE.strada_larkspire!;
    if (s.pullman === 'tornelli') { a.position.set(19, 0.15, 44); a.rotation.y = 0.35; b.position.set(17, 0.15, 38.5); b.rotation.y = 0.3; }
    else if (s.pullman) { const [u, v] = s.pullman === 'lontani' ? [0.2, 0.33] : [0.62, 0.77]; sullaVia(a, via, u, 1.2); sullaVia(b, via, v, 1.2); }
    this.#segna('pullman', p.pullman!, !!s.pullman, true);
    if (racconta && s.pullman && erano) { this.#passi.sposta(a, erano[0]!.x, erano[0]!.z); this.#passi.sposta(b, erano[1]!.x, erano[1]!.z); } else this.#mostra(p.pullman!, 'pullman', !!s.pullman, racconta);
    // Comparse: gente sul piazzale e chi fa la scena
    const xs: Parameters<Gruppo['metti']>[0] = [], n = [0, 18, 44, 84][s.piazzale] ?? 18;
    for (let i = 0; i < n; i++) { const g = i * 2.39996, q = 3 + Math.sqrt(i) * 1.75; xs.push({ x: Math.cos(g) * q * 1.25, z: 39 + Math.sin(g) * q * 0.55, h: STATURA.gente, colore: this.#neutri[i % 3]!, giro: momento === 3 ? 0 : Math.PI, salto: 0.05 }); }
    if (s.porta === 'forzata') for (let i = 0; i < 9; i++) xs.push({ x: -13.5 + ((i % 3) - 1) * 0.9, z: 31 + i * 0.95, h: STATURA.gente, colore: this.#neutri[i % 3]!, giro: Math.PI, salto: 0.14 });
    if (s.porta === 'chiusa') for (const d of [-1.4, 1.4]) xs.push({ x: -13.5 + d, z: 31, h: STATURA.divisa, divisa: true, colore: this.#gilet });
    if (s.capo) xs.push({ x: -23, y: 2.6, z: 0, h: STATURA.divisa, colore: col('inchiostro'), giro: Math.PI / 2, salto: 0.05, uomo: true });
    if (s.tribuna) xs.push({ x: 0, y: 11.6, z: -21.4, h: STATURA.divisa, colore: this.club.dx.primario, giro: 0, uomo: true });
    if (s.troupe) xs.push(...this.#troupe);
    if (s.bancarella) xs.push({ x: -29.6, z: 49.4, h: STATURA.gente, colore: this.club.sx.primario, giro: 0.4 });
    if (s.gelati) for (let i = 0; i < 12; i++) xs.push({ x: 6.6 - i * 1.15, z: 42.6 + (i % 2) * 0.4, h: STATURA.gente, colore: this.#neutri[i % 3]!, giro: Math.PI / 2 });
    if (s.incrocio) { const fin = s.incrocio === 'chiuso' ? 0.42 : s.incrocio === 'contatto' ? 0.97 : 0.62; for (let i = 0; i < 26; i++) { const u = fin - i * 0.017, q = INCROCIO.getPointAt(Math.max(0.02, u)); xs.push({ x: q.x, z: q.z + ((i * 7) % 5) - 2, h: STATURA.gente, colore: i % 4 ? this.club.sx.primario : this.club.sx.secondario, giro: Math.PI / 2, salto: 0.15 }); } }
    if (s.api && s.api !== 'ammainato') { const [x, y, z] = posto(1, Math.PI + 0.06); xs.push({ x, y, z, h: STATURA.gente, colore: this.club.sx.primario, giro: Math.PI / 2, salto: 0.06, bandiera: { club: this.club.sx, grande: 1.8 } }); } // il bandierone lo tiene uno in curva
    if (!spento('C210I01')) sistema(xs.filter((q) => !q.y), [...ostacoli, ...this.ingombri]);
    this.comparse.metti(xs, racconta);
  }

  /** Le unità schierate: squadre in divisa, steward col gilet, il mediatore da solo più avanti. */
  schiera(d: Disposizione | null | undefined, /** chi arriva e chi parte si vede */ vivo = false) {
    this.#arrivi.finisci();
    const xs: Parameters<Gruppo['metti']>[0] = [];
    for (const [id, s] of Object.entries(this.spiazzi)) {
      const n = (r: string) => d?.[r]?.[id] ?? 0, fila: Color[] = [...Array<Color>(n('squadre') * 3).fill(this.#divisa), ...Array<Color>(n('steward') * 3).fill(this.#gilet)];
      if (this.#furgoni[id]) this.#segna(`furgone@${id}`, this.#furgoni[id]!, n('squadre') > 0); if (this.#soccorsi[id]) this.#segna(`ambulanza@${id}`, this.#soccorsi[id]!, n('soccorso') > 0); if (this.#auto[id]) this.#segna(`auto@${id}`, this.#auto[id]!, n('municipale') > 0);
      if (this.#furgoni[id]) this.#mostra(this.#furgoni[id]!, 'furgone', n('squadre') > 0, vivo, this.#arrivi);
      if (this.#soccorsi[id]) this.#mostra(this.#soccorsi[id]!, 'ambulanza', n('soccorso') > 0, vivo, this.#arrivi);
      const righe = Math.ceil(fila.length / 9);
      fila.forEach((colore, i) => { const r = Math.floor(i / 9), k = (i % 9) - (Math.min(9, fila.length - r * 9) - 1) / 2; xs.push({ x: s.x + s.dx * k + Math.sin(s.giro) * r * -1.8, y: s.y, z: s.z + s.dz * k + (righe > 1 ? Math.cos(s.giro) * r * 1.8 : 0), h: STATURA.divisa, divisa: true, colore, giro: s.giro }); });
      if (this.#cani[id]) this.#cani[id]!.visible = n('cinofili') > 0;
      if (n('cinofili')) xs.push({ x: s.x + Math.sin(s.giro) * 4.6 - 0.6, y: s.y, z: s.z + Math.cos(s.giro) * 4.6, h: STATURA.divisa, divisa: true, colore: this.#divisa, giro: s.giro });
      if (this.#auto[id]) this.#mostra(this.#auto[id]!, 'auto', n('municipale') > 0, vivo, this.#arrivi);
      if (n('municipale')) for (const l of [-1, 1]) xs.push({ x: s.x + Math.sin(s.giro) * 4.6 + l * 1.1, y: s.y, z: s.z + Math.cos(s.giro) * 4.6, h: STATURA.divisa, divisa: true, colore: col('--bianco'), giro: s.giro });
      if (n('mediatore')) xs.push({ x: s.x + Math.sin(s.giro) * 2.6, y: s.y, z: s.z + Math.cos(s.giro) * 2.6 + 1, h: STATURA.divisa, colore: col('--ciano'), giro: s.giro });
    }
    this.unita.metti(xs, vivo);
  }
  muovi(t: number, dt = 0) { this.#passi.muovi(dt); this.#arrivi.muovi(dt); this.unita.muovi(dt); this.comparse.muovi(dt); for (const x of Object.values(this.#segnali)) x.scale.setScalar(1 + 0.12 * Math.sin(t * 4)); this.#lampi.forEach((l, i) => { l.scale.setScalar(Math.sin(t * 9 + i * Math.PI) > 0 ? 1.25 : 0.55); }); }
}


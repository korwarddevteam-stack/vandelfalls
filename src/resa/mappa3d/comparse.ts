// Scena 3D (PO-171, D-290): le cose che una chiamata porta in scena nel suo settore. La regia le nomina con parole brevi
// («fila:osp:30», «furgone», «transenne»); qui diventano gente, mezzi e oggetti, sempre attorno al posto del settore.
import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, Vector2, type Color, type ShaderMaterial } from 'three';
import { spento } from '../../interruttori.ts';
import { attrezzi, segnale, sullaVia, transenne, troupe } from './attori.ts';
import { CONO, CUBO, TETTO, TUBO } from './citta3d.ts';
import { Fumo } from './fumo3d.ts';
import { Gruppo, type Persona } from './gente3d.ts';
import { mezzo } from './mezzi3d.ts';
import { dentro, ingombriDi, sistema, type Ingombro } from './ingombri.ts';
import { aloni, palla, RICETTE, SCRITTE, telo } from './oggetti3d.ts';
import { Passaggi } from './passaggi.ts';
import { col, Costruttore, libera, posa } from './materiali.ts';
import type { Pianta, Posto } from './pianta.ts';
import { scegliPorta } from './portabandiera.ts';
import { STATURA } from './statura.ts';
import { posto, type ClubDueColori } from './stadio3d.ts';

export type Cose = Record<string, string[]>;
interface Ctx { p: Posto; arg: string; n: number; colori: ClubDueColori; k: (n: string) => Color; persone: Messa[]; g: Group; fumi: Fumo[]; lampi: Mesh[]; /** dal posto (x a destra, z avanti) alla scena */ q: (x: number, z: number) => { x: number; y: number; z: number; giro: number }; posto: (tipo: 'gente' | 'mezzo' | 'cosa') => [number, number]; via: Pianta['vie'][string] | undefined; divisa: boolean; /** chi sventola che cosa: si decide a gente sistemata */ bandiere: { club: ClubDueColori; n: number; grande: number }[]; /** da fare quando la gente del posto è sistemata */ dopo: ((qui: Messa[]) => void)[] }
/** Una persona messa in scena da una chiamata; il segnale sopra la testa la segue. */
type Messa = Persona & { segno?: Group; tifoso?: boolean }

const metti = (c: Ctx, o: Group | Mesh, x: number, z: number, giro = 0) => { const a = c.q(x, z); o.position.set(a.x, a.y, a.z); o.rotation.y = a.giro + giro; c.g.add(o); };
const uno = (c: Ctx, x: number, z: number, colore: Color, h: number = STATURA.gente, giro = 0, salto = 0.04, divisa = false) => { const a = c.q(x, z); c.persone.push({ x: a.x, y: a.y, z: a.z, h, colore, giro: a.giro + giro, salto, divisa }); };
const tinta = (c: Ctx, i: number) => (i % 4 ? c.colori.primario : c.colori.secondario);
const mucchio = (c: Ctx, n: number, cx: number, cz: number, salto = 0.08, stretto = 1) => { for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt(i + 0.4) * 0.82 * stretto; uno(c, cx + Math.cos(a) * r * 1.35, cz + Math.sin(a) * r * 0.8, tinta(c, i), 1.9 + (i % 3) * 0.1, a, salto); } };
/** A che punto della sua strada sta il settore (0-1). */
const vicino = (c: Ctx) => { let u = 0.7, d = Infinity; for (let i = 20; i <= 96; i += 2) { const q = c.via!.getPointAt(i / 100), k = Math.hypot(q.x - c.p.x, q.z - c.p.z); if (k < d) { d = k; u = i / 100; } } return Math.min(0.9, u); };
const veicolo = (c: Ctx, o: Parameters<typeof mezzo>[0], lampi: [number, number] | null = null, traverso = false) => {
  const g = mezzo(o); if (lampi) for (const s of [-1, 1]) { const l = new Mesh(new CylinderGeometry(0.42, 0.42, 0.6, 8), new MeshBasicMaterial({ color: c.k('lampeggiante') })); l.position.set(lampi[0], lampi[1], s * 0.8); g.add(l); c.lampi.push(l); }
  const [x, z] = c.posto('mezzo'); if (c.via) { sullaVia(g, c.via, Math.max(0.12, Math.min(0.96, vicino(c) + x * 0.012)), z > 9 ? 2.6 : -2, traverso); c.g.add(g); } else metti(c, g, x, z, traverso ? Math.PI / 2 : x > 0 ? Math.PI + 0.25 : -0.2);
  return g;
};
const oggetto = (c: Ctx, fai: (b: Costruttore) => void, giro = 0) => { const b = new Costruttore(); fai(b); const [x, z] = c.posto('cosa'); metti(c, b.fine(), x, z, giro); return [x, z] as const; };
const fumo = (c: Ctx, colore: Color, o: { n?: number; lato?: number; sale?: number; largo?: number; /** banco basso, senza contorno */ morbido?: boolean } = {}) => {
  const [x, z] = c.p.alto ? [0, 0] : c.posto('cosa'), a = c.q(x, z), dove: [number, number, number] = c.p.alto ? [c.p.x * 0.9, 6, c.p.z] : [a.x, 0.6, a.z];
  const f = new Fumo([{ dove, largo: o.largo ?? 2, sale: o.sale ?? 13, lato: o.lato ?? 5.4, n: o.n ?? 26, colore, vento: 0.3 }], 11, o.morbido); if (o.morbido && !c.p.alto) { const m = f.punti.material as ShaderMaterial; m.depthTest = false; m.uniforms.uVelo!.value = 0.5; } /* rasoterra gli sbuffi si tagliavano dritti contro il suolo */ c.fumi.push(f); c.g.add(f.punti);
};
/** Un punto fra la gente sugli spalti: «lato» in metri lungo la fila, fila 0 la più bassa. */
const sugliSpalti = (c: Ctx, lato: number, fila: number) => { const centro = c.p.lato === 'sx' ? Math.PI : c.p.lato === 'dx' ? 0 : -Math.PI / 2, [x, y, z] = posto(fila, centro + lato * (c.p.lato === 'fondo' ? 0.036 : 0.05)); return { x, y, z }; };

const TINTE_FUMO: Record<string, string> = { rosso: 'fumo-rosso', arancio: '--mappa-corteo-1', grigio: 'fumo-chiaro', blu: '--ciano', viola: 'cielo-alto-1', verde: 'erba', giallo: '--giallo', nero: 'cemento-scuro' };

/** Il vocabolario: nome → che cosa compare. «n» ha un valore di partenza suo se la regia non lo scrive. */
/** In mano a chi è lì: gente presa qua e là, davanti alla spalla. Se non c'è nessuno, i posti dati. */
const inMano = (qui: Messa[], n: number, alto: number, avanti: number, senza: (i: number) => { x: number; y: number; z: number }) => { const xs = qui.filter((p) => !p.divisa && !p.bandiera), k = Math.min(n, xs.length); return k < 3 ? Array.from({ length: n }, (_, i) => senza(i)) : Array.from({ length: k }, (_, i) => { const p = xs[Math.floor(((i + 0.5) * xs.length) / k)]!, g = p.giro ?? 0; return { x: p.x + (Math.sin(g) * avanti + Math.cos(g) * 0.2) * p.h, y: (p.y ?? 0.15) + p.h * alto, z: p.z + (Math.cos(g) * avanti - Math.sin(g) * 0.2) * p.h }; }); };
export const COSE: Record<string, (c: Ctx) => void> = {
  // gente (arg: club o «n» per gente qualunque)
  gente: (c) => { const [x, z] = c.posto('gente'); mucchio(c, c.n || 16, x, z); },
  folla: (c) => { const [x, z] = c.posto('gente'); mucchio(c, c.n || 44, x * 0.4, z, 0.1); },
  festa: (c) => { const [x, z] = c.posto('gente'); mucchio(c, c.n || 26, x * 0.6, z, 0.5); },
  fila: (c) => { const [, z] = c.posto('gente'), n = c.n || 18; for (let i = 0; i < n; i++) uno(c, 10 - (i % 14) * 1.25, z + Math.floor(i / 14) * 1.5 + (i % 2) * 0.25, tinta(c, i), STATURA.gente, -Math.PI / 2); },
  lite: (c) => { const [x, z] = c.posto('gente'); mucchio(c, 9, x - 3.6, z, 0.3); const suoi = c.colori; c.colori = { primario: c.k('--mappa-folla-1'), secondario: c.k('--mappa-folla-3') }; mucchio(c, 9, x + 3.6, z, 0.3); c.colori = suoi; },
  sparsi: (c) => { const n = c.n || 14; for (let i = 0; i < n; i++) uno(c, Math.cos(i * 2.4) * (4 + (i % 5) * 1.9), 5 + Math.sin(i * 2.4) * (2 + (i % 4) * 1.3), tinta(c, i), STATURA.gente, i); },
  polizia: (c) => { const [x, z] = c.posto('gente'); for (let i = 0; i < (c.n || 6); i++) uno(c, x - 3.5 + i * 1.4, z + 2.4, c.k('divisa'), STATURA.divisa, 0, 0.04, true); },
  steward: (c) => { const [x, z] = c.posto('gente'); for (let i = 0; i < (c.n || 6); i++) uno(c, x - 3.5 + i * 1.4, z + 1.8, c.k('gilet'), STATURA.divisa, 0, 0.04, true); },
  tizio: (c) => { const [x, z] = c.posto('cosa'); uno(c, x, z + 2, c.arg ? c.colori.primario : c.k('--magenta'), STATURA.divisa, 0, 0.1); const s = segnale(); metti(c, s, x, z + 2); s.position.y += STATURA.divisa + 1.2; c.persone.at(-1)!.segno = s; },
  bimbo: (c) => { const [x, z] = c.posto('cosa'); uno(c, x, z + 2.4, c.k('--giallo'), STATURA.bimbo, 0, 0.2); uno(c, x + 1.3, z + 2.2, c.k('gilet'), STATURA.divisa, 0, 0.04, true); },
  troupe: (c) => { const [x, z] = c.posto('cosa'); for (const p of troupe(0, 0, c.k)) { const a = c.q(x + p.x, z + 3.4 + p.z); c.persone.push({ ...p, x: a.x, y: a.y, z: a.z, giro: a.giro + p.giro! }); } const [voce, cine] = c.persone.slice(-2) as [Messa, Messa]; c.dopo.push(() => { c.g.add(...attrezzi(voce, cine, c.k, c.colori)); }); },
  banda: (c) => { const [x, z] = c.posto('gente'); for (let i = 0; i < 12; i++) uno(c, x - 4 + (i % 4) * 2.4, z + Math.floor(i / 4) * 1.7, tinta(c, i + 1), STATURA.gente, 0, 0.3); oggetto(c, (b) => RICETTE.tamburo(b, c.k, c.colori)); },
  // mezzi
  furgone: (c) => { for (let i = 0; i < Math.min(3, c.n || 1); i++) veicolo(c, { l: 7.5, h: 3.3, w: 3.1, corpo: c.k('mezzo'), fascia: c.k('--giallo'), muso: 1.6 }, [1, 4]); },
  grigio: (c) => { veicolo(c, { l: 7, h: 3.4, w: 3, corpo: c.k('cemento-scuro'), fascia: c.k('ferro'), muso: 1.5 }); },
  pullman: (c) => { for (let i = 0; i < Math.min(3, c.n || 2); i++) veicolo(c, { l: 12, h: 3.9, w: 3.4, corpo: c.colori.primario, fascia: c.colori.secondario, finestrini: true }); },
  pulmini: (c) => { for (let i = 0; i < Math.min(5, c.n || 4); i++) veicolo(c, { l: 5.4, h: 3, w: 2.7, corpo: c.colori.primario, fascia: c.colori.secondario, muso: 0.9 }); },
  auto: (c) => { const t = ['mattone-1', 'gelati', '--mappa-folla-2', 'camion']; for (let i = 0; i < Math.min(4, c.n || 3); i++) veicolo(c, { l: 4.4, h: 1.9, w: 2.2, corpo: c.k(t[i]!), fascia: c.k('inchiostro'), muso: 1 }); },
  camion: (c) => { veicolo(c, { l: 9.5, h: 4.1, w: 3.4, corpo: c.k('camion'), fascia: c.k('--giallo'), muso: 1.8 }); },
  carro: (c) => { veicolo(c, { l: 8, h: 1.9, w: 3, corpo: c.k('--giallo'), fascia: c.k('inchiostro'), muso: 2 }, [2, 3]); },
  ambulanza: (c) => { veicolo(c, { l: 7, h: 3.4, w: 3.1, corpo: c.k('mezzo-bianco'), fascia: c.k('--magenta'), muso: 1.5 }, [0.5, 4.1]); },
  pompieri: (c) => { veicolo(c, { l: 9, h: 3.7, w: 3.3, corpo: c.k('--mappa-transenna'), fascia: c.k('--bianco'), muso: 1.9 }, [2, 4.5]); },
  navetta: (c) => { veicolo(c, { l: 9, h: 3.6, w: 3.2, corpo: c.k('--ciano'), fascia: c.k('--bianco'), finestrini: true }); },
  tram: (c) => { veicolo(c, { l: 17, h: 4.1, w: 3.5, corpo: c.k('tram'), fascia: c.k('--bianco'), finestrini: true }); },
  scura: (c) => { veicolo(c, { l: 4.8, h: 1.9, w: 2.3, corpo: c.k('inchiostro'), fascia: c.k('ferro'), muso: 1.1 }); },
  treno: (c) => { const g = new Group(); for (let i = 0; i < 2; i++) { const v = mezzo({ l: 15, h: 4.2, w: 3.4, corpo: c.colori.primario, fascia: c.k('--bianco'), finestrini: true }); v.position.x = -8 + i * 15.6; g.add(v); } metti(c, g, 0, 1.2); },
  // oggetti
  transenne: (c) => { const g = transenne(c.n || 5); if (c.via) { sullaVia(g, c.via, vicino(c) + 0.03); g.rotation.y += c.p.x > 0 ? -0.6 : 0.6; c.g.add(g); } else metti(c, g, 0, 10, Math.PI / 2); },
  banco: (c) => { oggetto(c, (b) => { b.aggiungi(CUBO, c.k('legno'), posa(0, 0, 0, 4.4, 1.5, 1.8)).aggiungi(TETTO, c.arg ? c.colori.primario : c.k('--ciano'), posa(0, 3.8, 0, 5.2, 1.4, 3)); for (const x of [-2.1, 2.1]) b.aggiungi(CUBO, c.k('legno'), posa(x, 0, -0.7, 0.25, 3.9, 0.25), 0.08); for (let i = 0; i < 5; i++) b.aggiungi(CUBO, i % 2 ? c.k('--giallo') : c.k('--magenta'), posa(-1.6 + i * 0.8, 1.5, 0.3, 0.55, 0.35, 1.1), 0.06); }); },
  casse: (c) => { oggetto(c, (b) => RICETTE.casse(b, c.k, c.colori)); },
  striscione: (c) => { const g = new Group(), b = new Costruttore(); for (const x of [-4.5, 4.5]) b.aggiungi(CUBO, c.k('legno'), posa(x, 0, -0.05, 0.14, 3.5, 0.14), 0.05); g.add(b.fine(), telo(c.colori, SCRITTE[c.n - 1])); metti(c, g, 0, c.p.alto ? 1 : 4); },
  // PO-209: le bandiere le tiene in mano qualcuno; senza numero, una ogni undici persone. «bandierone»: una sola, enorme
  bandiera: (c) => { c.bandiere.push({ club: c.colori, n: c.n, grande: 1 }); },
  bandierone: (c) => { c.bandiere.push({ club: c.colori, n: 1, grande: 1.75 }); },
  fumo: (c) => { const colore = c.arg ? c.k(TINTE_FUMO[c.arg] ?? 'fumo-chiaro') : c.colori.primario; fumo(c, colore, { n: c.n || 26 }); },
  nebbia: (c) => { fumo(c, c.k('fumo-chiaro'), c.p.alto ? { n: 40, lato: 11, sale: 5, largo: 12, morbido: true } : { n: 34, lato: 14, sale: 4, largo: 13, morbido: true }); },
  polvere: (c) => { fumo(c, c.k('legno'), { n: 16, lato: 4, sale: 5 }); },
  fuoco: (c) => { oggetto(c, (b) => b.aggiungi(CUBO, c.k('camion'), posa(0, 0, 0, 2.6, 1.8, 1.8)).aggiungi(CONO, c.k('--mappa-corteo-1'), posa(-0.5, 1.6, 0, 1.8, 3.4, 1.8)).aggiungi(CONO, c.k('--giallo'), posa(0.5, 1.6, 0.3, 1.4, 2.4, 1.4))); fumo(c, c.k('cemento-scuro'), { n: 18, sale: 16 }); },
  torce: (c) => { const luce = aloni(c.k('fumo-rosso'), c.k('--giallo')); const n = c.n || 5; if (c.p.alto) for (let i = 0; i < n; i++) { const a = sugliSpalti(c, i * 1.9 - n, 4 + ((i * 3) % 4)); c.g.add(luce(a.x, a.y + 2.4, a.z, 2.4)); }
    else c.dopo.push((qui) => { for (const a of inMano(qui, n, 1.2, 0.2, (i) => ({ ...c.q(-5 + i * 2.1, 5.2 + ((i * 7) % 5) * 0.7), y: 2.6 }))) c.g.add(luce(a.x, a.y, a.z, 2.4)); });
    if (c.p.alto) { const f = new Fumo([0, 1, 2].slice(0, Math.ceil((c.n || 5) / 2)).map((i) => ({ dove: [c.p.x * 0.92, 8 + i, c.p.z - 5 + i * 5], largo: 0.7, sale: 8, lato: 2.6, n: 9, colore: c.k('fumo-rosso'), vento: 0.3 })), 13); c.fumi.push(f); c.g.add(f.punti); } },
  telefoni: (c) => { c.dopo.push((qui) => { const luce = aloni(c.k('--ciano'), c.k('--bianco')), b = new Costruttore(), spalti = (i: number) => { const a = sugliSpalti(c, ((i * 5) % 16) * 1.1 - 8, 2 + ((i * 3) % 6)); return { ...a, y: a.y + 2.1 }; }, terra = (i: number) => { const g = i * 2.39996, r = 0.9 + Math.sqrt(i) * 1.05; return { ...c.q(Math.cos(g) * r * 1.35, 6.8 + Math.sin(g) * r * 0.8), y: 2.3 }; };
    for (const a of c.p.alto ? Array.from({ length: 16 }, (_, i) => spalti(i)) : inMano(qui, 16, 0.86, 0.3, terra)) { b.aggiungi(CUBO, c.k('inchiostro'), posa(a.x, a.y, a.z, 0.2, 0.34, 0.06), 0); c.g.add(luce(a.x, a.y + 0.2, a.z, 0.95)); } c.g.add(b.fine(false)); }); },
  laser: (c) => { const a = c.q(0, 0), verso = c.p.x > 0 ? -1 : 1; for (const d of [-3, 1, 4]) { const m = new Mesh(new CylinderGeometry(0.09, 0.09, 40, 4).rotateZ(Math.PI / 2), new MeshBasicMaterial({ color: c.k('--tensione-0') })); m.position.set(c.p.x + verso * 20, 6, a.z + d); m.rotation.z = -0.2 * verso; c.g.add(m); } },
  animali: (c) => { const n = c.n || 1, k = c.arg === 'scuri' && n > 5 ? 0.35 : 0.65; /* piccioni e storni: piccoli */ oggetto(c, (b) => { for (let i = 0; i < n; i++) { const x = (i % 3) * 1.9 - 1.5, z = Math.floor(i / 3) * 1.7, t = c.arg === 'scuri' ? c.k('legno') : c.k('--bianco'); b.aggiungi(CUBO, t, posa(x * k, 0.6 * k, z * k, 1.5 * k, 0.9 * k, 0.8 * k), 0.14).aggiungi(CUBO, t, posa((x + 0.8) * k, 1.3 * k, z * k, 0.6 * k, 0.8 * k, 0.6 * k), 0.12).aggiungi(CONO, c.k('--mappa-corteo-1'), posa((x + 1.2) * k, 1.4 * k, z * k, 0.5 * k, 0.5 * k, 0.5 * k), 0.06); for (const d of [-0.4, 0.4]) b.aggiungi(CUBO, c.k('--mappa-corteo-1'), posa((x + d) * k, 0, z * k, 0.2 * k, 0.7 * k, 0.2 * k), 0); } }); },
  tavolo: (c) => { const [x, z] = oggetto(c, (b) => RICETTE.tavolo(b, c.k, c.colori)); uno(c, x - 0.9, z - 1.2, c.k('divisa'), STATURA.divisa, 0, 0.04, true); uno(c, x + 0.9, z - 1.2, c.colori.primario); },
  acqua: (c) => { const [x, z] = c.posto('cosa'), a = c.q(x, z), k = c.p.alto ? 0.6 : 1, m = new MeshBasicMaterial({ color: c.k('--mappa-acqua'), transparent: true, opacity: 0.55, depthWrite: false }); // una pozza irregolare, non un disco
    const pozza = new Shape(Array.from({ length: 28 }, (_, i) => { const g = (i / 28) * Math.PI * 2, r = (2.5 + 0.5 * Math.sin(g * 3) + 0.3 * Math.sin(g * 5 + 1)) * k; return new Vector2(Math.cos(g) * r, Math.sin(g) * r * 0.7); })), o = new Mesh(new ShapeGeometry(pozza).rotateX(-Math.PI / 2), m); o.position.set(a.x, 0.34, a.z); c.g.add(o); fumo(c, c.k('--bianco'), { n: 14, lato: 0.9, sale: 3.6, largo: 0.4 }); },
  palloncini: (c) => { const f = new Fumo([{ dove: [c.p.x * 0.6, 4, c.p.z], largo: 7, sale: 16, lato: 1.7, n: 40, colore: c.k('--magenta'), vento: 0.4 }], 21, false, true); c.fumi.push(f); c.g.add(f.punti); },
  cartello: (c) => { oggetto(c, (b) => RICETTE.cartello(b, c.k, c.colori)); },
  mucchio: (c) => { oggetto(c, (b) => RICETTE.mucchio(b, c.k, c.colori)); },
  barca: (c) => { oggetto(c, (b) => b.aggiungi(CUBO, c.k('mezzo-bianco'), posa(0, 0.2, 0, 8, 1.6, 3)).aggiungi(TETTO, c.k('--ciano'), posa(-0.8, 1.8, 0, 5, 1.3, 3.2)).aggiungi(CUBO, c.k('legno'), posa(3, 1.8, 0, 0.3, 3.4, 0.3), 0.08), 0.35); },
  palco: (c) => { oggetto(c, (b) => { b.aggiungi(CUBO, c.k('legno'), posa(0, 0, -2, 10, 1.4, 5)).aggiungi(CUBO, c.k('--magenta'), posa(0, 6.6, -2.4, 10.6, 0.8, 4)); for (const x of [-4.8, 4.8]) b.aggiungi(CUBO, c.k('ferro'), posa(x, 1.4, -4, 0.4, 5.4, 0.4), 0.08).aggiungi(CUBO, c.k('inchiostro'), posa(x, 1.4, -0.6, 1.7, 2.8, 1.5)); }); },
  gonfiabile: (c) => { oggetto(c, (b) => RICETTE.pupazzo(b, c.k, c.colori)); },
  mascotte: (c) => { if (!c.p.alto) { oggetto(c, (b) => RICETTE.mascotte(b, c.k, c.colori)); return; } const b = new Costruttore(); RICETTE.mascotte(b, c.k, c.colori); const g = b.fine(), a = sugliSpalti(c, -4, 0); g.position.set(a.x, a.y, a.z); g.rotation.y = Math.atan2(-a.x, -a.z); c.g.add(g); },
  ombrellone: (c) => { const b = new Costruttore(); RICETTE.ombrellone(b, c.k, c.colori); const g = b.fine(), a = c.p.alto ? sugliSpalti(c, -2, 4) : c.q(-3.4, 3.6); g.position.set(a.x, a.y, a.z); c.g.add(g); },
  pallone: (c) => { const g = palla(0.4), a = c.p.alto ? sugliSpalti(c, 0, 3) : c.q(0, 6.5); g.position.set(a.x, a.y + 3.4, a.z); c.g.add(g); }, // passa di mano in mano, sopra le teste
  pallonegrande: (c) => { const r = 1.7, g = palla(r, c.colori), a = c.p.alto ? { x: Math.sign(c.p.x || 1) * 14, y: 0.3, z: 3.5 } : c.q(-1.5, 5.6); g.position.set(a.x, a.y + r + (c.p.alto ? 0 : 1.9), a.z); g.rotation.set(0.5, 0.4, 0.3); c.g.add(g); },
  coriandoli: (c) => { const alto = c.p.alto ? 17 : 6; const f = new Fumo(['--magenta', '--giallo', '--ciano', '--bianco'].map((t) => ({ dove: [c.p.x * (c.p.alto ? 0.95 : 1), alto, c.p.z + (c.p.alto ? 0 : 6)] as [number, number, number], largo: c.p.alto ? 7 : 4, sale: c.p.alto ? -10 : -5, lato: 0.75, n: 60, colore: c.k(t), vento: 0.1 })), 23, false, true); c.fumi.push(f); c.g.add(f.punti); },
};

const FILE = { gente: [[0, 6.5], [-6, 7.5], [6, 7.5], [0, 10]], mezzo: [[-7.5, 8.5], [6.5, 8.5], [-1, 12], [9, 12], [-10, 12]], cosa: [[-3.4, 3.6], [4.2, 3.6], [0, 5.4], [-7.4, 3.8], [8, 4]] } as const;

/** Chi può avere una bandiera in mano. */
const FOLLA = new Set(['gente', 'folla', 'festa', 'fila', 'sparsi', 'lite']);
interface Radunati { da: number; a: number; bandiere: Ctx['bandiere']; dopo: Ctx['dopo']; q: Ctx['q'] }
/** Quello che entra ed esce guidando; il resto spunta e si ritira sul posto. */
const MEZZI = new Set(['furgone', 'grigio', 'pullman', 'pulmini', 'auto', 'camion', 'carro', 'ambulanza', 'pompieri', 'navetta', 'tram', 'scura', 'treno']);
interface Pezzo { nome: string; g: Group; fumi: Fumo[]; lampi: Mesh[] }

export class Comparse {
  readonly gruppo = new Group(); readonly gente = new Gruppo(420, 40); readonly pianta: Pianta; readonly club: Record<string, ClubDueColori>;
  #pezzi = new Map<string, Pezzo>(); #uscenti = new Set<Pezzo>(); #passi = new Passaggi(); #velo: { f: Fumo; verso: 1 | -1 }[] = [];
  constructor(pianta: Pianta, club: Record<string, ClubDueColori>) { this.pianta = pianta; this.club = club; this.gruppo.add(this.gente.gente); }
  get #tutti() { return [...this.#pezzi.values(), ...this.#uscenti]; }
  get fumi() { return this.#tutti.flatMap((x) => x.fumi); }
  /** qualcosa si sta muovendo: le ombre vanno ridisegnate */
  get vive() { return this.#passi.vivi; }
  /** gli ingombri delle cose in scena adesso */ ingombri: Ingombro[] = [];
  #togli(p: Pezzo) { this.#uscenti.delete(p); this.gruppo.remove(p.g); libera(p.g); }
  scena(cose: Cose, /** la scena cambia per una risposta: si vede arrivare e andare via */ racconta = false, /** quello che c'è già in città: la gente non ci sta dentro */ ostacoli: readonly Ingombro[] = []) {
    this.#passi.finisci(); for (const { f } of this.#velo) f.quanto.value = 1; this.#velo = []; for (const p of [...this.#uscenti]) this.#togli(p);
    const prima = this.#pezzi, persone: Messa[] = [], gruppi: Radunati[] = [], neutri: ClubDueColori = { primario: col('--mappa-folla-2'), secondario: col('--mappa-folla-1') }; this.#pezzi = new Map();
    for (const [id, xs] of Object.entries(cose)) {
      const p = this.pianta.posti[id]; if (!p) continue;
      const conta = { gente: 0, mezzo: 0, cosa: 0 }, verso = p.lato === 'sx' ? 1 : -1, fuori = p.alto ? (p.lato === 'fondo' ? [14, 3] : [0, 13]) as [number, number] : undefined, volte = new Map<string, number>(), prima0 = persone.length, bandiere: Ctx['bandiere'] = [], dopo: Ctx['dopo'] = [];
      const q: Ctx['q'] = p.alto && p.lato !== 'fondo' ? (x, z) => ({ x: p.x + verso * (6.5 + z * 0.35), y: 0.3, z: x * 0.95, giro: (verso * Math.PI) / 2 }) : p.alto ? (x, z) => ({ x, y: 0.3, z: -15 + z * 0.3, giro: 0 }) : (x, z) => ({ x: p.x + x, y: 0.15, z: p.z + z, giro: 0 });
      for (const parola of xs) {
        const [nome = '', a = '', b = ''] = parola.split(':'), fai = COSE[nome]; if (!fai) continue;
        const arg = /^\d+$/.test(a) ? '' : a, n = Number(arg ? b : a) || 0, da = persone.length, pezzo: Pezzo = { nome, g: new Group(), fumi: [], lampi: [] };
        const colori = arg === 'n' ? neutri : this.club[arg] ?? this.club[`@${id}`] ?? neutri;
        fai({ p, arg: arg === 'n' ? '' : arg, n, colori, k: col, persone, g: pezzo.g, fumi: pezzo.fumi, lampi: pezzo.lampi, q, via: this.pianta.vie[id], divisa: false, bandiere, dopo,
          posto: (t) => { const f = FILE[t], i = conta[t]++; return [...f[i % f.length]!] as [number, number]; } });
        if (fuori) for (let i = da; i < persone.length; i++) persone[i]!.fuori = fuori;
        if (FOLLA.has(nome)) for (let i = da; i < persone.length; i++) persone[i]!.tifoso = true;
        const volta = volte.get(nome) ?? 0; volte.set(nome, volta + 1); this.#pezzi.set(`${id}|${nome}|${arg}|${volta}`, pezzo); this.gruppo.add(pezzo.g);
      }
      gruppi.push({ da: prima0, a: persone.length, bandiere, dopo, q });
    }
    this.#sistema(persone, gruppi, ostacoli);
    for (const [chiave, p] of this.#pezzi) {
      const era = prima.get(chiave); if (!racconta) continue;
      const solidi = p.g.children.filter((o) => !p.fumi.some((f) => f.punti === o)), prime = era?.g.children.filter((o) => !era.fumi.some((f) => f.punti === o)) ?? [], modo = MEZZI.has(p.nome) ? 'mezzo' : 'cosa';
      solidi.forEach((o, i) => { const c = prime[i]; if (c) this.#passi.sposta(o, c.position.x, c.position.z); else this.#passi.entra(o, modo, i * 0.18); });
      if (!era) for (const f of p.fumi) { f.quanto.value = 0; this.#velo.push({ f, verso: 1 }); }
    }
    for (const [chiave, p] of prima) {
      if (!racconta || this.#pezzi.has(chiave)) { this.#togli(p); continue; }
      this.#uscenti.add(p); const modo = MEZZI.has(p.nome) ? 'mezzo' : 'cosa';
      for (const o of p.g.children) if (!p.fumi.some((f) => f.punti === o)) this.#passi.esce(o, modo, () => { o.visible = false; });
      for (const f of p.fumi) this.#velo.push({ f, verso: -1 });
    }
    this.gente.metti(persone, racconta);
  }
  /** Ultimi ritocchi a gente messa: nessuno dentro un mezzo o un palo, poi le bandiere in mano e quello che si tiene in mano. */
  #sistema(persone: Messa[], gruppi: Radunati[], ostacoli: readonly Ingombro[]) {
    this.ingombri = [...this.#pezzi.values()].flatMap((p) => ingombriDi(p.g)); const tutti = [...ostacoli, ...this.ingombri];
    for (const { da, a, bandiere, dopo, q } of gruppi) {
      const qui = persone.slice(da, a);
      for (const b of bandiere) { const tifosi = qui.filter((p) => p.tifoso).length, manca = Math.max(1, b.n) - tifosi; for (let i = 0; i < manca; i++) { const d = q(-3 + i * 2.4, 4.5), p: Messa = { ...d, h: STATURA.gente, colore: i % 2 ? b.club.secondario : b.club.primario, salto: 0.12, tifoso: true, ...(qui[0]?.fuori ? { fuori: qui[0].fuori } : {}) }; persone.push(p); qui.push(p); } }
      if (!spento('C210I01')) sistema(qui, tutti); for (const p of qui) if (p.segno) { p.segno.position.x = p.x; p.segno.position.z = p.z; }
      for (const b of bandiere) for (const s of scegliPorta(qui, b.n || Math.min(5, Math.max(1, Math.round(qui.filter((p) => p.tifoso).length / 11))), undefined, this.#sventola(qui, b.n, tutti))) { qui[s.i]!.bandiera = { club: b.club, grande: b.grande }; qui[s.i]!.giro = s.giro; }
      for (const f of dopo) f(qui);
    }
  }
  /** Chi può sventolare: un tifoso con le mani libere, meglio se il telo non finisce contro un mezzo o una parete. */
  #sventola(qui: Messa[], n: number, tutti: readonly Ingombro[]): (i: number) => boolean {
    const puo = qui.map((p) => !!p.tifoso && !p.bandiera), largo = qui.map((p, i) => puo[i]! && !tutti.some((o) => dentro(p, o, 1.7))); return (i) => (largo.filter(Boolean).length > Math.max(2, n) ? largo : puo)[i]!;
  }
  muovi(t: number, dt = 0) {
    this.#tutti.flatMap((x) => x.lampi).forEach((l, i) => { l.scale.setScalar(Math.sin(t * 9 + i * Math.PI) > 0 ? 1.25 : 0.55); });
    this.gente.muovi(dt); this.#passi.muovi(dt);
    for (const v of this.#velo) v.f.quanto.value = Math.min(1, Math.max(0, v.f.quanto.value + (v.verso * dt) / 2.4)); // il fumo si dirada, non sparisce
    this.#velo = this.#velo.filter((v) => (v.verso > 0 ? v.f.quanto.value < 1 : v.f.quanto.value > 0));
    if (!this.#passi.vivi) for (const p of [...this.#uscenti]) if (!this.#velo.some((v) => p.fumi.includes(v.f))) this.#togli(p);
  }
}

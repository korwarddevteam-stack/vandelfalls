// Scena 3D (PO-171, D-290): dalla mappa di una missione ai posti nella scena. La città è sempre la stessa (Kiln a sinistra,
// Skyfield a destra, stadio al centro): curve, tribuna, tornelli e piazzale hanno il loro posto, gli altri luoghi vanno al posto
// libero più vicino a dove stavano sulla mappa piatta. Funzione pura.
import { CatmullRomCurve3 } from 'three';
import type { Missione } from '../../logica/tipi.ts';
import { RIPRESE, v, VIE, type Ripresa } from './luoghi.ts';

export type Buca = 'davanti-sx' | 'davanti-dx' | 'dietro-sx' | 'dietro-dx' | 'centro';
export interface Posto { id: string; tipo: string; x: number; y: number; z: number; /** curva o tribuna: il segno sta sugli spalti */ alto: boolean; buca?: Buca; lato?: 'sx' | 'dx' | 'fondo' }
export interface Pianta { id: string; posti: Record<string, Posto>; vie: Record<string, CatmullRomCurve3>; riprese: Record<string, Ripresa>; club: { sx?: string; dx?: string; fondo?: string } }

const BUCHE: Record<Buca, { x: number; z: number; px: number; py: number }> = {
  'davanti-sx': { x: -39, z: 56, px: 14, py: 86 }, 'davanti-dx': { x: 39, z: 56, px: 86, py: 86 },
  'dietro-sx': { x: -49, z: -37, px: 14, py: 20 }, 'dietro-dx': { x: 49, z: -37, px: 86, py: 20 }, centro: { x: 0, z: 39, px: 50, py: 60 },
};
const DIETRO = { 'dietro-sx': [v(-122, -62), v(-88, -46), v(-66, -40), v(-49, -31), v(-38, -21)], 'dietro-dx': [v(122, -62), v(88, -46), v(66, -40), v(49, -31), v(38, -21)] };
const viaDi = (b: Buca) => (b === 'davanti-sx' ? VIE.strada_cinderwick! : b === 'davanti-dx' ? VIE.strada_larkspire! : b === 'centro' ? new CatmullRomCurve3([v(-32, 53), v(-14, 47), v(14, 47), v(32, 53)]) : new CatmullRomCurve3(DIETRO[b]));
const VISTA: Record<Buca, Ripresa> = {
  'davanti-sx': RIPRESE.strada_cinderwick, 'davanti-dx': RIPRESE.strada_larkspire, centro: RIPRESE.piazzale,
  'dietro-sx': { centro: [-49, 2.5, -33], raggio: 15.5, az: -0.45, el: 0.5 }, 'dietro-dx': { centro: [49, 2.5, -33], raggio: 15.5, az: 0.45, el: 0.5 },
};

/** Tutti i modi di dare n buche a n luoghi: al massimo 5! = 120. */
function* permuta<T>(xs: T[], n: number): Generator<T[]> {
  if (!n) { yield []; return; }
  for (let i = 0; i < xs.length; i++) for (const resto of permuta([...xs.slice(0, i), ...xs.slice(i + 1)], n - 1)) yield [xs[i]!, ...resto];
}

export function piantaDi(m: Missione): Pianta {
  const settori = m.mappa.settori.map((s) => ({ ...s, pos: s.pos ?? { x: 50, y: 50 } })), posti: Record<string, Posto> = {}, riprese: Record<string, Ripresa> = {}, vie: Pianta['vie'] = {}, club: Pianta['club'] = {};
  const metti = (id: string, tipo: string, x: number, y: number, z: number, altro: Partial<Posto>, r: Ripresa) => { posti[id] = { id, tipo, x, y, z, alto: false, ...altro }; riprese[id] = r; };
  // Curve: quella più a sinistra sulla mappa piatta sta a sinistra; con tre, quella di mezzo è il settore in fondo
  const curve = settori.filter((s) => s.tipo === 'curva').sort((a, b) => a.pos.x - b.pos.x);
  curve.forEach((s, i) => {
    const lato = curve.length === 1 ? (s.pos.x < 50 ? 'sx' : 'dx') : i === 0 ? 'sx' : i === curve.length - 1 ? 'dx' : 'fondo'; club[lato] = s.club;
    if (lato === 'fondo') metti(s.id, s.tipo, 0, 9, -19, { alto: true, lato }, RIPRESE.tribuna);
    else metti(s.id, s.tipo, lato === 'sx' ? -30 : 30, 9, 2, { alto: true, lato }, lato === 'sx' ? RIPRESE.curva_cinderwick : RIPRESE.curva_larkspire);
  });
  const ospiti = m.partita?.ospiti, casa = m.partita?.casa; // la curva che non è un settore ha comunque i suoi colori
  if (!club.sx) club.sx = club.dx === casa ? ospiti : casa; if (!club.dx) club.dx = club.sx === ospiti ? casa : ospiti;
  const haPiazzale = settori.some((s) => s.id === 'piazzale'), liberi = settori.filter((s) => {
    if (s.tipo === 'curva') return false;
    if (s.id === 'piazzale') { metti(s.id, s.tipo, 0, 0, 38, { buca: 'centro' }, RIPRESE.piazzale); return false; }
    if (s.tipo === 'tribuna') { metti(s.id, s.tipo, 0, 9, -21, { alto: true, lato: 'fondo' }, RIPRESE.tribuna); return false; }
    if (s.tipo === 'retro') { metti(s.id, s.tipo, 0, 0, -38, {}, { centro: [0, 3, -37], raggio: 16, az: 2.5, el: 0.5 }); return false; }
    if (s.tipo === 'tornelli') { const x = haPiazzale ? (s.id === 'biglietteria' ? -21 : 19) : 0; metti(s.id, s.tipo, x, 0, 33, {}, { centro: [x, 2, 33], raggio: 14, az: x < 0 ? -0.35 : x > 0 ? 0.12 : 0.35, el: 0.5 }); return false; }
    return true;
  });
  const buche = (Object.keys(BUCHE) as Buca[]).filter((b) => b !== 'centro' || (!haPiazzale && liberi.length > 4));
  let meglio: Buca[] = [], costo = Infinity;
  for (const prova of permuta(buche, liberi.length)) {
    const c = prova.reduce((a, b, i) => a + (BUCHE[b].px - liberi[i]!.pos.x) ** 2 + (BUCHE[b].py - liberi[i]!.pos.y) ** 2, 0);
    if (c < costo) { costo = c; meglio = prova; }
  }
  liberi.forEach((s, i) => {
    const b = meglio[i]!, { x, z } = BUCHE[b]; metti(s.id, s.tipo, x, 0, z, { buca: b }, m.id === 'e01' ? VISTA[b] : { ...VISTA[b], raggio: Math.min(15.5, VISTA[b].raggio) });
    if (s.tipo === 'strada') vie[s.id] = viaDi(b);
  });
  riprese.tutto = Object.values(posti).some((p) => p.z < -30) ? { centro: [0, 0, 13], raggio: 58, az: 0, el: 0.92 } : RIPRESE.tutto;
  return { id: m.id, posti, vie, riprese: { ...RIPRESE, ...riprese }, club };
}

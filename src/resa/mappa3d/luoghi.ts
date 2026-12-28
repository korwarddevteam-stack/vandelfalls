// Scena 3D (PO-171): dove stanno le cose nella scena dell'episodio 1. x verso destra, y in alto, z verso chi guarda; lo
// stadio è al centro. Kiln (fonderie) a sinistra, Skyfield (la collina) a destra: D-032, D-034.
import { CatmullRomCurve3, Vector3 } from 'three';

export const STADIO = { a: 24, b: 15.5, A: 36, B: 26.5, alto: 13, file: 10 } as const;

/** Punto di un rettangolo dagli angoli tondi (superellisse): semiassi a, b e angolo. */
export function giro(a: number, b: number, ang: number): [number, number] {
  const c = Math.cos(ang), s = Math.sin(ang), k = 0.62;
  return [a * Math.sign(c) * Math.abs(c) ** k, b * Math.sign(s) * Math.abs(s) ** k];
}

export const v = (x: number, z: number) => new Vector3(x, 0, z);
/** Dal quartiere allo stadio: le due strade del derby. */
export const VIE: Record<string, CatmullRomCurve3> = {
  strada_cinderwick: new CatmullRomCurve3([v(-118, 96), v(-84, 76), v(-52, 62), v(-32, 53), v(-14, 41)]),
  strada_larkspire: new CatmullRomCurve3([v(118, 96), v(84, 76), v(52, 62), v(32, 53), v(14, 41)]),
};
/** Il passaggio fra le due strade, davanti al piazzale (chiamata «incrocio»). */
export const INCROCIO = new CatmullRomCurve3([v(-32, 53), v(-14, 59), v(14, 59), v(32, 53)]);

/** Le strisce pedonali: via, a che punto, quante fasce. */
export const STRISCE: readonly (readonly [CatmullRomCurve3, number, number])[] = [[VIE.strada_cinderwick!, 0.86, 7], [VIE.strada_larkspire!, 0.86, 7], [INCROCIO, 0.5, 5]];

export const POSTI: Record<string, { x: number; y: number; z: number }> = {
  curva_cinderwick: { x: -30, y: 9, z: 2 },
  curva_larkspire: { x: 30, y: 9, z: 2 },
  piazzale: { x: 0, y: 0, z: 38 },
  strada_cinderwick: { x: -39, y: 0, z: 56 },
  strada_larkspire: { x: 39, y: 0, z: 56 },
};

/** Altezza del terreno: la collina di Skyfield, a destra. */
export function terreno(x: number, z: number): number {
  const colle = (cx: number, cz: number, r: number, h: number) => { const d = Math.hypot(x - cx, z - cz) / r; return d >= 1 ? 0 : h * (1 - d * d) ** 2; };
  return Math.max(colle(104, 24, 50, 25), colle(100, -62, 42, 21));
}

export interface Ripresa { centro: [number, number, number]; raggio: number; az: number; el: number; /** teleobiettivo: apertura in gradi, più stretta della solita. Si guarda da più lontano e chi sta davanti non sembra più grande di chi sta dietro (PO-201) */ tele?: number }
/** Le inquadrature: centro, quanto spazio attorno (raggio), da che parte e da che altezza. */
export const RIPRESE = {
  tutto: { centro: [0, 0, 25], raggio: 49, az: 0, el: 0.86 },
  curva_cinderwick: { centro: [-26, 8, 1], raggio: 17, az: 0.75, el: 0.5, tele: 26 },
  curva_larkspire: { centro: [26, 8, 1], raggio: 17, az: -0.75, el: 0.5, tele: 26 },
  piazzale: { centro: [0, 2, 38], raggio: 17, az: 0.3, el: 0.55 },
  strada_cinderwick: { centro: [-42, 2, 57], raggio: 17, az: 0.55, el: 0.48 },
  strada_larkspire: { centro: [42, 2, 57], raggio: 17, az: -0.55, el: 0.48 },
  tribuna: { centro: [0, 9.4, -19.5], raggio: 15.5, az: 0.15, el: 0.42, tele: 26 },
  /** PO-200: come in televisione, dalla tribuna; la camera segue il pallone (mondo.ts) */ campo: { centro: [0, 0.5, 0.6], raggio: 13.5, az: -0.12, el: 0.8, tele: 26 },
  incrocio: { centro: [6, 1, 56], raggio: 23, az: -0.2, el: 0.62 },
  // sala operativa (sala3d.ts): di fronte, sul vice, dalla porta
  sala: { centro: [0, 32.05, 112], raggio: 1.75, az: 0.02, el: 0.1 },
  sala_vice: { centro: [0.6, 32.4, 112], raggio: 1.2, az: -0.22, el: 0.1 },
  sala_larga: { centro: [0, 32.6, 110.5], raggio: 3.3, az: 0.24, el: 0.12 },
  bar: { centro: [0, 32.05, 112], raggio: 1.9, az: 0.12, el: 0.13 },
  // la città da scegliere: tutta, dall'alto
  panorama: { centro: [0, 0, 14], raggio: 62, az: 0, el: 0.92 },
  // film
  fonderie: { centro: [-86, 12, 50], raggio: 25, az: 0.65, el: 0.2 },
  collina: { centro: [92, 16, 26], raggio: 27, az: -0.7, el: 0.22 },
  citta: { centro: [0, 4, 8], raggio: 40, az: 0.5, el: 0.36 },
  stadio: { centro: [0, 5, 6], raggio: 38, az: -0.45, el: 0.42 },
} satisfies Record<string, Ripresa>;
export type NomeRipresa = keyof typeof RIPRESE;

// 3D (PO-209): chi porta le bandiere e dove le tiene. Numeri e scelte, senza disegno: li usano la sagoma (sagome3d.ts), le bandiere
// (bandiere3d.ts) e il guardiano tests/bandiere-po209.
import { Vector3 } from 'three';
import { spento } from '../../interruttori.ts';
import type { Punto } from './ingombri.ts';

/** Il braccio che regge l'asta: spalla, lunghezza fino alla mano e quanto si alza in avanti (radianti dal braccio steso in giù). In altezze di persona. */
export const BRACCIO = { spallaX: 0.25, spallaY: 0.69, lungo: 0.345, alza: 1.9 } as const;
/** Quanto è larga la testa coi capelli o il berretto, dal centro. */
export const TESTONE = 0.21;
export const ASTA = { raggio: 0.019, /** sotto e sopra la mano */ sotto: 0.38, sopra: 1.72, /** largo e alto */ telo: [1.15, 0.72] } as const;
/** Il segno in salto.w di chi porta una bandiera: resta «gente» (sotto 0,5) ma tiene su il braccio. */
export const PORTA = 0.25;

/** La mano che tiene l'asta, davanti alla spalla destra. Rosso C209B01: com'era fino alla 0.86.3, l'asta piantata nel corpo che usciva dalla testa. */
export function manoDi(): Vector3 {
  const { spallaX, spallaY, lungo, alza } = BRACCIO; if (spento('C209B01')) return new Vector3(0, spallaY, 0);
  return new Vector3(spallaX, spallaY - lungo * Math.cos(alza), lungo * Math.sin(alza));
}
/** Dove finisce a terra l'asta di uno alto h che guarda verso «giro». */
export function astaDi(p: Punto & { h: number }, giro: number): Punto { const m = manoDi(), c = Math.cos(giro), s = Math.sin(giro); return { x: p.x + (m.x * c + m.z * s) * p.h, z: p.z + (m.z * c - m.x * s) * p.h }; }

/** Quanto è lontana l'asta dalla testa più vicina, la sua compresa. */
export function aria(xs: readonly (Punto & { h: number })[], i: number, giro: number): number { const a = astaDi(xs[i]!, giro); let d = Infinity; for (const q of xs) d = Math.min(d, Math.hypot(q.x - a.x, q.z - a.z)); return d; }

const GIRI = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);
/** Sceglie n portabandiera: lontani fra loro e con l'asta il più possibile lontana dalle teste. Chi sta fermo si gira dove c'è più posto; chi
 *  cammina ha i suoi «giri» (andata e ritorno) e devono andare bene tutti. «può»: chi fra loro può portarla. */
export function scegliPorta(xs: readonly (Punto & { h: number })[], n: number, giri?: readonly number[], puo: (i: number) => boolean = () => true): { i: number; giro: number }[] {
  const voti = xs.flatMap((_, i) => { if (!puo(i)) return []; const prove = (giri ?? GIRI).map((giro) => ({ i, giro, aria: aria(xs, i, giro) })); return [prove.reduce((a, b) => (giri ? b.aria < a.aria : b.aria > a.aria) ? b : a)]; }), scelti: typeof voti = [];
  while (scelti.length < Math.min(n, voti.length)) {
    let meglio: (typeof voti)[number] | undefined, punti = -Infinity;
    for (const v of voti) { if (scelti.includes(v)) continue; const p = xs[v.i]!, lontano = Math.min(6, ...scelti.map((s) => Math.hypot(xs[s.i]!.x - p.x, xs[s.i]!.z - p.z))), q = Math.min(0.75, v.aria) * 10 + lontano; if (q > punti) { punti = q; meglio = v; } }
    if (!meglio) break; scelti.push(meglio);
  }
  return scelti.map(({ i, giro }) => ({ i, giro }));
}

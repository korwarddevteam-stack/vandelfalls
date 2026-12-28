// 3D (PO-210): dove le persone non possono stare. Mezzi, bancarelle, pali e fontane occupano un rettangolo a terra: chi è fermo si
// sposta al bordo più vicino, chi cammina ci gira attorno. Funzioni pure, tranne ingombriDi che legge una costruzione già fatta.
import { spento } from '../../interruttori.ts';
import { Matrix4, Vector3, type Mesh, type Object3D } from 'three';

/** Rettangolo a terra: centro, giro (come rotation.y), lungo l sul suo asse x e largo w sul suo asse z. */
export interface Ingombro { x: number; z: number; giro: number; l: number; w: number }
export interface Punto { x: number; z: number }
/** Fin qui arrivano le persone: quello che sta più in alto non le tocca. */
export const TESTA = 2.2;
/** Mezza persona, spalle comprese. */
export const LARGO = 0.45;

/** Il punto visto dal rettangolo: a lungo l'asse lungo, b di traverso. */
export function visto(p: Punto, o: Ingombro): [number, number] { const c = Math.cos(o.giro), s = Math.sin(o.giro), x = p.x - o.x, z = p.z - o.z; return [x * c - z * s, x * s + z * c]; }
export const dentro = (p: Punto, o: Ingombro, aria = 0) => { const [a, b] = visto(p, o); return Math.abs(a) < o.l / 2 + aria && Math.abs(b) < o.w / 2 + aria; };

/** Quanto spazio occupa a terra un gruppo già posato, pezzo per pezzo (un treno sono due vagoni). */
export function ingombriDi(o: Object3D): Ingombro[] {
  o.updateWorldMatrix(true, true); const out: Ingombro[] = [], v = new Vector3(), m = new Matrix4();
  o.traverse((x) => {
    const corpo = x as Mesh; if (!corpo.isMesh || !corpo.castShadow || !corpo.geometry.getAttribute('color')) return; // il corpo dei solidi (Costruttore), non il contorno
    const p = corpo.geometry.getAttribute('position'); let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
    for (let i = 0; i < p.count; i++) { if (p.getY(i) > TESTA) continue; a = Math.min(a, p.getX(i)); b = Math.max(b, p.getX(i)); c = Math.min(c, p.getZ(i)); d = Math.max(d, p.getZ(i)); }
    if (b < a) return; m.copy(corpo.matrixWorld); v.set((a + b) / 2, 0, (c + d) / 2).applyMatrix4(m); const e = m.elements, k = Math.hypot(e[0]!, e[2]!) || 1;
    out.push({ x: v.x, z: v.z, giro: Math.atan2(-e[2]!, e[0]!), l: (b - a) * k, w: (d - c) * k });
  });
  return out;
}

/** Chi sta dentro un ingombro esce dal lato più vicino; chi si trova addosso a un altro si scosta di mezzo passo. Cambia le posizioni date. */
export function sistema(xs: Punto[], ostacoli: readonly Ingombro[], vicino = 0.72): void {
  if (!xs.length) return;
  const qui = ostacoli.filter((o) => xs.some((p) => Math.hypot(p.x - o.x, p.z - o.z) < o.l + o.w + 3)), fuori = (p: Punto) => {
    for (const o of qui) {
      const [a, b] = visto(p, o), A = o.l / 2 + LARGO, B = o.w / 2 + LARGO, da = A - Math.abs(a), db = B - Math.abs(b); if (da <= 0 || db <= 0) continue;
      const c = Math.cos(o.giro), s = Math.sin(o.giro), na = da < db ? (a < 0 ? -A : A) : a, nb = da < db ? b : b < 0 ? -B : B; p.x = o.x + na * c + nb * s; p.z = o.z - na * s + nb * c;
    }
  };
  const mossi = new Set<Punto>(); for (let i = 0; i < xs.length; i++) for (let k = i + 1; k < xs.length; k++) if (Math.hypot(xs[i]!.x - xs[k]!.x, xs[i]!.z - xs[k]!.z) < vicino * 0.85) mossi.add(xs[i]!); // due gruppi arrivati nello stesso posto
  for (let giro = 0; giro < 14; giro++) {
    for (const p of xs) { const { x, z } = p; fuori(p); if (p.x !== x || p.z !== z) mossi.add(p); }
    if (!mossi.size) return; let toccati = 0;
    for (const p of [...mossi]) for (const q of xs) { if (p === q) continue; let dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d >= vicino) continue; if (d < 0.01) { dx = 0.7; dz = 0.7; d = 1; } const k = (vicino - Math.min(d, vicino)) / 2 + 0.01; p.x += (dx / d) * k; p.z += (dz / d) * k; q.x -= (dx / d) * k; q.z -= (dz / d) * k; mossi.add(q); toccati++; }
    if (!toccati && giro) break;
  }
  for (const p of mossi) for (let i = 0; i < 3; i++) fuori(p); // l'ultima parola è degli ingombri
  for (const p of mossi) { // stretto fra due cose (il treno e la banchina): il primo posto libero lì attorno
    if (!qui.some((o) => dentro(p, o))) continue;
    cerca: for (let r = 0.6; r < 9; r += 0.6) for (let i = 0; i < 16; i++) { const g = (i / 16) * Math.PI * 2, q = { x: p.x + Math.sin(g) * r, z: p.z + Math.cos(g) * r }; if (!qui.some((o) => dentro(q, o, LARGO)) && xs.every((k) => k === p || Math.hypot(k.x - q.x, k.z - q.z) > vicino * 0.8)) { p.x = q.x; p.z = q.z; break cerca; } }
  }
}

/** Allarga una fila che cammina: nessuno addosso a un altro. La fila gira in tondo su «lunga» metri; x resta fra ±mezza. */
export function distanzia(fila: { u: number; x: number }[], lunga: number, mezza: number, vicino = 1.05): void {
  if (spento('C210D01')) return;
  for (let giro = 0; giro < 40; giro++) {
    let toccati = 0;
    for (let i = 0; i < fila.length; i++) for (let k = i + 1; k < fila.length; k++) {
      const a = fila[i]!, b = fila[k]!; let s = (b.u - a.u) * lunga; s -= Math.round(s / lunga) * lunga; if (Math.abs(s) >= vicino) continue;
      const x = b.x - a.x, d = Math.hypot(x, s); if (d >= vicino) continue;
      const q = (vicino - d) / 2 + 0.01, ux = d > 0.01 ? x / d : 0.6, us = d > 0.01 ? s / d : 0.8; toccati++;
      a.x = Math.max(-mezza, Math.min(mezza, a.x - ux * q)); b.x = Math.max(-mezza, Math.min(mezza, b.x + ux * q)); a.u -= (us * q) / lunga; b.u += (us * q) / lunga;
    }
    if (!toccati) break;
  }
  for (const g of fila) g.u = ((g.u % 1) + 1) % 1;
}

/** Un ingombro sulla strada, visto da chi cammina: a che punto (metri), di traverso da dove a dove, quanto è lungo. */
export interface Intoppo { s: number; lungo: number; da: number; a: number }
/** Mezza strada coi marciapiedi: più in là ci sono i lampioni. */
export const STRADA = 5.4;
const MEZZO = 3.2; // quanto è largo un corteo libero, da una parte
/** Di quanto si sposta chi cammina a «s» metri e «x» di traverso: si stringe dalla parte più libera, e dopo si riallarga. */
export function aggira(s: number, x: number, intoppi: readonly (Intoppo & { k?: number })[], /** chi porta una bandiera passa più al largo: il telo non entra nel pullman */ largo = false): number {
  for (const o of intoppi) {
    const lontano = Math.abs(s - o.s) - o.lungo / 2 - LARGO; if (lontano > 4) continue;
    const q = Math.min(1, Math.max(0, 1 - lontano / 4)), r = q * q * (3 - 2 * q) * (o.k ?? 1), destra = STRADA - o.a > o.da + STRADA;
    const [da, a] = destra ? [o.a + LARGO, Math.max(o.a + LARGO + 0.8, STRADA)] : [Math.min(o.da - LARGO - 0.8, -STRADA), o.da - LARGO], [b, c] = destra ? [da, Math.min(a, Math.max(da + 2.4, MEZZO))] : [Math.max(da, Math.min(a - 2.4, -MEZZO)), a];
    x += ((largo ? (destra ? c : b) : b + ((x + MEZZO) / (2 * MEZZO)) * (c - b)) - x) * r;
  }
  return x;
}

// Si vede la scelta (PO-178, pacchetto B): quello che una risposta porta in scena arriva, quello che toglie se ne va. I mezzi
// entrano ed escono guidando, le cose spuntano e si ritirano. Solo resa: lo stato della partita è già scritto, e senza movimento
// (riduci movimento, scena cambiata senza una risposta) si passa subito alla fine.
import type { Object3D } from 'three';

/** Un mezzo si muove lungo il suo muso (x locale); una cosa cresce o si ritira sul posto. */
export type Modo = 'mezzo' | 'cosa' | 'sposta';
interface Passo { o: Object3D; modo: Modo; verso: 1 | -1; t: number; dura: number; x: number; z: number; scala: number; daX: number; daZ: number; fine?: (() => void) | undefined }

const CORSA = 30;
/** Partenza e arrivo dolci. */
export const dolce = (k: number) => { const q = Math.min(1, Math.max(0, k)); return q * q * (3 - 2 * q); };
/** Cresce, passa di poco la misura e si assesta. */
export const molla = (k: number) => { const q = Math.min(1, Math.max(0, k)) - 1; return 1 + 2.4 * q ** 3 + 1.4 * q ** 2; };

export class Passaggi {
  #xs: Passo[] = [];
  get vivi() { return this.#xs.length > 0; }
  #metti(o: Object3D, modo: Modo, verso: 1 | -1, ritardo: number, fine?: () => void, daX = 0, daZ = 0) {
    const p: Passo = { o, modo, verso, t: -ritardo, dura: modo === 'cosa' ? 0.55 : 1.5, x: o.position.x, z: o.position.z, scala: o.scale.x, daX, daZ, fine };
    this.#xs.push(p); this.#posa(p);
  }
  entra(o: Object3D, modo: Modo, ritardo = 0) { this.#metti(o, modo, 1, ritardo); }
  esce(o: Object3D, modo: Modo, fine: () => void) { this.#metti(o, modo, -1, 0, fine); }
  /** Era in (x, z), ora il suo posto è quello che ha: ci arriva. */
  sposta(o: Object3D, x: number, z: number) { if (Math.hypot(x - o.position.x, z - o.position.z) > 0.1) this.#metti(o, 'sposta', 1, 0, undefined, x, z); }
  #posa(p: Passo) {
    const k = Math.min(1, Math.max(0, p.t / p.dura)), { o } = p;
    if (p.modo === 'sposta') { const q = 1 - dolce(k); o.position.x = p.x + (p.daX - p.x) * q; o.position.z = p.z + (p.daZ - p.z) * q; return; }
    if (p.modo === 'cosa') { o.scale.setScalar(Math.max(0.001, p.scala * (p.verso > 0 ? molla(k) : 1 - dolce(k)))); return; }
    const via = p.verso > 0 ? -((1 - k) ** 2.2) * CORSA : k ** 2 * CORSA, a = o.rotation.y, lontano = Math.abs(via) / CORSA;
    o.position.x = p.x + Math.cos(a) * via; o.position.z = p.z - Math.sin(a) * via; o.scale.setScalar(Math.max(0.001, p.scala * dolce((1 - lontano) * 5)));
  }
  #chiudi(p: Passo) { p.o.position.x = p.x; p.o.position.z = p.z; p.o.scale.setScalar(p.scala); p.fine?.(); }
  muovi(dt: number) {
    if (!this.#xs.length) return;
    const finiti: Passo[] = []; for (const p of this.#xs) { p.t += dt; if (p.t >= p.dura) finiti.push(p); else this.#posa(p); }
    this.#xs = this.#xs.filter((p) => !finiti.includes(p)); for (const p of finiti) this.#chiudi(p);
  }
  /** Tutto al suo posto, subito: la scena sta per cambiare di nuovo. */
  finisci() { const xs = this.#xs; this.#xs = []; for (const p of xs) this.#chiudi(p); }
}

export interface Dove { x: number; y: number; z: number; giro: number }
/** Chi era in scena diventa chi ci sarà: ognuno prende il più vicino coi suoi colori; gli altri arrivano da fuori o se ne vanno. */
export function abbina<T extends { x: number; z: number; tinta: string }>(prima: readonly T[], dopo: readonly T[], vicino = 16): { da: (number | null)[]; via: number[] } {
  const presi = new Set<number>(), da = dopo.map((q) => {
    let meglio = -1, d = vicino; prima.forEach((p, i) => { if (presi.has(i) || p.tinta !== q.tinta) return; const k = Math.hypot(p.x - q.x, p.z - q.z); if (k < d) { d = k; meglio = i; } });
    if (meglio < 0) return null; presi.add(meglio); return meglio;
  });
  return { da, via: prima.map((_, i) => i).filter((i) => !presi.has(i)) };
}

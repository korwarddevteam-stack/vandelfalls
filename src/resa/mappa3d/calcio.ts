// 3D (PO-200): la partita che si vede allo stadio, giocata davvero. Undici contro undici con terna arbitrale: linee che salgono e
// scendono col pallone, fuorigioco, passaggi, contrasti, tiri, parate, rimesse, angoli e rinvii. Nessun disegno qui (calciatori3d.ts)
// e nessun gol: il risultato lo dicono i testi, quindi in porta il pallone non entra mai. Non tocca la partita del giocatore: solo resa.
import { spento } from '../../interruttori.ts';
import { creaCaso } from '../../logica/caso.ts';

/** Mezza lunghezza e mezza larghezza fra le righe, mezza porta, altezza della traversa (in misure della scena). */
export const CAMPO = { lungo: 19.2, largo: 11.73, porta: 2.75, traversa: 2.5, area: 3.02, areaLarga: 7.6, piccola: 1.01, piccolaLarga: 4.2, raggio: 0.3 };
export type Gesto = 'niente' | 'calcio' | 'tuffo' | 'rimessa' | 'presa' | 'testa' | 'contrasto' | 'pronto' | 'segnala';
export interface Uomo {
  x: number; z: number; vx: number; vz: number; /** dove guarda */ giro: number; /** a che punto è la falcata */ passo: number;
  /** 0 sinistra, 1 destra, 2 terna */ squadra: 0 | 1 | 2; numero: number; portiere: boolean;
  gesto: Gesto; /** secondi dall'inizio del gesto e durata */ g: number; dura: number; /** da che parte si tuffa (verso z) */ lato: number; /** secondi in cui è sbilanciato */ perso: number;
}
type Fase = 'gioco' | 'raccolta' | 'fermo';
interface Ripresa { tipo: 'rimessa' | 'angolo' | 'rinvio' | 'inizio'; squadra: 0 | 1; x: number; z: number; chi: number; t: number; da: [number, number, number]; pronto: number }
interface Tiro { portiere: number; z: number; y: number; esito: 'presa' | 'respinta' | 'fuori' | 'palo'; tuffo: boolean }

/** Quanto avanti (0 la propria porta, 1 quella degli altri) e quanto di lato (−1..1) sta ognuno: 4-4-2 e 4-3-3. */
const MODULI: [number, number][][] = [
  [[0, 0], [0.05, -0.82], [0, -0.28], [0, 0.28], [0.05, 0.82], [0.5, -0.86], [0.42, -0.27], [0.42, 0.27], [0.5, 0.86], [0.95, -0.24], [1, 0.24]],
  [[0, 0], [0.05, -0.82], [0, -0.28], [0, 0.28], [0.05, 0.82], [0.48, -0.45], [0.36, 0], [0.48, 0.45], [0.92, -0.8], [1, 0], [0.92, 0.8]],
];
const NUMERI = [[1, 3, 5, 6, 2, 11, 4, 8, 7, 9, 10], [1, 3, 5, 6, 2, 8, 4, 10, 11, 9, 7]];
const { lungo: L, largo: W, porta: P, traversa: H, raggio: R } = CAMPO, G = 14, ATTRITO = 2.6, SCATTO = 4.6;
const TETTO = 5.7; // nessuno va più svelto di così, scostandosi compreso (un tuffo arriva a 5,6)
const PASSETTO = 0.02; // un passo di lato per volta: 1,2 metri al secondo
/** Quanto stanno larghi due uomini in campo, da centro a centro. */
export const VICINI = 0.72;
const stringi = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), verso = (s: number) => (s === 0 ? 1 : -1);

export class Calcio {
  readonly uomini: Uomo[] = []; readonly palla = { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0 };
  /** chi ha il pallone (−1 nessuno) e se lo tiene con le mani */ possesso = -1; mani = false;
  fase: Fase = 'gioco'; /** conti per le prove: passaggi riusciti, tiri, parate, riprese */ readonly conti = { passaggi: 0, persi: 0, tiri: 0, parate: 0, contrasti: 0, rimesse: 0, angoli: 0, rinvii: 0 };
  /** l'ultimo che ha toccato il pallone */ ultimo = 0;
  #caso; #t = 0; #resto = 0; #attesa = 1; #calciato = -9; #atteso = -1; #provati = new Set<number>(); #ripresa: Ripresa | null = null; #tiro: Tiro | null = null; #corsa = { chi: -1, fino: 0 }; #dove: [number, number, number][] = []; #letto = -1; #caccia: number[] = [-1, -1]; #scontro = 0; #cross = { fino: 0, squadra: 0, lato: 1 };

  constructor(seme = 200) {
    this.#caso = creaCaso(seme);
    for (const s of [0, 1] as const) MODULI[s]!.forEach((_, i) => this.uomini.push(this.#uomo(s, NUMERI[s]![i]!, i === 0)));
    for (let i = 0; i < 3; i++) this.uomini.push(this.#uomo(2, 0, false));
    this.uomini.forEach((u, i) => { [u.x, u.z] = this.#schierati(i); u.giro = u.squadra === 2 ? (i === 23 ? Math.PI : 0) : (verso(u.squadra) * Math.PI) / 2; });
    this.#riprendi('inizio', 0, 0, 0); this.#ripresa!.t = 1;
  }
  #uomo(squadra: 0 | 1 | 2, numero: number, portiere: boolean): Uomo { return { x: 0, z: 0, vx: 0, vz: 0, giro: 0, passo: this.#r() * 6, squadra, numero, portiere, gesto: 'niente', g: 0, dura: 0, lato: 1, perso: 0 }; }
  #r() { return this.#caso.numero(); }
  #gesto(i: number, gesto: Gesto, dura: number, lato = 1) { const u = this.uomini[i]!; if (u.gesto === 'tuffo' && u.g < u.dura) return; u.gesto = gesto; u.g = gesto === 'calcio' ? dura * 0.32 : 0; u.dura = dura; u.lato = lato; }
  #lontano(i: number, x: number, z: number) { const u = this.uomini[i]!; return Math.hypot(u.x - x, u.z - z); }
  /** I giocatori di movimento di una squadra. */
  #campo(s: number) { return Array.from({ length: 10 }, (_, k) => s * 11 + 1 + k); }
  #schierati(i: number): [number, number] {
    if (i > 21) return i === 22 ? [1.5, 3.5] : i === 23 ? [7, W + 0.55] : [-7, -W - 0.55];
    const s = i < 11 ? 0 : 1, [u, w] = MODULI[s]![i % 11]!; return i % 11 === 0 ? [-verso(s) * (L - 0.7), 0] : [-verso(s) * (L * (0.72 - 0.66 * u)), w * W * 0.85];
  }

  /** Avanza la partita. «siGioca» falso: l'arbitro ha fermato tutto, le squadre si raccolgono a metà campo. */
  avanza(dt: number, siGioca = true) {
    if (!siGioca && this.fase !== 'fermo') { this.fase = 'fermo'; this.possesso = -1; this.#ripresa = null; this.#tiro = null; }
    if (siGioca && this.fase === 'fermo') this.#riprendi('inizio', 0, 0, this.#r() < 0.5 ? 0 : 1);
    this.#resto = Math.min(this.#resto + dt, 0.25); while (this.#resto >= 1 / 60) { this.#resto -= 1 / 60; this.#un(1 / 60); }
  }
  #un(dt: number) {
    this.#t += dt; this.#leggi(); for (const u of this.uomini) { u.g += dt; if (u.gesto !== 'niente' && u.g > u.dura) u.gesto = 'niente'; u.perso = Math.max(0, u.perso - dt); }
    if (this.fase === 'gioco') { if (this.possesso >= 0) this.#gioca(dt); else this.#libera(); } else if (this.fase === 'raccolta') this.#raccogli(dt);
    const erano = this.uomini.map((u) => [u.x, u.z] as const); this.uomini.forEach((_, i) => this.#cammina(i, dt)); this.#spazio();
    this.uomini.forEach((u, i) => { const [x, z] = erano[i]!, l = Math.hypot(u.x - x, u.z - z), k = l > TETTO * dt ? (TETTO * dt) / l : 1; u.x = x + (u.x - x) * k; u.z = z + (u.z - z) * k; }); this.#muoviPalla(dt); if (this.fase === 'gioco' && this.possesso < 0) this.#esce();
  }

  // ---- il pallone
  #calcia(i: number, x: number, z: number, /** secondi di volo; 0 = rasoterra */ volo: number, gesto: Gesto = 'calcio') {
    const b = this.palla, d = Math.hypot(x - b.x, z - b.z) || 0.01, k = volo ? d / volo : Math.min(15, Math.sqrt(30 + 2 * ATTRITO * d));
    b.vx = ((x - b.x) / d) * k; b.vz = ((z - b.z) / d) * k; b.vy = volo ? (R - b.y) / volo + (G * volo) / 2 : 0;
    this.possesso = -1; this.mani = false; this.ultimo = i; this.#calciato = this.#t; this.#provati.clear(); this.#letto = -1; if (gesto !== 'niente') { this.#gesto(i, gesto, gesto === 'calcio' ? 0.5 : 0.6); }
  }
  #muoviPalla(dt: number) {
    const b = this.palla;
    if (this.possesso >= 0) {
      const u = this.uomini[this.possesso]!, sx = Math.sin(u.giro), cz = Math.cos(u.giro), va = Math.hypot(u.vx, u.vz), tocco = this.mani ? 0.42 : 0.5 + Math.min(0.5, va * 0.13) * (0.5 + 0.5 * Math.sin(u.passo)), k = Math.min(1, dt * 14), giu = this.mani && u.gesto === 'tuffo'; // preso in tuffo: resta fra i guanti
      const x = u.x + (giu ? -Math.sign(u.x) * 0.25 : sx * tocco), z = u.z + (giu ? u.lato * 1.45 : cz * tocco), y = giu ? 0.62 : this.mani ? (u.gesto === 'rimessa' ? 1.95 : 0.98) : R; b.vx = u.vx; b.vz = u.vz; b.vy = 0; b.x += (x - b.x) * k; b.z += (z - b.z) * k; b.y += (y - b.y) * k; return;
    }
    if (this.fase === 'raccolta') return;
    b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt;
    if (b.y > R + 0.01 || b.vy > 0.5) { b.vy -= G * dt; if (b.y < R) { b.y = R; b.vy = b.vy < -1.6 ? -b.vy * 0.52 : 0; b.vx *= 0.82; b.vz *= 0.82; } }
    else { b.y = R; b.vy = 0; const v = Math.hypot(b.vx, b.vz), q = v > 0 ? Math.max(0, v - ATTRITO * dt) / v : 0; b.vx *= q; b.vz *= q; }
    if (Math.abs(b.z) > 13.4) { b.z = Math.sign(b.z) * 13.4; b.vz *= -0.25; } if (Math.abs(b.x) > 21.6) { b.x = Math.sign(b.x) * 21.6; b.vx *= -0.25; }
  }
  /** Dove sarà il pallone libero nei prossimi due secondi, e chi ci arriva prima per ogni squadra. */
  #leggi() {
    if (this.#t - this.#letto < 0.12 && this.#letto >= 0) return; this.#letto = this.#t; const { x, y, z, vx, vy, vz } = this.palla; this.#dove = [];
    for (let i = 0, a = x, b = y, c = z, va = vx, vb = vy, vc = vz; i < 22; i++) { this.#dove.push([a, b, c]); a += va * 0.1; c += vc * 0.1; if (b > R + 0.01 || vb > 0.5) { b += vb * 0.1 - G * 0.005; vb -= G * 0.1; if (b < R) { b = R; vb = vb < -1.6 ? -vb * 0.52 : 0; va *= 0.82; vc *= 0.82; } } else { const v = Math.hypot(va, vc), q = v > 0 ? Math.max(0, v - ATTRITO * 0.1) / v : 0; va *= q; vc *= q; } }
    for (const s of [0, 1]) { let meglio = Infinity; this.#caccia[s] = -1; for (const i of this.#campo(s)) { if (i === this.ultimo && this.#t - this.#calciato < 0.8) continue; const q = this.#arriva(i).t - (i === this.#atteso ? 0.5 : 0); if (q < meglio) { meglio = q; this.#caccia[s] = i; } } }
  }
  #arriva(i: number) {
    for (let k = 0; k < this.#dove.length; k++) { const [x, y, z] = this.#dove[k]!; if (y < 1.5 && this.#lontano(i, x, z) < 0.5 + k * 0.1 * 4.1) return { t: k * 0.1, x, z }; }
    const [x, , z] = this.#dove.at(-1)!; return { t: 2.2 + this.#lontano(i, x, z) / 4, x, z };
  }

  // ---- chi ha il pallone
  #prende(i: number, mani = false) {
    const u = this.uomini[i]!, prima = this.uomini[this.ultimo]!; if (this.ultimo !== i && this.fase === 'gioco') { if (prima.squadra === u.squadra) this.conti.passaggi++; else this.conti.persi++; }
    this.possesso = i; this.ultimo = i; this.mani = mani; this.#atteso = -1; this.#tiro = null; this.#attesa = mani ? 1.3 + this.#r() * 0.8 : 0.45 + this.#r() * 0.9; this.#scontro = 0.35; if (mani) this.#gesto(i, 'presa', 9);
  }
  #gioca(dt: number) {
    const i = this.possesso, u = this.uomini[i]!, s = u.squadra as 0 | 1, altri = this.#campo(1 - s); this.#attesa -= dt; this.#scontro -= dt;
    if (!this.mani) {
      const addosso = altri.reduce((a, k) => (this.#lontano(k, u.x, u.z) < this.#lontano(a, u.x, u.z) ? k : a)), d = this.#lontano(addosso, u.x, u.z); if (d < 1.6) this.#attesa -= dt * 1.2;
      if (d < 0.95 && this.#scontro <= 0) { // contrasto: uno dei due resta indietro
        this.#scontro = 1; this.#gesto(addosso, 'contrasto', 0.55);
        if (this.#r() < 0.3) { this.conti.contrasti++; u.perso = 0.7; const a = this.uomini[addosso]!, v = verso(1 - s); this.#calcia(addosso, stringi(a.x + v * (1.5 + this.#r() * 2), -L + 1, L - 1), stringi(a.z + (this.#r() - 0.5) * 9, -W - 2, W + 2), 0, 'niente'); return; }
        this.uomini[addosso]!.perso = 0.8;
      }
    }
    if (this.#attesa <= 0) this.#scegli(i);
  }
  /** Tiro, passaggio o ancora palla al piede. */
  #scegli(i: number) {
    const u = this.uomini[i]!, s = u.squadra, v = verso(s), porta = v * L, d = Math.hypot(porta - u.x, u.z), altri = this.#campo(1 - s);
    if (!u.portiere && d < 11.5 && Math.abs(u.z) < 7.5 && this.#r() < 1.25 - d / 13) { this.#tira(i); return; }
    let meglio = -9, chi = -1, alto = false, mx = 0, mz = 0;
    for (const k of this.#campo(s)) {
      if (k === i) continue; const m = this.uomini[k]!, dd = this.#lontano(k, u.x, u.z); if (dd < 2.6 || dd > 20) continue;
      const T = dd / 9, x = stringi(m.x + m.vx * T * 0.7, -L + 1, L - 1), z = stringi(m.z + m.vz * T * 0.7, -W + 0.7, W - 0.7), lx = x - u.x, lz = z - u.z, l2 = lx * lx + lz * lz;
      let varco = 9, solo = 9; for (const q of altri) { const o = this.uomini[q]!, a = stringi(((o.x - u.x) * lx + (o.z - u.z) * lz) / l2, 0, 1); if (a > 0.08) varco = Math.min(varco, Math.hypot(u.x + lx * a - o.x, u.z + lz * a - o.z) / (0.4 + a * 0.8)); solo = Math.min(solo, Math.hypot(o.x - x, o.z - z)); }
      const lancio = varco < 1.1 && dd > 8 || dd > 14, voto = ((x - u.x) * v) * 0.09 + Math.min(solo, 3.5) * 0.42 + (lancio ? -0.35 : Math.min(varco, 2.4) * 0.75) - Math.abs(dd - 7) * 0.05 + this.#r() * 0.9 - (varco < 1.1 && !lancio ? 2 : 0);
      if (voto > meglio) { meglio = voto; chi = k; alto = lancio; mx = x; mz = z; }
    }
    if (chi < 0 || (!u.portiere && meglio < 0.9 && this.#attesa > -1.2)) { if (chi < 0) this.#attesa = 0.4; return; }
    if (u.portiere && this.#r() < 0.45) { alto = true; mx = u.x + v * (15 + this.#r() * 6); mz = (this.#r() - 0.5) * 14; chi = -1; } // rilancio lungo
    const sbaglio = (alto ? 0.09 : 0.055) * Math.hypot(mx - u.x, mz - u.z), x = mx + (this.#r() - 0.5) * 2 * sbaglio, z = mz + (this.#r() - 0.5) * 2 * sbaglio, dist = Math.hypot(x - u.x, z - u.z);
    u.giro = Math.atan2(x - u.x, z - u.z); this.#calcia(i, x, z, alto ? stringi(dist / 10.5, 0.8, 1.7) : 0); this.#atteso = chi; if (!u.portiere && this.#r() < 0.5) this.#corsa = { chi: i, fino: this.#t + 2.5 }; // passa e si butta dentro
  }
  #tira(i: number, testa = false) {
    const u = this.uomini[i]!, s = u.squadra, v = verso(s), b = this.palla, k = (1 - s) * 11, p = this.uomini[k]!, px = v * (L - 0.55), T = Math.max(0.35, Math.abs(px - b.x) / (testa ? 10 : 14.5)), caso = this.#r(), lato = this.#r() < 0.5 ? -1 : 1;
    const esito: Tiro['esito'] = caso < 0.3 ? 'fuori' : caso < 0.36 ? 'palo' : caso < 0.68 ? 'presa' : 'respinta', arriva = 0.9 + T * 3.4;
    let z = stringi(p.z + (this.#r() * 2 - 1) * arriva, -P + 0.35, P - 0.35), y = 0.35 + this.#r() * 1.5; if (esito === 'fuori') { const sopra = this.#r() < 0.4; z = sopra ? lato * this.#r() * 2 : lato * (P + 0.7 + this.#r() * 1.8); y = sopra ? H + 0.9 + this.#r() : 0.3 + this.#r() * 1.6; } if (esito === 'palo') { z = lato * P; y = 0.6 + this.#r(); }
    u.giro = Math.atan2(px - b.x, z - b.z); this.#calcia(i, px, z, T, testa ? 'testa' : 'calcio'); b.vy = (y - b.y) / T + (G * T) / 2; this.#tiro = { portiere: k, z, y, esito, tuffo: false }; this.conti.tiri++; this.#atteso = -1;
  }

  // ---- il pallone è di nessuno
  #libera() {
    const b = this.palla, q = this.#tiro;
    if (q) {
      const p = this.uomini[q.portiere]!, v = -verso(p.squadra), manca = (v * (L - 0.55) - b.x) / (b.vx || 0.01), lontano = q.z - p.z;
      if (!q.tuffo && q.esito !== 'fuori' && manca < 0.42 && Math.abs(lontano) > 0.75) { q.tuffo = true; this.#gesto(q.portiere, 'tuffo', 1.35, Math.sign(lontano)); }
      if (b.x * v < L - 0.75) return;
      if (q.esito === 'presa' || q.esito === 'respinta') {
        this.conti.parate++; this.#tiro = null; const l = Math.sign(q.z) || 1;
        if (q.esito === 'presa') { this.ultimo = q.portiere; this.#prende(q.portiere, true); this.#attesa += 1; return; }
        this.ultimo = q.portiere; this.#calciato = this.#t; this.#letto = -1; b.vx = v * (this.#r() < 0.5 ? 0.8 : -3); b.vz = l * 8; b.vy = 3.5;
      } else if (q.esito === 'palo') { this.#tiro = null; b.vx *= -0.45; b.vz = -Math.sign(q.z) * (1 + this.#r() * 3); this.#letto = -1; } else this.#tiro = null;
      return;
    }
    const area = Math.abs(b.x) > L - CAMPO.area * 1.6 && Math.abs(b.z) < CAMPO.areaLarga, veloce = Math.hypot(b.vx, b.vz) > 8;
    const vicini = this.uomini.slice(0, 22).map((_, i) => i).filter((i) => !(i === this.ultimo && this.#t - this.#calciato < 0.55) && this.uomini[i]!.perso <= 0 && this.#lontano(i, b.x, b.z) < (this.uomini[i]!.portiere ? 1 : 0.72)).sort((i, k) => this.#lontano(i, b.x, b.z) - this.#lontano(k, b.x, b.z));
    for (const i of vicini) {
      const u = this.uomini[i]!, v = verso(u.squadra), casa = this.#inArea(u.squadra, b.x, b.z);
      if (u.portiere) { if (casa && b.y < 2.4) { this.#prende(i, this.uomini[this.ultimo]!.squadra !== u.squadra || this.ultimo === i); return; } if (b.y < 1) { this.#prende(i); return; } continue; }
      if (area && b.y > 1.25 && b.y < 2.25 && b.vy < 0) { // di testa: chi attacca verso la porta, chi difende la allontana
        if (this.#provati.has(i)) continue; this.#provati.add(i); if (this.#r() > 0.6) continue;
        if (casa) this.#calcia(i, u.x + v * (6 + this.#r() * 5), stringi(u.z + (this.#r() - 0.5) * 12, -W - 1, W + 1), 0.9, 'testa'); else { this.#tira(i, true); } this.#atteso = -1; return;
      }
      if (b.y > 1.3) continue;
      if (veloce && i !== this.#atteso) { if (this.#provati.has(i)) continue; this.#provati.add(i); if (this.#r() > 0.3) continue; }
      this.#prende(i); return;
    }
  }
  #inArea(s: number, x: number, z: number) { return -verso(s) * x > L - CAMPO.area * 1.9 && Math.abs(z) < CAMPO.areaLarga; }
  #esce() {
    const b = this.palla, s = this.uomini[this.ultimo]!.squadra as 0 | 1;
    if (Math.abs(b.x) > L + R) { const di = b.x < 0 ? 0 : 1; if (s === di) { this.conti.angoli++; this.#riprendi('angolo', Math.sign(b.x) * (L - 0.2), Math.sign(b.z) * (W - 0.2), (1 - di) as 0 | 1); } else { this.conti.rinvii++; this.#riprendi('rinvio', Math.sign(b.x) * (L - CAMPO.piccola), Math.sign(b.z) * 1.6, di); } }
    else if (Math.abs(b.z) > W + R) { this.conti.rimesse++; this.#riprendi('rimessa', stringi(b.x, -L + 1, L - 1), Math.sign(b.z) * (W + 0.25), (1 - s) as 0 | 1); }
  }

  // ---- palle ferme
  #riprendi(tipo: Ripresa['tipo'], x: number, z: number, squadra: 0 | 1) {
    const chi = tipo === 'rinvio' ? squadra * 11 : tipo === 'inizio' ? squadra * 11 + 10 : this.#campo(squadra).reduce((a, k) => (this.#lontano(k, x, z) < this.#lontano(a, x, z) ? k : a)), b = this.palla;
    this.fase = 'raccolta'; this.possesso = -1; this.mani = false; this.#tiro = null; this.#atteso = -1; this.#ripresa = { tipo, squadra, x, z, chi, t: 0, da: [b.x, b.y, b.z], pronto: 0 }; if (tipo !== 'inizio') this.#gesto(z > 0 === (tipo === 'rimessa') ? 23 : 24, 'segnala', 1.4);
  }
  #raccogli(dt: number) {
    const q = this.#ripresa!, b = this.palla, u = this.uomini[q.chi]!, prima = q.t; q.t += dt;
    if (q.t < 0.7) { b.x += b.vx * dt; b.z += b.vz * dt; b.vx *= 0.95; b.vz *= 0.95; b.y = Math.max(R, b.y - 6 * dt); q.da = [b.x, b.y, b.z]; return; } // finisce la corsa contro i cartelloni
    const k = stringi((q.t - 0.7) / 0.9, 0, 1), alto = q.tipo === 'rimessa' ? 1 : R; // il raccattapalle la rimette al suo posto
    if (k < 1 || prima < 1.6) { b.x = q.da[0] + (q.x - q.da[0]) * k; b.z = q.da[2] + (q.z - q.da[2]) * k; b.y = q.da[1] + (alto - q.da[1]) * k + Math.sin(k * Math.PI) * 1.6; b.vx = b.vy = b.vz = 0; }
    const via = q.tipo === 'inizio' ? 2.8 : q.tipo === 'rimessa' ? 1.9 : 3; if (k < 1 || this.#lontano(q.chi, q.x, q.z) > 0.75 || q.t < via) return;
    if (!q.pronto) { q.pronto = this.#t; const [cx, cz] = q.tipo === 'angolo' ? [q.x * 0.7, 0] : [verso(q.squadra) * 4 + q.x * 0.8, q.z * 0.3]; u.giro = Math.atan2(cx - u.x, cz - u.z); if (q.tipo === 'rimessa') { this.possesso = q.chi; this.mani = true; this.#gesto(q.chi, 'rimessa', 1.1); } return; }
    if (this.#t - q.pronto < (q.tipo === 'rimessa' ? 0.75 : 0.4)) return;
    const v = verso(q.squadra), mio = (peso: (k: number) => number) => this.#campo(q.squadra).filter((i) => i !== q.chi).sort((i, j) => peso(i) - peso(j))[0]!; this.fase = 'gioco'; this.#ripresa = null; this.ultimo = q.chi;
    if (q.tipo === 'angolo') { const x = v * (L - 1.6 - this.#r() * 2.4), z = -Math.sign(q.z) * (this.#r() * 2.4 - 0.8); this.#calcia(q.chi, x, z, 1.15); this.#cross = { fino: this.#t + 1.7, squadra: q.squadra, lato: Math.sign(q.x) }; this.#atteso = this.#caccia[q.squadra]!; return; }
    if (q.tipo === 'rinvio' && this.#r() < 0.6) { this.#calcia(q.chi, q.x + v * (15 + this.#r() * 6), (this.#r() - 0.5) * 14, 1.6); return; }
    const libero = (i: number) => { const m = this.uomini[i]!, d = this.#lontano(i, q.x, q.z), solo = Math.min(...this.#campo(1 - q.squadra).map((o) => this.#lontano(o, m.x, m.z))); return Math.abs(d - (q.tipo === 'rinvio' ? 7 : 4)) - Math.min(solo, 3); }, chi = mio(libero), m = this.uomini[chi]!;
    this.#calcia(q.chi, m.x + m.vx * 0.3, m.z + m.vz * 0.3, q.tipo === 'rimessa' ? 0.62 : 0, q.tipo === 'rimessa' ? 'niente' : 'calcio'); this.#atteso = chi;
  }

  // ---- dove va ognuno
  /** La squadra che attacca, anche a pallone libero. */
  #attacca(): number { return this.#ripresa ? this.#ripresa.squadra : this.uomini[this.possesso >= 0 ? this.possesso : this.ultimo]!.squadra; }
  #meta(i: number): [number, number, number] {
    const u = this.uomini[i]!, b = this.palla, s = u.squadra, q = this.#ripresa;
    if (this.fase === 'fermo') return this.#raccolti(i);
    if (s === 2) return i === 22 ? this.#arbitro() : this.#assistente(i);
    const v = verso(s), qua = (x: number) => (x * v + L) / (2 * L), attacca = this.#attacca() === s, io = i % 11;
    if (q?.chi === i) return [q.x - (q.tipo === 'rimessa' ? 0 : Math.sin(u.giro) * 0.45), q.z + (q.tipo === 'rimessa' ? 0 : -Math.cos(u.giro) * 0.45), 4.2];
    if (io === 0) return this.#portiere(i);
    if (q?.tipo === 'inizio') { const [x, z] = this.#schierati(i); return [x, z, 3.4]; }
    if (q?.tipo === 'angolo') return this.#angolo(i, attacca, Math.sign(q.x));
    if (this.fase === 'gioco' && !this.#tiro) {
      if (this.possesso === i) return this.#porta(i);
      if (this.possesso < 0 && this.#caccia[s] === i) { const a = this.#arriva(i), suo = this.#atteso >= 0 && this.uomini[this.#atteso]!.squadra !== s ? this.#arriva(this.#atteso).t : 9; if (a.t < suo + 0.1) return [a.x, a.z, SCATTO]; }
      if (this.possesso < 0 && this.#t < this.#cross.fino) return this.#angolo(i, s === this.#cross.squadra, this.#cross.lato);
      if (!attacca && this.possesso >= 0) { // il più vicino va a prenderlo, il secondo copre dietro di lui
        const c = this.uomini[this.possesso]!, ordine = this.#campo(s).sort((a, k) => this.#lontano(a, c.x - v * 1.2, c.z) - this.#lontano(k, c.x - v * 1.2, c.z)), gx = -v * L - c.x, gz = -c.z, l = Math.hypot(gx, gz) || 1;
        if (!this.mani && ordine[0] === i) return [c.x + (gx / l) * 0.35 + c.vx * 0.25, c.z + (gz / l) * 0.35 + c.vz * 0.25, 4.2]; if (!this.mani && ordine[1] === i) return [c.x + (gx / l) * 3.2, c.z + (gz / l) * 3.2, 3.8];
      }
    }
    // La squadra si muove insieme: la linea sale e scende col pallone, larga quando attacca, stretta quando difende
    const [a, w] = MODULI[s]![io]!, p = qua(b.x), dietro = attacca ? stringi(p - 0.27, 0.16, 0.5) : stringi(p - 0.24, 0.1, 0.4), davanti = attacca ? stringi(p + 0.2, 0.52, 0.88) : dietro + 0.33;
    let avanti = dietro + (davanti - dietro) * a; const taglia = this.#corsa.chi === i && this.#t < this.#corsa.fino && attacca; if (taglia) avanti += 0.16;
    const linea = this.#ultimaLinea(1 - s); if (attacca) avanti = Math.min(avanti, Math.max(p - 0.01, qua(linea) - 0.012)); // niente fuorigioco
    let z = w * W * (attacca ? 0.9 : 0.62) + b.z * (attacca ? 0.12 : 0.34); if (q?.tipo === 'rimessa' && Math.abs(q.x - (avanti * 2 - 1) * L * v) < 7) z += (b.z - z) * 0.3;
    return [(stringi(avanti, 0.06, 0.95) * 2 - 1) * L * v, stringi(z, -W + 0.6, W - 0.6), taglia ? 4.4 : 3.5];
  }
  #porta(i: number): [number, number, number] {
    const u = this.uomini[i]!, v = verso(u.squadra); if (u.portiere) return [stringi(u.x + v * 0.6, -L + 0.8, L - 0.8), u.z * 0.8, 1.2];
    let x = v * L - u.x, z = -u.z * 0.45, l = Math.hypot(x, z) || 1; x /= l; z /= l;
    for (const k of this.#campo(1 - u.squadra)) { const o = this.uomini[k]!, dx = u.x - o.x, dz = u.z - o.z, d = Math.hypot(dx, dz); if (d < 3 && d > 0.01) { x += (dx / d) * (3 - d) * 0.35; z += (dz / d) * (3 - d) * 0.5; } } // cerca lo spazio
    l = Math.hypot(x, z) || 1; return [stringi(u.x + (x / l) * 3, -L + 1.2, L - 1.2), stringi(u.z + (z / l) * 3, -W + 0.9, W - 0.9), 3.3];
  }
  /** Il penultimo uomo della squadra s: di lì in là è fuorigioco. */
  #ultimaLinea(s: number) { const v = verso(s), xs = Array.from({ length: 11 }, (_, k) => this.uomini[s * 11 + k]!.x * v).sort((a, b) => a - b); return Math.min(0, xs[1]!) * v; }
  /** Il portiere sta fra il pallone e la porta: più avanti quando si gioca lontano, sulla riga quando si tira; esce sui palloni suoi. */
  #portiere(i: number): [number, number, number] {
    const s = this.uomini[i]!.squadra, v = verso(s), b = this.palla, gx = -v * L, t = this.#tiro;
    if (this.possesso === i) return this.#porta(i);
    if (t && t.portiere === i) return [gx + v * 0.55, t.esito === 'fuori' ? t.z * 0.6 : t.tuffo ? t.z - this.uomini[i]!.lato * 0.75 : t.z, t.tuffo ? 5.6 : 3.4];
    if (this.fase === 'gioco' && this.possesso < 0) { const a = this.#arriva(i); if (this.#inArea(s, a.x, a.z) && a.t < Math.min(...this.#campo(1 - s).map((k) => this.#arriva(k).t)) - 0.1) return [a.x, a.z, SCATTO]; }
    const dx = b.x - gx, d = Math.hypot(dx, b.z) || 1, fuori = stringi(d * 0.11, 0.6, 3); return [gx + (dx / d) * fuori + v * 0.1, stringi((b.z / d) * fuori * 1.25, -P + 0.3, P - 0.3), 3.2];
  }
  #angolo(i: number, attacca: boolean, lato: number): [number, number, number] {
    const io = i % 11, POSTI: [number, number][] = attacca ? [[0, 0], [16, -5], [3.2, -0.6], [2.4, 1.2], [18, 4], [5.6, 3.6], [8, -1], [4.4, 1.9], [3, -2.4], [1.7, 0.2], [2.4, -1.4]] : [[0, 0], [0.6, -1.9], [1.8, -0.7], [1.7, 0.9], [0.6, 1.9], [2.7, 1.9], [3, -0.2], [3.7, 1.1], [2.6, -2.2], [9, 2], [15, -1]], [x, z] = POSTI[io]!;
    return [lato * (L - x), z, 3.8];
  }
  #arbitro(): [number, number, number] { const b = this.palla, v = verso(this.#attacca()); return [stringi(b.x - v * 3.4, -L + 4, L - 4), stringi(b.z + (b.z > 0 ? -3.2 : 3.2), -W + 2, W - 2), 3.8]; }
  #assistente(i: number): [number, number, number] { const su = i === 23 ? 1 : -1, linea = this.#ultimaLinea(su > 0 ? 1 : 0), b = this.palla.x; return [su > 0 ? stringi(Math.max(linea, b), 0, L) : stringi(Math.min(linea, b), -L, 0), su * (W + 0.55), 4.2]; }
  /** Gioco fermo: l'arbitro a metà campo col pallone, le due squadre raccolte ognuna nella sua metà. */
  #raccolti(i: number): [number, number, number] {
    this.palla.vx = this.palla.vy = this.palla.vz = 0; if (i === 22) { const b = this.palla; b.x += (0.5 - b.x) * 0.02; b.z *= 0.98; b.y = R; return [0, 0, 2.2]; } if (i > 22) return [i === 23 ? 1.3 : -1.3, 0.5, 2.2];
    const s = i < 11 ? 0 : 1, k = i % 11, a = (k * 2.4 + s) % 6.28, r = 0.9 + Math.sqrt(k) * 0.72; return [-verso(s) * 5.2 + Math.cos(a) * r, 0.6 + Math.sin(a) * r * 1.15, 1.7];
  }

  /** PO-210: due uomini non stanno nello stesso posto. Si scosta la terna; fra giocatori un po' per uno, ma non chi ha il pallone o è a terra. */
  #spazio() {
    if (spento('C210C01')) return; const peso = (i: number) => (i > 21 ? 1 : i === this.possesso || this.uomini[i]!.gesto === 'tuffo' || this.uomini[i]!.gesto === 'rimessa' ? 0 : 0.02);
    for (let i = 0; i < this.uomini.length; i++) for (let k = i + 1; k < this.uomini.length; k++) {
      const a = this.uomini[i]!, b = this.uomini[k]!, x = b.x - a.x, z = b.z - a.z, l = Math.hypot(x, z), pa = peso(i), pb = peso(k); if (l >= VICINI || pa + pb === 0) continue;
      const ux = l > 0.01 ? x / l : 1, uz = l > 0.01 ? z / l : 0, d = VICINI - l, passo = (p: number) => Math.min(p === 1 ? 2 * PASSETTO : PASSETTO, (d * p) / (pa + pb)), da = passo(pa), db = passo(pb); a.x -= ux * da; a.z -= uz * da; b.x += ux * db; b.z += uz * db;
    }
  }
  #cammina(i: number, dt: number) {
    const u = this.uomini[i]!, b = this.palla; let [x, z, max] = this.#meta(i); const terra = u.gesto === 'tuffo' && u.g > 0.55; if (u.perso > 0) max *= 0.35; if (terra) max = 0; if (u.gesto === 'rimessa') max = 0;
    const dx = x - u.x, dz = z - u.z, d = Math.hypot(dx, dz), era = Math.hypot(u.vx, u.vz), corre = this.possesso === i || this.#caccia.includes(i) && this.possesso < 0;
    let va = corre ? max : Math.min(max, d * 1.5); if (d < (era < 0.3 ? 0.75 : 0.18) && !corre && u.gesto !== 'tuffo' && this.#ripresa?.chi !== i) va = 0; // chi è a posto sta fermo: niente passi a vuoto
    let vx = d > 0.01 ? (dx / d) * Math.min(va, d * 8) : 0, vz = d > 0.01 ? (dz / d) * Math.min(va, d * 8) : 0;
    if (va > 0 || era > 0.3) for (const o of this.uomini) { if (o === u) continue; const ox = u.x - o.x, oz = u.z - o.z, l = Math.hypot(ox, oz); if (l < 0.8 && l > 0.01) { vx += (ox / l) * (0.8 - l) * 4; vz += (oz / l) * (0.8 - l) * 4; } }
    const ax = vx - u.vx, az = vz - u.vz, a = Math.hypot(ax, az), k = a > 0 ? Math.min(1, ((u.gesto === 'tuffo' ? 40 : 11) * dt) / a) : 0; u.vx += ax * k; u.vz += az * k;
    const ora = Math.hypot(u.vx, u.vz), tetto = u.gesto === 'tuffo' ? 5.6 : SCATTO; if (ora > tetto) { u.vx *= tetto / ora; u.vz *= tetto / ora; }
    u.x += u.vx * dt; u.z += u.vz * dt; u.passo += Math.min(ora, tetto) * dt * 2.7;
    // Chi corre guarda dove va; chi è fermo o si sposta piano guarda il pallone, come il portiere e la terna
    const guarda = this.fase === 'fermo' ? (ora > 0.6 ? Math.atan2(u.vx, u.vz) : i === 22 ? 0 : Math.atan2(-u.x, -u.z)) : (ora > 1.9 && !u.portiere && u.squadra < 2) || ora > 3.6 || this.possesso === i ? (ora > 0.4 ? Math.atan2(u.vx, u.vz) : u.giro) : Math.atan2(b.x - u.x, b.z - u.z);
    if (u.gesto === 'calcio' && u.g < 0.3 || u.gesto === 'rimessa' || u.gesto === 'tuffo') return; const gira = Math.atan2(Math.sin(guarda - u.giro), Math.cos(guarda - u.giro)); u.giro += stringi(gira, -9 * dt, 9 * dt);
    if (u.portiere && u.gesto === 'niente' && this.possesso !== i && this.fase === 'gioco' && Math.abs(b.x - u.x) < 13 && ora < 2) this.#gesto(i, 'pronto', 0.3);
    if (this.mani && this.possesso === i && u.gesto === 'niente') this.#gesto(i, 'presa', 9);
    if (u.gesto === 'presa' && this.possesso !== i) u.gesto = 'niente';
  }
}

/** Rosso C200P01: com'era prima, il pallone gira da solo e tutti gli vanno dietro a passo di marcia. */
export function aVuoto(c: Calcio, t: number, siGioca: boolean) {
  c.fase = 'gioco'; const g = siGioca ? 1 : 0, b = c.palla; b.x = (14 * Math.sin(t * 0.43) + 3 * Math.sin(t * 1.7)) * g; b.z = 8 * Math.sin(t * 0.71 + 1) * g; b.y = 0.7 + Math.abs(Math.sin(t * 2.3)) * 1.4 * g;
  c.uomini.slice(0, 22).forEach((u, i) => { const [a, w] = MODULI[0]![i % 11]!, v = i < 11 ? 1 : -1, x = -v * (18 - 16 * a), z = w * 9, forte = i % 11 ? 0.42 : 0.08, o = Math.sin(t * 0.9 + i * 1.7) * 1.2 * g; u.x = x + (b.x - x) * forte * g + o; u.z = z + (b.z - z) * forte * g + o * 0.6; u.giro = Math.atan2(b.x - u.x, b.z - u.z); u.passo = t * 7 + i; });
}

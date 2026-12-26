// 3D (PO-173): la sala operativa. Una stanza in alto davanti allo stadio: vetrata, consolle coi monitor, lampada, chi gioca e il
// vice. La città che si vede dalla finestra è quella vera della scena, non un disegno.
import { AdditiveBlending, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, SRGBColorSpace } from 'three';
import { token } from '../mappa/sfondo.ts';
import { macchia } from './arredo3d.ts';
import { CUBO, TUBO } from './forme.ts';
import { col, Costruttore, posa } from './materiali.ts';
import { Personaggio, type Umore } from './personaggi.ts';

/** Il pavimento della sala, in coordinate della scena. */
export const SALA = { x: 0, y: 30, z: 112 } as const;
export type ChiInSala = 'm' | 'f' | 'scelta' | 'vice';

function monitor(tipo: number): CanvasTexture {
  const c = document.createElement('canvas'); c.width = 192; c.height = 120; const f = c.getContext('2d')!, k = (n: string) => token(n);
  f.fillStyle = k('--tre-divisa'); f.fillRect(0, 0, 192, 120); f.lineWidth = 4; f.lineJoin = 'round';
  if (tipo === 0) { f.strokeStyle = k('--ciano'); f.strokeRect(46, 30, 100, 60); f.beginPath(); f.moveTo(96, 30); f.lineTo(96, 90); f.stroke(); f.beginPath(); f.arc(96, 60, 13, 0, 7); f.stroke(); [['--tensione-0', 24, 60], ['--tensione-3', 168, 60], ['--tensione-1', 96, 106]].forEach(([n, x, y]) => { f.fillStyle = k(n as string); f.beginPath(); f.arc(x as number, y as number, 9, 0, 7); f.fill(); }); }
  else if (tipo === 1) { f.strokeStyle = k('--giallo'); f.beginPath(); [80, 70, 84, 46, 58, 30, 40, 22].forEach((y, i) => (i ? f.lineTo(12 + i * 24, y) : f.moveTo(12, y))); f.stroke(); f.fillStyle = k('--ciano'); for (let i = 0; i < 8; i++) f.fillRect(10 + i * 23, 108 - ((i * 7) % 5) * 5, 12, 6 + ((i * 7) % 5) * 5); }
  else { for (let i = 0; i < 4; i++) { f.fillStyle = k(['--magenta', '--bianco', '--ciano', '--bianco'][i]!); f.fillRect(14, 16 + i * 25, 16, 13); f.fillStyle = k('--tre-cemento-scuro'); f.fillRect(40, 18 + i * 25, 100 - ((i * 31) % 50), 8); } }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export class Sala {
  readonly gruppo = new Group(); readonly #tutti: Record<'m' | 'f' | 'vice', Personaggio>; readonly #ufficio = new Group(); readonly #bar = new Group(); readonly #luce = new PointLight(0xffffff, 16, 16, 1.3); #chi: ChiInSala = 'm'; #parlano = false;
  constructor() {
    let c = new Costruttore(); const muro = col('muro-sala'), scuro = col('inchiostro'), ferro = col('ferro'), legno = col('legno'), box = (t: Parameters<Costruttore['aggiungi']>[1], x: number, y: number, z: number, w: number, h: number, d: number, tratto = 0.05) => c.aggiungi(CUBO, t, posa(x, y, z, w, h, d), tratto);
    // Pavimento, davanzale, stipiti e architrave: in mezzo la vetrata
    box(col('pavimento-sala'), 0, -0.3, 0, 17, 0.3, 11, 0.02); box(muro, 0, 0, -4.1, 17, 0.95, 0.4); box(muro, 0, 5, -4.1, 17, 1.6, 0.4); for (const s of [-1, 1]) { box(muro, s * 7.6, 0, -4.1, 2, 6, 0.4); box(muro, s * 8.4, 0, 0, 0.3, 6.6, 9, 0.02); }
    for (const x of [-2.2, 2.2]) box(scuro, x, 0.95, -4.1, 0.16, 4.1, 0.2, 0.02); box(scuro, 0, 0.95, -4.05, 13.4, 0.12, 0.5, 0.02); box(muro.clone().multiplyScalar(0.6), 0, 6.5, 0, 17, 0.2, 10, 0);
    this.gruppo.add(c.fine(false), this.#ufficio, this.#bar); this.#arredaBar();
    // Consolle con quattro monitor, bassa: non copre lo stadio
    c = new Costruttore(); box(legno, 0, 0, -3, 11, 1.12, 1.3); box(scuro, 0, 1.12, -3, 11.2, 0.1, 1.5, 0.02);
    [-4.4, -3, 3, 4.4].forEach((x, i) => { const g = x < 0 ? 0.35 : -0.35; c.aggiungi(CUBO, scuro, posa(x, 1.35, -3.1, 1.3, 0.86, 0.1, g), 0.035).aggiungi(CUBO, ferro, posa(x, 1.2, -3.15, 0.14, 0.3, 0.14), 0.02); const m = new Mesh(new PlaneGeometry(1.18, 0.74), new MeshBasicMaterial({ map: monitor(i % 3) })); m.position.set(x + Math.sin(g) * 0.07, 1.78, -3.1 + Math.cos(g) * 0.07); m.rotation.y = g; this.#ufficio.add(m); });
    box(col('--bianco'), 1.5, 1.22, -2.7, 0.16, 0.2, 0.16, 0.025); box(col('--giallo'), -1.7, 1.22, -2.75, 0.6, 0.05, 0.42, 0.02); box(col('--bianco'), -1.6, 1.27, -2.72, 0.5, 0.03, 0.36, 0.01); // la tazza del vice, i verbali
    // Bacheca, armadietto, lampada
    box(legno, -7.3, 1.9, -3.8, 1.5, 1.9, 0.1, 0.04); for (let i = 0; i < 6; i++) box(col(['--giallo', '--bianco', '--ciano', '--magenta'][i % 4]!), -7.7 + (i % 3) * 0.42, 2.2 + Math.floor(i / 3) * 0.75, -3.73, 0.32, 0.44, 0.03, 0.012);
    box(ferro, 7.4, 0, -3.3, 1.4, 3.1, 0.9); for (let i = 0; i < 3; i++) box(scuro, 7.4, 0.7 + i * 0.95, -2.83, 0.4, 0.07, 0.05, 0);
    c.aggiungi(TUBO, scuro, posa(0, 5.2, -0.8, 0.06, 1.3, 0.06), 0.01).aggiungi(TUBO, col('--giallo'), posa(0, 4.98, -0.8, 1.5, 0.32, 1.5), 0.035);
    this.#ufficio.add(c.fine(false));
    const alone = new Mesh(new PlaneGeometry(4, 4), new MeshBasicMaterial({ map: macchia(), color: col('lampione'), transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false, fog: false })); alone.position.set(0, 4.8, -0.6);
    const riflesso = (x: number, w: number) => { const m = new Mesh(new PlaneGeometry(w, 6), new MeshBasicMaterial({ color: col('--bianco'), transparent: true, opacity: 0.045, depthWrite: false, side: DoubleSide, fog: false })); m.position.set(x, 3, -4); m.rotation.z = -0.45; return m; };
    this.gruppo.add(alone, riflesso(-4.4, 0.8), riflesso(4.9, 1.3)); this.#luce.position.set(0, 4.6, 2.4); this.#luce.color = col('lampione').lerp(col('--bianco'), 0.5); /* PO-191: meno gialla, o il blu delle divise diventa verde */ this.gruppo.add(this.#luce);
    this.#tutti = { m: new Personaggio({ chi: 'm' }), f: new Personaggio({ chi: 'f' }), vice: new Personaggio({ chi: 'vice' }) }; this.gruppo.add(...Object.values(this.#tutti).map((x) => x.gruppo));
    this.gruppo.position.set(SALA.x, SALA.y, SALA.z); this.chi('m'); this.gruppo.visible = false;
  }
  /** Il bar dell'ultima sera: stessa vetrina sullo stadio, bancone con le tazzine, sgabelli, bottiglie, lampade. */
  #arredaBar() {
    const c = new Costruttore(), box = (n: string, x: number, y: number, z: number, w: number, h: number, d: number, tratto = 0.04) => c.aggiungi(CUBO, col(n), posa(x, y, z, w, h, d), tratto), tubo = (n: string, x: number, y: number, z: number, r: number, h: number, tratto = 0.025) => c.aggiungi(TUBO, col(n), posa(x, y, z, r, h, r), tratto);
    box('mattone-2', 0, 0, 0.95, 7, 1.3, 0.8); box('legno', 0, 1.3, 0.95, 7.3, 0.14, 1.05); for (const x of [-0.35, 0.35]) { tubo('--bianco', x, 1.44, 0.95, 0.3, 0.04, 0.015); tubo('--bianco', x, 1.48, 0.95, 0.17, 0.17, 0.018); }
    for (const x of [-4.6, 4.6]) { box('legno', x, 0, -3.3, 2.6, 4.2, 0.6); for (let r = 0; r < 3; r++) { box('inchiostro', x, 0.9 + r * 1.05, -2.98, 2.3, 0.85, 0.06, 0); for (let i = 0; i < 5; i++) tubo(['--ciano', 'mattone-1', '--giallo', 'erba', '--magenta'][(i + r) % 5]!, x - 0.88 + i * 0.44, 0.92 + r * 1.05, -2.85, 0.22, 0.5 + ((i * 3 + r) % 3) * 0.08, 0.018); } }
    for (const x of [-2.4, 2.4]) { tubo('inchiostro', x, 0, -1.2, 0.12, 1, 0.01); tubo('--magenta', x, 1, -1.2, 0.7, 0.16); }
    for (const x of [-2.6, 2.6]) { tubo('inchiostro', x, 4.3, 0, 0.05, 2.2, 0); tubo('--magenta', x, 4, 0, 0.8, 0.35); }
    this.#bar.add(c.fine(false)); this.#bar.visible = false;
  }
  /** Ufficio oppure bar. */
  posto(bar: boolean) { this.#ufficio.visible = !bar; this.#bar.visible = bar; }
  /** Chi c'è in sala: chi gioca e il vice, il vice da solo, oppure i due protagonisti fra cui scegliere. */
  chi(k: ChiInSala) {
    this.#chi = k; const { m, f, vice } = this.#tutti, metti = (p: Personaggio, si: boolean, x: number, giro: number) => { p.gruppo.visible = si; p.gruppo.position.set(x, 0, 0); p.gruppo.rotation.y = giro; };
    if (k === 'scelta') { metti(f, true, -0.95, 0.22); metti(m, true, 0.95, -0.22); metti(vice, false, 0, 0); return; }
    metti(m, k === 'm', -0.95, 0.3); metti(f, k === 'f', -0.95, 0.3); metti(vice, true, k === 'vice' ? 0 : 0.95, k === 'vice' ? 0.12 : -0.3);
  }
  get presenti() { return this.#chi; }
  /** «subito» falso: espressione e braccia cambiano sotto gli occhi. */
  umore(tu: Umore, vice: Umore = tu, subito = true) { const { m, f, vice: v } = this.#tutti; m.umore(tu, subito); f.umore(tu, subito); v.umore(vice, subito); }
  /** Chiacchierano: prima il vice, poi chi gioca, poi si tace un momento. */
  chiacchiera(si: boolean) { this.#parlano = si; }
  muovi(t: number) {
    const giro = t % 7.5, { m, f, vice } = this.#tutti; vice.voce(this.#parlano && giro < 2.8); for (const x of [m, f]) x.voce(this.#parlano && giro > 3.3 && giro < 5.4);
    if (this.gruppo.visible) for (const x of Object.values(this.#tutti)) if (x.gruppo.visible) x.muovi(t);
  }
}

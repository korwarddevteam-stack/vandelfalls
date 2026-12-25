// 3D (PO-173): i personaggi da vicino. Chi gioca (responsabile o responsabile donna) e il vice Malvasi (D-054), coi segni che
// hanno nei disegni di prima: divisa azzurra e cravatta, divisa scura, berretto e baffi. Alti circa 3,4 unità, si muovono a pezzi.
import { CapsuleGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, type BufferGeometry, type Color } from 'three';
import { CUBO, TUBO } from './forme.ts';
import { col, Costruttore, posa } from './materiali.ts';

export type Umore = 'calmo' | 'fiero' | 'teso' | 'sconfitto';
const TESTA = new SphereGeometry(0.5, 20, 16), PALLA = new SphereGeometry(0.5, 12, 9), ARTO = new CapsuleGeometry(0.5, 1.4, 4, 10), TRONCO = new CylinderGeometry(0.5, 0.4, 1, 18), CALOTTA = new SphereGeometry(0.5, 20, 9, 0, Math.PI * 2, 0, Math.PI * 0.52), ANELLO = new TorusGeometry(0.5, 0.09, 6, 20).rotateX(Math.PI / 2);

export interface Aspetto { chi: 'm' | 'f' | 'vice' }

export class Personaggio {
  readonly gruppo = new Group(); #testa = new Group(); #busto = new Group(); #braccia: Record<'sx' | 'dx', { spalla: Group; gomito: Group }>; #ciglia: Group; #bocche: Record<'su' | 'dritta' | 'giu', Group>; #palpebre: Group; #aperta: Group; #posa = new Map<Group, [number, number, number]>(); #prima: number | null = null; #voce = false; #fase: number; #umore: Umore = 'calmo'; #bocca: 'su' | 'dritta' | 'giu' = 'dritta'; readonly chi: Aspetto['chi'];
  constructor(a: Aspetto) {
    this.chi = a.chi; this.#fase = a.chi === 'vice' ? 2.1 : 0.4;
    const vice = a.chi === 'vice', donna = a.chi === 'f', giacca = vice ? col('divisa-vice') : col('--ciano'), scuro = col('inchiostro'), pelle = col('pelle-1'), oro = col('--giallo'), bianco = col('--bianco'), chioma = col(donna ? 'capelli-2' : 'capelli-1');
    const nuovo = () => new Costruttore(), metti = (c: Costruttore, g: BufferGeometry, t: Color, x: number, y: number, z: number, w: number, h: number, d: number, tratto = 0.035) => c.aggiungi(g, t, posa(x, y, z, w, h, d), tratto);
    const sp = donna ? 0.54 : 0.64;

    // Gambe e tronco
    const corpo = nuovo(); for (const l of [-1, 1]) { metti(corpo, ARTO, scuro, l * 0.21, 0.62, 0, 0.32, 0.5, 0.34); metti(corpo, PALLA, scuro, l * 0.21, 0.1, 0.09, 0.32, 0.22, 0.52); }
    this.gruppo.add(corpo.fine());
    const b = nuovo(); metti(b, TRONCO, giacca, 0, 0.66, 0, sp * 2, 1.24, donna ? 0.66 : 0.76); metti(b, PALLA, giacca, 0, 1.24, 0, sp * 1.96, 0.42, 0.68);
    metti(b, TRONCO, scuro, 0, 0.1, 0, sp * 1.68, 0.14, donna ? 0.62 : 0.72, 0.02); metti(b, CUBO, oro, 0, 0.04, donna ? 0.29 : 0.34, 0.17, 0.13, 0.05, 0.015); // cinturone
    metti(b, TUBO, pelle, 0, 1.3, 0.02, 0.3, 0.3, 0.3, 0.02);
    metti(b, CUBO, bianco, 0, 0.98, 0.3, 0.32, 0.42, 0.09, 0.015); metti(b, CUBO, scuro, 0, 0.72, 0.36, 0.13, 0.64, 0.05, 0.012); // colletto e cravatta
    for (const l of [-1, 1]) { metti(b, CUBO, vice ? scuro : giacca, l * 0.32, 0.66, 0.31, 0.27, 0.2, 0.06, 0.018); metti(b, CUBO, scuro, l * (sp - 0.06), 1.3, 0, 0.34, 0.06, 0.32, 0.015); for (const k of [-0.05, 0.05]) metti(b, CUBO, oro, l * (sp - 0.06) + k, 1.355, 0, 0.045, 0.02, 0.3, 0); }
    if (!vice) { metti(b, PALLA, oro, -0.33, 1.02, 0.33, 0.21, 0.24, 0.07, 0.02); metti(b, PALLA, scuro, -0.33, 1.02, 0.36, 0.08, 0.1, 0.05, 0); }
    this.#busto.add(b.fine()); this.#busto.position.y = 1.02;

    // Testa
    const t = nuovo(); metti(t, TESTA, pelle, 0, 0.44, 0, 0.78, 0.92, 0.8); metti(t, PALLA, pelle, 0, 0.36, 0.4, donna ? 0.12 : 0.15, donna ? 0.15 : 0.19, 0.16, 0.014);
    for (const l of [-1, 1]) { metti(t, PALLA, pelle, l * 0.4, 0.42, 0, 0.14, 0.23, 0.17, 0.022); metti(t, PALLA, bianco, l * 0.16, 0.5, 0.335, 0.19, 0.17, 0.12, 0.012); metti(t, PALLA, scuro, l * 0.155, 0.495, 0.39, 0.085, 0.11, 0.06, 0); }
    if (vice) {
      metti(t, CALOTTA, scuro, 0, 0.6, 0, 0.88, 0.62, 0.9, 0.025); metti(t, TUBO, col('divisa-vice'), 0, 0.6, 0, 0.9, 0.15, 0.92, 0.02); metti(t, TUBO, scuro, 0, 0.6, 0.22, 0.8, 0.05, 0.84, 0.02); metti(t, PALLA, oro, 0, 0.78, 0.43, 0.19, 0.22, 0.08, 0.018);
      metti(t, PALLA, col('capelli-1'), -0.1, 0.245, 0.4, 0.25, 0.09, 0.12, 0.012); metti(t, PALLA, col('capelli-1'), 0.1, 0.245, 0.4, 0.25, 0.09, 0.12, 0.012); for (const l of [-1, 1]) metti(t, CUBO, col('capelli-1'), l * 0.375, 0.42, 0.02, 0.06, 0.24, 0.2, 0);
    } else {
      metti(t, CALOTTA, chioma, 0, 0.72, -0.09, 0.83, 0.56, 0.84, 0.025); metti(t, PALLA, chioma, 0, 0.6, -0.16, 0.84, 0.72, 0.66, 0.02); for (const [x, y, z, r] of [[-0.2, 0.86, 0.25, 0.34], [0.05, 0.9, 0.28, 0.38], [0.25, 0.84, 0.22, 0.3]] as const) metti(t, PALLA, chioma, x, y, z, r, r * 0.62, r, 0.02);
      if (donna) { metti(t, PALLA, chioma, 0, 0.42, -0.24, 0.82, 0.92, 0.5, 0.02); metti(t, ARTO, chioma, 0, 0.06, -0.4, 0.26, 0.36, 0.24, 0.02); metti(t, ANELLO, oro, 0, 0.3, -0.42, 0.26, 0.4, 0.26, 0.01); for (const l of [-1, 1]) metti(t, PALLA, oro, l * 0.42, 0.29, 0.03, 0.06, 0.06, 0.06, 0); }
      else for (const l of [-1, 1]) metti(t, CUBO, chioma, l * 0.385, 0.4, 0.02, 0.05, 0.26, 0.22, 0);
    }
    this.#testa.add(t.fine()); this.#testa.position.y = 1.5;
    const riga = (w: number, x: number, y: number, giro: number) => { const c = nuovo(); c.aggiungi(CUBO, vice || !donna ? col('capelli-1') : chioma, posa(0, 0, 0, w, 0.05, 0.06), 0); const g = c.fine(false); g.position.set(x, y, 0.4); g.rotation.z = giro; return g; };
    this.#ciglia = new Group(); this.#ciglia.add(riga(0.2, -0.17, 0.635, 0.05), riga(0.2, 0.17, 0.635, -0.05)); this.#testa.add(this.#ciglia);
    const bocca = (piega: number) => { const c = nuovo(); for (let i = -3; i <= 3; i++) c.aggiungi(PALLA, scuro, posa(i * 0.034, 0.15 + piega * (i * i - 4) * 0.0062, 0.372 - Math.abs(i) * 0.005, 0.064, 0.03, 0.05), 0); return c.fine(false); };
    this.#bocche = { dritta: bocca(0.25), su: bocca(1), giu: bocca(-1) }; this.#testa.add(...Object.values(this.#bocche));
    { const c = nuovo(); metti(c, PALLA, scuro, 0, 0, 0, 0.21, 0.19, 0.07, 0); metti(c, PALLA, col('--magenta'), 0, -0.045, 0.012, 0.13, 0.08, 0.06, 0); this.#aperta = c.fine(false); this.#aperta.position.set(0, vice ? 0.12 : 0.145, 0.365); this.#aperta.visible = false; this.#testa.add(this.#aperta); }
    const pal = nuovo(); for (const l of [-1, 1]) metti(pal, PALLA, pelle, l * 0.16, 0.5, 0.345, 0.21, 0.19, 0.14, 0); this.#palpebre = pal.fine(false); this.#testa.add(this.#palpebre);
    this.#busto.add(this.#testa);

    // Braccia: spalla e gomito girano
    const braccio = (l: -1 | 1) => {
      const spalla = new Group(), gomito = new Group(), s = nuovo(), g = nuovo(); metti(s, PALLA, giacca, 0, -0.02, 0, 0.38, 0.4, 0.38); metti(s, ARTO, giacca, 0, -0.27, 0, 0.27, 0.3, 0.28); metti(g, ARTO, giacca, 0, -0.22, 0, 0.245, 0.25, 0.25); metti(g, TUBO, bianco, 0, -0.5, 0, 0.24, 0.07, 0.24, 0.015);
      metti(g, PALLA, pelle, 0, -0.58, 0.01, 0.23, 0.25, 0.18, 0.025); metti(g, PALLA, pelle, -l * 0.09, -0.55, 0.06, 0.09, 0.15, 0.1, 0.018); for (const k of [-0.055, 0.02, 0.09]) metti(g, PALLA, pelle, k - 0.018, -0.68, 0.02, 0.075, 0.16, 0.09, 0.014);
      spalla.position.set(l * sp, 1.18, 0); gomito.position.y = -0.52; spalla.add(s.fine(), gomito); gomito.add(g.fine()); this.#busto.add(spalla); return { spalla, gomito };
    };
    this.#braccia = { sx: braccio(-1), dx: braccio(1) }; this.gruppo.add(this.#busto); this.umore('calmo');
    this.gruppo.traverse((o) => { o.castShadow = false; });
  }

  umore(u: Umore, subito = true) {
    if (!subito && u === this.#umore) return;
    this.#umore = u; const { sx, dx } = this.#braccia, vice = this.chi === 'vice', b = u === 'fiero' ? 'su' : u === 'calmo' ? 'dritta' : 'giu';
    this.#bocca = b; const prima = [sx, dx].flatMap((x) => [x.spalla, x.gomito]).map((g) => [g, g.rotation.x, g.rotation.y, g.rotation.z] as const);
    const [a, c] = this.#ciglia.children as [Group, Group], giro = u === 'teso' ? -0.32 : u === 'sconfitto' ? 0.34 : vice ? -0.12 : 0.04; a.rotation.z = giro; c.rotation.z = -giro; this.#ciglia.position.y = u === 'teso' ? -0.035 : u === 'fiero' ? 0.04 : 0;
    if (vice && u !== 'sconfitto') { sx.spalla.rotation.set(-0.75, 0.1, 0.28); sx.gomito.rotation.set(-1.1, 0, 1.25); dx.spalla.rotation.set(-0.62, -0.1, -0.28); dx.gomito.rotation.set(-1.25, 0, -1.25); } // braccia conserte
    else if (u === 'fiero' || (u === 'calmo' && !vice)) { sx.spalla.rotation.set(0.15, 0, -0.62); sx.gomito.rotation.set(-0.5, 0, 1.35); dx.spalla.rotation.set(0.15, 0, 0.62); dx.gomito.rotation.set(-0.5, 0, -1.35); } // mani sui fianchi
    else if (u === 'teso') { sx.spalla.rotation.set(-0.2, 0, -0.18); sx.gomito.rotation.set(-0.35, 0, 0.1); dx.spalla.rotation.set(-1.25, 0, 0.5); dx.gomito.rotation.set(-2.1, 0, -0.35); } // la radio all'orecchio
    else { sx.spalla.rotation.set(0.05, 0, -0.1); sx.gomito.rotation.set(-0.15, 0, 0); dx.spalla.rotation.set(0.05, 0, 0.1); dx.gomito.rotation.set(-0.15, 0, 0); }
    // Le braccia ci arrivano, non scattano (PO-178); alla prima posa e senza movimento sono già lì
    for (const [g, x, y, z] of prima) { this.#posa.set(g, [g.rotation.x, g.rotation.y, g.rotation.z]); if (!subito && this.#prima !== null) g.rotation.set(x, y, z); }
    if (subito) this.muovi(0);
  }
  /** Per il ritratto: a bocca aperta. */
  spalanca() { for (const g of Object.values(this.#bocche)) g.visible = false; this.#aperta.visible = true; }
  /** Parla: la bocca si apre e si chiude, la testa accompagna. */
  voce(si: boolean) { this.#voce = si; }
  /** Respiro, sguardo, palpebre. */
  muovi(t: number) {
    const q = t + this.#fase * 3, giu = this.#umore === 'sconfitto' ? 0.24 : 0;
    const dt = Math.min(0.1, Math.max(0, t - (this.#prima ?? t))), passo = 1 - Math.exp(-dt * 7); this.#prima = t;
    for (const [g, [x, y, z]] of this.#posa) g.rotation.set(g.rotation.x + (x - g.rotation.x) * passo, g.rotation.y + (y - g.rotation.y) * passo, g.rotation.z + (z - g.rotation.z) * passo);
    const apre = this.#voce ? Math.max(0, Math.sin(q * 11) * 0.6 + Math.sin(q * 17.3) * 0.5) : 0; this.#aperta.visible = apre > 0.2; this.#aperta.scale.y = Math.min(1, 0.35 + apre); for (const [k, g] of Object.entries(this.#bocche)) g.visible = !this.#aperta.visible && k === this.#bocca;
    this.#busto.scale.y = 1 + 0.008 * Math.sin(q * 1.7); this.#testa.rotation.set(giu + 0.03 * Math.sin(q * 0.9) + (this.#voce ? 0.035 * Math.sin(q * 5.3) : 0), 0.16 * Math.sin(q * 0.43) + 0.07 * Math.sin(q * 1.1), 0.03 * Math.sin(q * 0.6)); this.#busto.rotation.y = 0.035 * Math.sin(q * 0.5);
    this.#palpebre.visible = q % 3.7 > 3.58;
  }
}

// 3D (PO-173): i personaggi da vicino. Chi gioca (responsabile o responsabile donna) e il vice Malvasi (D-054), coi segni che
// hanno nei disegni di prima: divisa azzurra con cravatta o foulard, divisa scura, berretto e baffi. Alti circa 3,4 unità, si muovono a pezzi.
import { CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Shape, SphereGeometry, Vector2, type BufferGeometry, type Color } from 'three';
import { CUBO, TUBO } from './forme.ts';
import { col, Costruttore, posa } from './materiali.ts';
import { bocca, boccaAperta, chiomaCorta, chiomaLunga, ciocca, pancia, POSTO_BOCCA, POSTO_SOPR, sopracciglio, viso, type Volto } from './volti3d.ts';

export type Umore = 'calmo' | 'fiero' | 'teso' | 'sconfitto';
const PALLA = new SphereGeometry(0.5, 14, 10), ARTO = new CapsuleGeometry(0.5, 1.4, 4, 12), POLSO = new CylinderGeometry(0.42, 0.5, 1, 12), CALOTTA = new SphereGeometry(0.5, 20, 9, 0, Math.PI * 2, 0, Math.PI * 0.52);
/** Il busto è un profilo che gira: l'uomo largo di spalle, la donna con la vita segnata e la giacca che si apre sui fianchi (PO-190). */
const profilo = (xs: [number, number][]) => new LatheGeometry(xs.map(([y, r]) => new Vector2(r, y)), 28);
const BUSTO = {
  f: profilo([[-0.2, 0], [-0.2, 0.385], [-0.08, 0.372], [0.1, 0.325], [0.26, 0.282], [0.36, 0.28], [0.52, 0.312], [0.72, 0.358], [0.9, 0.378], [1.06, 0.374], [1.18, 0.335], [1.27, 0.225], [1.33, 0.12], [1.36, 0]]),
  m: profilo([[-0.14, 0], [-0.14, 0.43], [0.06, 0.425], [0.32, 0.44], [0.66, 0.52], [0.96, 0.575], [1.12, 0.565], [1.23, 0.46], [1.31, 0.28], [1.36, 0.15], [1.38, 0]]),
};
/** Colletto a V, risvolti della giacca e cravatta: lastre sottili che seguono il petto (in alto va indietro, per la donna di più). */
const davantiGiacca = (giro: number) => {
  const l = (xs: [number, number][]) => new ExtrudeGeometry(new Shape(xs.map(([x, y]) => new Vector2(x, y))), { depth: 0.03, bevelEnabled: false }).rotateX(giro), altra = (xs: [number, number][]): [number, number][] => xs.map(([x, y]): [number, number] => [-x, y]).reverse();
  const risvolto: [number, number][] = [[0.09, 0.4], [0.2, 0.33], [0.175, 0.19], [0.225, 0.155], [0.012, -0.17], [-0.004, -0.12]], colletto: [number, number][] = [[0.012, 0.35], [0.13, 0.43], [0.165, 0.3], [0.075, 0.24]];
  return { scollo: l([[-0.135, 0.36], [0.135, 0.36], [0, -0.13]]), lati: [[l(risvolto), l(colletto)], [l(altra(risvolto)), l(altra(colletto))]] as const, cravatta: l([[-0.035, 0.28], [0.035, 0.28], [0.055, 0.02], [0, -0.1], [-0.055, 0.02]]) };
};
export const GIACCHE = { f: davantiGiacca(-0.23), m: davantiGiacca(-0.13) };
const FOULARD: [BufferGeometry, number][] = [[ciocca([[-0.12, 1.3, -0.06], [-0.15, 1.26, 0.09], [-0.03, 1.2, 0.24], [0.085, 1.2, 0.27]], () => 0.052, 12, 8), 0.012], [ciocca([[0.12, 1.3, -0.06], [0.155, 1.27, 0.09], [0.12, 1.215, 0.23], [0.07, 1.2, 0.27]], () => 0.052, 10, 8), 0.012], [ciocca([[0.08, 1.2, 0.28], [0.05, 1.09, 0.32], [-0.005, 0.95, 0.335]], pancia(0.062, 0.6), 10, 8, 0.5), 0.011], [ciocca([[0.08, 1.2, 0.28], [0.13, 1.1, 0.32], [0.15, 0.99, 0.325]], pancia(0.056, 0.6), 10, 8, 0.5), 0.011], [ciocca([[0.05, 1.215, 0.29], [0.08, 1.2, 0.305], [0.11, 1.185, 0.29]], () => 0.045, 4, 8), 0.011]];

export interface Aspetto { chi: 'm' | 'f' | 'vice' }

export class Personaggio {
  readonly gruppo = new Group(); #testa = new Group(); #busto = new Group(); #braccia: Record<'sx' | 'dx', { spalla: Group; gomito: Group }>; #ciglia: Group; #bocche: Record<'su' | 'dritta' | 'giu', Group>; #palpebre: Group; #aperta: Group; #posa = new Map<Group, [number, number, number]>(); #prima: number | null = null; #voce = false; #fase: number; #umore: Umore = 'calmo'; #bocca: 'su' | 'dritta' | 'giu' = 'dritta'; readonly chi: Aspetto['chi'];
  constructor(a: Aspetto) {
    this.chi = a.chi; this.#fase = a.chi === 'vice' ? 2.1 : 0.4;
    const vice = a.chi === 'vice', donna = a.chi === 'f', di = donna ? 'f' : 'm', giacca = vice ? col('divisa-vice') : col('--ciano'), scuro = col('inchiostro'), pelle = col('pelle-1'), oro = col('--giallo'), bianco = col('--bianco'), chioma = col(donna ? 'chioma-f' : 'capelli-1');
    const bordo = giacca.clone().multiplyScalar(vice ? 1.5 : 0.74), volto: Volto = { donna, pelle, chioma };
    const nuovo = () => new Costruttore(), metti = (c: Costruttore, g: BufferGeometry, t: Color, x: number, y: number, z: number, w: number, h: number, d: number, tratto = 0.035, liscio = false) => c.aggiungi(g, t, posa(x, y, z, w, h, d), tratto, liscio);
    const sp = donna ? 0.4 : 0.57, fronte = donna ? 0.285 : 0.375, pieno = donna ? 0.76 : 1; // spalle, dove sta il petto, quanto sono grosse le braccia

    // Gambe
    const corpo = nuovo(); for (const l of [-1, 1]) { metti(corpo, ARTO, scuro, l * (donna ? 0.155 : 0.21), 0.62, 0, donna ? 0.27 : 0.33, 0.5, donna ? 0.29 : 0.35); metti(corpo, PALLA, scuro, l * (donna ? 0.155 : 0.21), 0.1, 0.09, donna ? 0.23 : 0.32, 0.2, donna ? 0.46 : 0.52); }
    this.gruppo.add(corpo.fine());
    // Busto: giacca, cinturone in vita, scollo con camicia, spalline, taschino, distintivo
    const b = nuovo(); metti(b, BUSTO[di], giacca, 0, 0, 0, 1, 1, donna ? 0.78 : 0.68, 0.035, true);
    if (donna) metti(b, PALLA, giacca, 0, 0.86, 0.075, 0.66, 0.4, 0.5, 0);
    metti(b, TUBO, scuro, 0, donna ? 0.23 : 0.02, 0, donna ? 0.6 : 0.88, 0.12, donna ? 0.475 : 0.61, 0.012); metti(b, CUBO, oro, 0, donna ? 0.225 : 0.015, donna ? 0.225 : 0.29, donna ? 0.13 : 0.17, 0.13, 0.05, 0.014);
    metti(b, TUBO, pelle, 0, 1.24, 0.02, donna ? 0.21 : 0.3, 0.38, donna ? 0.21 : 0.3, 0.018);
    const alto = donna ? 0.86 : 0.88, davanti = fronte + (donna ? 0.006 : 0.028), taglio = GIACCHE[di];
    metti(b, taglio.scollo, bianco, 0, alto, davanti - 0.02, 1, 1, 1, 0);
    metti(b, CUBO, bordo, 0, donna ? 0.36 : 0.16, fronte - 0.035, 0.014, alto - (donna ? 0.44 : 0.26), 0.05, 0); // abbottonatura
    for (const y of donna ? [0.44, 0.58] : [0.3, 0.46, 0.62]) metti(b, PALLA, oro, 0.04, y, fronte - (donna ? 0.035 : 0.005), 0.045, 0.045, 0.03, 0.006);
    if (donna) for (const [g, tr] of FOULARD) metti(b, g, oro, 0, 0, 0, 1, 1, 1, tr, true); // foulard annodato di lato
    else { metti(b, taglio.cravatta, scuro, 0, alto, davanti + 0.008, 1, 1, 1, 0); metti(b, PALLA, scuro, 0, alto + 0.29, davanti + 0.005, 0.12, 0.1, 0.07, 0); } // cravatta
    for (const [risvolto, colletto] of taglio.lati) { metti(b, risvolto, vice ? bordo : giacca, 0, alto, davanti, 1, 1, 1, 0.012); metti(b, colletto, bianco, 0, alto, davanti + 0.018, 1, 1, 1, 0.01); }
    for (const l of [-1, 1]) {
      metti(b, CUBO, bordo, l * (donna ? 0.215 : 0.32), donna ? 0.06 : 0.42, donna ? 0.215 : 0.255, donna ? 0.17 : 0.24, 0.045, 0.05, 0.01); // patta della tasca
      metti(b, CUBO, scuro, l * (sp - 0.03), donna ? 1.195 : 1.2, 0, donna ? 0.24 : 0.32, 0.05, donna ? 0.2 : 0.28, 0.012); for (const k of [-0.05, 0.05]) metti(b, CUBO, oro, l * (sp - 0.03) + k, donna ? 1.24 : 1.245, 0, 0.04, 0.02, donna ? 0.19 : 0.26, 0);
    }
    if (!vice) { const x = donna ? -0.235 : -0.37, y = donna ? 0.86 : 0.96, z = donna ? 0.262 : 0.31; metti(b, PALLA, oro, x, y, z, donna ? 0.14 : 0.2, donna ? 0.165 : 0.23, 0.07, 0.016); metti(b, PALLA, scuro, x, y, z + 0.03, 0.06, 0.075, 0.03, 0); }
    this.#busto.add(b.fine()); this.#busto.position.y = 1.02;

    // Testa
    const t = nuovo(); viso(t, volto);
    if (vice) {
      metti(t, CALOTTA, scuro, 0, 0.6, 0, 0.88, 0.62, 0.9, 0.025); metti(t, TUBO, col('divisa-vice'), 0, 0.6, 0, 0.9, 0.15, 0.92, 0.02); metti(t, TUBO, scuro, 0, 0.6, 0.22, 0.8, 0.05, 0.84, 0.02); metti(t, PALLA, oro, 0, 0.78, 0.43, 0.19, 0.22, 0.08, 0.018);
      metti(t, PALLA, col('capelli-1'), -0.1, 0.245, 0.4, 0.25, 0.09, 0.12, 0.012); metti(t, PALLA, col('capelli-1'), 0.1, 0.245, 0.4, 0.25, 0.09, 0.12, 0.012); for (const l of [-1, 1]) metti(t, CUBO, col('capelli-1'), l * 0.375, 0.42, 0.02, 0.06, 0.24, 0.2, 0);
    } else if (donna) { chiomaLunga(t, chioma); for (const l of [-1, 1]) metti(t, PALLA, oro, l * 0.365, 0.285, 0.07, 0.05, 0.06, 0.05, 0.008); }
    else chiomaCorta(t, chioma);
    this.#testa.add(t.fine()); this.#testa.position.y = donna ? 1.44 : 1.45;
    this.#ciglia = new Group(); for (const l of [-1, 1] as const) { const c = nuovo(); sopracciglio(c, volto, l); const g = c.fine(false), [x, y, z] = POSTO_SOPR[di]; g.position.set(l * x, y, z); this.#ciglia.add(g); } this.#testa.add(this.#ciglia);
    const chiusa = (piega: number) => { const c = nuovo(); bocca(c, volto, piega); const g = c.fine(false); if (vice) g.position.y = -0.03; return g; };
    this.#bocche = { dritta: chiusa(0.35), su: chiusa(1), giu: chiusa(-0.8) }; this.#testa.add(...Object.values(this.#bocche));
    { const c = nuovo(), [x, y, z] = POSTO_BOCCA[di]; boccaAperta(c, donna); this.#aperta = c.fine(false); this.#aperta.position.set(x, vice ? 0.12 : y, z); this.#aperta.visible = false; this.#testa.add(this.#aperta); }
    const pal = nuovo(); for (const l of [-1, 1]) metti(pal, PALLA, pelle, l * 0.155, donna ? 0.477 : 0.5, donna ? 0.332 : 0.349, 0.215, donna ? 0.236 : 0.195, 0.145, 0); this.#palpebre = pal.fine(false); this.#testa.add(this.#palpebre);
    this.#busto.add(this.#testa);

    // Braccia: spalla e gomito girano
    const braccio = (l: -1 | 1) => {
      const spalla = new Group(), gomito = new Group(), s = nuovo(), g = nuovo(), k = pieno, mano = donna ? 0.82 : 1; metti(s, PALLA, giacca, 0, -0.02, 0, (donna ? 0.38 : 0.34) * k, 0.38 * k, 0.36 * k); metti(s, ARTO, giacca, 0, -0.27, 0, 0.27 * k, 0.3, 0.28 * k); metti(g, ARTO, giacca, 0, -0.22, 0, 0.245 * k, 0.25, 0.25 * k); metti(g, POLSO, bianco, 0, -0.46, 0, 0.25 * k, 0.07, 0.25 * k, 0.015); metti(g, POLSO, bordo, 0, -0.4, 0, 0.27 * k, 0.05, 0.27 * k, 0.012);
      metti(g, PALLA, pelle, 0, -0.58, 0.01, 0.23 * mano, 0.25, 0.18 * mano, 0.022); metti(g, PALLA, pelle, -l * 0.09 * mano, -0.55, 0.06, 0.08 * mano, 0.15, 0.1 * mano, 0.015); for (const q of [-0.055, 0.02, 0.09]) metti(g, PALLA, pelle, (q - 0.018) * mano, -0.68, 0.02, 0.075 * mano, 0.17, 0.09 * mano, 0.012);
      spalla.position.set(l * sp, donna ? 1.12 : 1.13, 0); gomito.position.y = -0.52; spalla.add(s.fine(), gomito); gomito.add(g.fine()); this.#busto.add(spalla); return { spalla, gomito };
    };
    this.#braccia = { sx: braccio(-1), dx: braccio(1) }; this.gruppo.add(this.#busto); this.umore('calmo');
    this.gruppo.traverse((o) => { o.castShadow = false; });
  }

  umore(u: Umore, subito = true) {
    if (!subito && u === this.#umore) return;
    this.#umore = u; const { sx, dx } = this.#braccia, vice = this.chi === 'vice', b = u === 'fiero' ? 'su' : u === 'calmo' ? 'dritta' : 'giu';
    this.#bocca = b; const prima = [sx, dx].flatMap((x) => [x.spalla, x.gomito]).map((g) => [g, g.rotation.x, g.rotation.y, g.rotation.z] as const);
    const [a, c] = this.#ciglia.children as [Group, Group], giro = u === 'teso' ? -0.32 : u === 'sconfitto' ? 0.34 : vice ? -0.12 : 0.04; a.rotation.z = giro; c.rotation.z = -giro; this.#ciglia.position.y = u === 'teso' ? -0.035 : u === 'fiero' ? 0.04 : 0;
    if (vice && u !== 'sconfitto') { sx.spalla.rotation.set(-0.88, 0.1, 0.28); sx.gomito.rotation.set(-1.1, 0, 1.25); dx.spalla.rotation.set(-0.78, -0.1, -0.28); dx.gomito.rotation.set(-1.25, 0, -1.25); } // braccia conserte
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

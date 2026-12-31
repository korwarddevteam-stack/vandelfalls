// 3D (PO-173, D-295): i ritratti di unità e persone. Mezzi busti con gli stessi materiali della scena, disegnati una volta sola su
// una tela a parte e consegnati come immagini (ritratti.tsx): nei pannelli non gira nessun secondo motore.
import { CapsuleGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Matrix4, PerspectiveCamera, Scene, SphereGeometry, TorusGeometry, WebGLRenderer, type BufferGeometry } from 'three';
import { spento } from '../../interruttori.ts';
import { haRitratto, mettiRitratto } from '../ritratti.tsx';
import { CUBO, TUBO } from './forme.ts';
import { col, Costruttore, libera, posa } from './materiali.ts';
import { GIACCHE, Personaggio } from './personaggi.ts';
import { bocca, boccaAperta, chiomaCorta, chiomaLunga, POSTO_BOCCA, POSTO_SOPR, sopracciglio, viso, type Volto } from './volti3d.ts';

const LATO = 160;
type Copricapo = 'berretto' | 'casco' | 'cappuccio' | 'cuffie' | null;
interface Busto { giacca: string; pelle: number; capelli: number; lunghi?: boolean; testa?: Copricapo; gilet?: string; cravatta?: string; occhiali?: boolean; baffi?: boolean; telefono?: boolean; /** bocca aperta */ parla?: boolean; /** colore del berretto */ cappello?: string; x?: number; z?: number; giro?: number; misura?: number }

/** Chi si vede in ogni ritratto: ruoli generici, nessuna divisa reale (REGOLE_PLAY §3). */
const BUSTI: Record<string, Busto[]> = {
  squadre: [{ giacca: 'divisa', pelle: 2, capelli: 1, testa: 'berretto', x: 0.5, z: -0.5, giro: -0.2, misura: 0.92 }, { giacca: 'divisa', pelle: 1, capelli: 2, testa: 'berretto', x: -0.28, giro: 0.2 }],
  steward: [{ giacca: 'divisa-vice', pelle: 3, capelli: 1, testa: 'casco', gilet: 'gilet', giro: 0.15 }],
  mediatore: [{ giacca: '--magenta', pelle: 1, capelli: 4, cravatta: '--bianco', occhiali: true, giro: 0.15 }],
  soccorso: [{ giacca: '--bianco', pelle: 3, capelli: 3, lunghi: true, gilet: '--magenta', giro: 0.15 }],
  cinofili: [{ giacca: 'divisa', pelle: 2, capelli: 3, testa: 'berretto', x: 0.42, z: -0.45, giro: -0.15, misura: 0.92 }],
  municipale: [{ giacca: 'tetto-villa', pelle: 1, capelli: 1, testa: 'berretto', cappello: '--bianco', cravatta: '--ciano', giro: 0.15 }],
  radio: [{ giacca: '--ciano', pelle: 2, capelli: 1, lunghi: true, testa: 'cuffie', giro: 0.25 }],
  rete: [{ giacca: '--magenta', pelle: 1, capelli: 3, telefono: true, giro: 0.3 }],
  strada: [{ giacca: 'ferro', pelle: 2, capelli: 1, testa: 'cappuccio', giro: 0.3 }],
  'telefono-0': [{ giacca: 'tetto-villa', pelle: 1, capelli: 4, cravatta: '--giallo', telefono: true, giro: 0.25 }],
  'telefono-1': [{ giacca: 'mattone-3', pelle: 3, capelli: 1, lunghi: true, telefono: true, giro: 0.25 }],
  'telefono-2': [{ giacca: 'camion', pelle: 2, capelli: 1, baffi: true, telefono: true, giro: 0.25 }],
  'telefono-3': [{ giacca: 'tram', pelle: 1, capelli: 3, lunghi: true, occhiali: true, telefono: true, giro: 0.25 }],
  'ufficio-0': [{ giacca: 'divisa-vice', pelle: 1, capelli: 1, cravatta: '--ciano', occhiali: true, giro: 0.2 }],
  'ufficio-1': [{ giacca: 'cemento-scuro', pelle: 4, capelli: 1, cravatta: '--magenta', giro: 0.2 }],
};
/** Chi può chiamare ha anche la figura a bocca aperta (nome+); il vice ha una faccia per come è andata la risposta. */
export const NOMI_FIGURE = [...Object.keys(BUSTI), 'vice', 'transenne', ...Object.keys(BUSTI).filter((n) => !['squadre', 'steward', 'mediatore', 'soccorso', 'cinofili', 'municipale'].includes(n)).map((n) => `${n}+`), 'vice+', 'vice-bene', 'vice-male'];

const TESTA = new SphereGeometry(0.5, 20, 16), PALLA = new SphereGeometry(0.5, 12, 9), ARTO = new CapsuleGeometry(0.5, 1.4, 4, 10), CALOTTA = new SphereGeometry(0.5, 20, 9, 0, Math.PI * 2, 0, Math.PI * 0.52), SPALLE = new CylinderGeometry(0.42, 0.5, 1, 18), CERCHIO = new TorusGeometry(0.5, 0.09, 6, 20), FORME = [TESTA, PALLA, ARTO, CALOTTA, SPALLE, CERCHIO];

function busto(b: Busto): Group {
  const c = new Costruttore(), metti = (g: BufferGeometry, nome: string, x: number, y: number, z: number, w: number, h: number, d: number, tratto = 0.04) => c.aggiungi(g, col(nome), posa(x, y, z, w, h, d), tratto);
  const pelle = `pelle-${b.pelle}`, chioma = `capelli-${b.capelli}`, scuro = 'inchiostro';
  metti(SPALLE, b.giacca, 0, -0.55, 0, 1.5, 1.1, 0.85); metti(PALLA, b.giacca, 0, -0.02, 0, 1.36, 0.4, 0.76); for (const l of [-1, 1]) metti(ARTO, b.giacca, l * 0.72, -0.5, 0, 0.36, 0.45, 0.4);
  metti(TUBO, pelle, 0, 0, 0.02, 0.32, 0.4, 0.32, 0.02);
  if (b.gilet) { metti(SPALLE, b.gilet, 0, -0.58, 0.02, 1.42, 1.04, 0.94); for (const l of [-1, 1]) metti(CUBO, '--bianco', l * 0.34, -1.1, 0.4, 0.13, 1.1, 0.1, 0); }
  if (b.cravatta) { const x = GIACCHE.m, qui = posa(0, -0.5, 0.4, 1.15, 1.1, 1), risvolto = col(b.giacca).multiplyScalar(b.giacca === 'divisa-vice' ? 1.6 : 0.8); c.aggiungi(x.scollo, col(b.cravatta === '--bianco' ? '--ciano' : '--bianco'), qui, 0).aggiungi(x.cravatta, col(b.cravatta), posa(0, -0.5, 0.43, 1.5, 1.1, 1), 0.012); for (const [r, k] of x.lati) c.aggiungi(r, risvolto, qui, 0.014).aggiungi(k, col('--bianco'), posa(0, -0.5, 0.425, 1.15, 1.1, 1), 0.012); }
  // Il volto è lo stesso dei protagonisti (volti3d.ts, PO-190), portato a misura di busto
  const volto: Volto = { donna: !!b.lunghi, pelle: col(pelle), chioma: col(chioma), iride: col(b.capelli === 3 ? 'iride-f' : 'iride-m') }, base = posa(0, 0.21, 0, 1.17, 1.17, 1.17), qui = (x: number, y: number, z: number) => new Matrix4().multiplyMatrices(base, posa(x, y, z));
  viso(c, volto, base, 1.17); const di = volto.donna ? 'f' : 'm'; for (const l of [-1, 1] as const) { const [x, y, z] = POSTO_SOPR[di]; sopracciglio(c, volto, l, qui(l * x, y, z)); }
  if (b.parla) boccaAperta(c, volto.donna, qui(...POSTO_BOCCA[di])); else bocca(c, volto, 0.6, base);
  if (b.baffi) for (const l of [-1, 1]) metti(PALLA, chioma, l * 0.11, 0.5, 0.45, 0.28, 0.11, 0.14, 0.012);
  if (b.occhiali) for (const l of [-1, 1]) { metti(CERCHIO, scuro, l * 0.2, 0.8, 0.5, 0.34, 0.32, 0.3, 0); metti(CUBO, scuro, l * 0.42, 0.79, 0.24, 0.04, 0.05, 0.5, 0); }
  if (b.testa === 'berretto') { metti(CALOTTA, b.cappello ?? 'divisa', 0, 0.93, 0, 1.12, 0.66, 1.12, 0.03); metti(TUBO, scuro, 0, 0.9, 0, 1.04, 0.14, 1.04, 0.02); metti(TUBO, scuro, 0, 0.88, 0.26, 0.92, 0.06, 0.96, 0.02); metti(PALLA, '--giallo', 0, 1.1, 0.5, 0.2, 0.2, 0.1, 0.02); }
  else if (b.testa === 'casco') { metti(CALOTTA, '--giallo', 0, 0.86, 0, 1.18, 0.98, 1.18, 0.03); metti(TUBO, '--giallo', 0, 0.84, 0.07, 1.26, 0.08, 1.32, 0.03); metti(CUBO, '--bianco', 0, 1.1, 0, 0.16, 0.28, 1.12, 0.015); }
  else if (b.testa === 'cappuccio') { metti(TESTA, b.giacca, 0, 0.82, -0.16, 1.26, 1.3, 1.05); metti(PALLA, b.giacca, 0, 0.12, 0, 1.0, 0.4, 0.84); }
  else {
    if (b.lunghi) chiomaLunga(c, col(chioma), base, 1.17); else chiomaCorta(c, col(chioma), base, 1.17);
  }
  if (b.testa === 'cuffie') { metti(CERCHIO, scuro, 0, 0.78, 0.04, 1.2, 1.3, 1.4, 0.02); for (const l of [-1, 1]) metti(PALLA, '--giallo', l * 0.6, 0.72, 0.1, 0.24, 0.4, 0.38, 0.03); metti(CUBO, scuro, -0.42, 0.4, 0.4, 0.4, 0.05, 0.05, 0); metti(PALLA, scuro, -0.2, 0.42, 0.52, 0.13, 0.11, 0.11, 0); }
  if (b.telefono) { metti(CUBO, scuro, 0.56, 0.36, 0.14, 0.13, 0.66, 0.28, 0.025); metti(PALLA, pelle, 0.63, 0.42, 0.14, 0.3, 0.36, 0.36, 0.03); metti(ARTO, b.giacca, 0.78, -0.02, 0.1, 0.34, 0.4, 0.36); }
  const g = c.fine(false); g.position.set(b.x ?? 0, 0, b.z ?? 0); g.rotation.y = b.giro ?? 0; g.scale.setScalar(b.misura ?? 1); return g;
}

/** PO-184: il muso del cane accanto al suo conduttore. */
function muso(): Group {
  const c = new Costruttore(), metti = (g: BufferGeometry, n: string, x: number, y: number, z: number, w: number, h: number, d: number, tratto = 0.03) => c.aggiungi(g, col(n), posa(x, y, z, w, h, d), tratto);
  metti(ARTO, 'legno', 0, -0.95, -0.1, 0.78, 0.62, 0.7); metti(TUBO, '--magenta', 0, -0.5, -0.05, 0.72, 0.16, 0.66); metti(PALLA, 'legno', 0, 0, 0, 0.96, 0.92, 0.88);
  metti(PALLA, 'legno', 0, -0.16, 0.46, 0.46, 0.4, 0.62); metti(PALLA, 'inchiostro', 0, -0.05, 0.78, 0.2, 0.15, 0.14, 0);
  for (const l of [-1, 1]) { metti(PALLA, 'inchiostro', l * 0.36, 0.46, -0.04, 0.28, 0.6, 0.2); metti(PALLA, '--bianco', l * 0.2, 0.14, 0.36, 0.2, 0.2, 0.14, 0.012); metti(PALLA, 'inchiostro', l * 0.2, 0.14, 0.43, 0.11, 0.13, 0.07, 0); }
  const g = c.fine(false); g.position.set(-0.5, -0.15, 0.5); g.rotation.y = 0.25; return g;
}

function transenna(): Group {
  const c = new Costruttore(), g = new Group(), metti = (n: string, x: number, y: number, z: number, w: number, h: number, d: number) => c.aggiungi(CUBO, col(n), posa(x, y, z, w, h, d), 0.045);
  for (const y of [-0.35, 0.45]) for (let i = 0; i < 5; i++) metti(i % 2 ? '--bianco' : '--mappa-transenna', (i - 2) * 0.46, y, 0, 0.46, 0.46, 0.16);
  for (const l of [-1, 1]) { metti('ferro', l * 0.9, -0.95, -0.02, 0.14, 2.05, 0.14); metti('ferro', l * 0.9, -1, 0, 0.2, 0.12, 0.9); }
  g.add(c.fine(false)); g.rotation.y = 0.4; return g;
}

const figura = (nome: string): Group => {
  const g = new Group();
  if (nome === 'transenne') g.add(transenna());
  else if (nome.startsWith('vice')) { const chi = new Personaggio({ chi: 'vice' }), p = chi.gruppo; if (nome === 'vice+') chi.spalanca(); else if (nome !== 'vice') chi.umore(nome === 'vice-bene' ? 'fiero' : 'teso'); p.position.y = -3.08; p.scale.setScalar(1.26); p.rotation.y = 0.2; g.add(p); }
  else g.add(...BUSTI[nome.replace('+', '')]!.map((b) => busto({ ...b, parla: nome.endsWith('+') })));
  if (nome === 'cinofili') g.add(muso());
  return g;
};

let avviato = false;
/** Disegna i ritratti che mancano, uno per volta fra un fotogramma e l'altro. Se la seconda tela non parte restano le icone. */
const TENTATIVI = 12;
/** C'è davvero una figura nella tela? Bastano tre righe di punti nella metà bassa: ogni figura le attraversa. */
function disegnato(r: WebGLRenderer): boolean {
  const gl = r.getContext(), px = new Uint8Array(LATO * 4 * 3);
  for (let i = 0; i < 3; i++) { const riga = new Uint8Array(LATO * 4); gl.readPixels(0, Math.round((LATO * (i + 1)) / 5), LATO, 1, gl.RGBA, gl.UNSIGNED_BYTE, riga); px.set(riga, i * LATO * 4); }
  return px.some((v, i) => i % 4 === 3 && v > 0);
}

export function preparaRitratti() {
  if (avviato) return; avviato = true;
  const coda = NOMI_FIGURE.filter((n) => !haRitratto(n)); let r: WebGLRenderer;
  try { r = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); } catch { return; }
  r.setPixelRatio(1); r.setSize(LATO, LATO, false); r.setClearAlpha(0);
  const scena = new Scene(), cam = new PerspectiveCamera(24, 1, 0.1, 30), sole = new DirectionalLight(0xffffff, 2.6);
  cam.position.set(0, 0.62, 5.6); cam.lookAt(0, 0.4, 0); sole.position.set(-2.5, 3, 4); scena.add(sole, new HemisphereLight(0xffffff, 0x8888aa, 1.5));
  const prove = new Map<string, number>(), chiudi = () => { for (const f of FORME) f.dispose(); r.dispose(); r.forceContextLoss(); };
  const passo = () => {
    const nome = coda.shift();
    if (!nome) return chiudi();
    // PO-215: se il telefono si riprende la scheda grafica a metà, il ritratto va in errore o esce vuoto: si toglie sempre la figura (restava sotto
    // quelle dopo: il mediatore con sopra gli agenti) e si riprova più tardi. Rosso C215R01: un solo tentativo, come prima
    const vecchio = spento('C215R01'), g = figura(nome); let fatto = false;
    try {
      if (!vecchio && r.getContext().isContextLost()) throw new Error('scheda grafica persa');
      scena.add(g); r.render(scena, cam); const src = r.domElement.toDataURL('image/png');
      fatto = vecchio || (!r.getContext().isContextLost() && disegnato(r)); if (fatto) mettiRitratto(nome, src);
      if (vecchio) scena.remove(g);
    } catch (e) { console.warn(`ritratto ${nome}: ${(e as Error).message}`); }
    if (!vecchio) scena.remove(g);
    if (!vecchio || fatto) libera(g);
    const n = (prove.get(nome) ?? 0) + 1; prove.set(nome, n);
    if (!fatto && !vecchio && n < TENTATIVI) { coda.unshift(nome); setTimeout(passo, 400 * n); return; }
    if (!vecchio && r.getContext().isContextLost()) return chiudi(); // non torna: restano le icone
    setTimeout(passo, 30);
  };
  setTimeout(passo, 900); // la città per prima: intanto si vedono le icone
}

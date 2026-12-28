// Scena 3D (PO-171, D-290): i luoghi della città che cambiano da un episodio all'altro. Ognuno sta in un cerchio di una dozzina
// di metri, col fronte verso chi guarda (z in avanti): dietro il fondale, davanti lo spazio per la gente e per le unità. Edifici
// di fantasia, nessun luogo reale (REGOLE_PLAY §3).
import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, type Color } from 'three';
import { CONO, CUBO, nastro, TETTO, TUBO } from './citta3d.ts';
import { selciato } from './arredo3d.ts';
import { spento } from '../../interruttori.ts';
import { TESTA, type Ingombro } from './ingombri.ts';
import { col, Costruttore, fumetto, posa } from './materiali.ts';
import type { Pianta, Posto } from './pianta.ts';

interface Tavolozza { /** qui non passa la strada (PO-210) */ libero: (x: number, z: number) => boolean; c: Costruttore; box: (t: Color, x: number, y: number, z: number, w: number, h: number, d: number, giro?: number, tratto?: number) => void; tubo: (t: Color, x: number, y: number, z: number, r: number, h: number) => void; k: (n: string) => Color; aggiungi: (o: Group | Mesh) => void }
type Fondale = (t: Tavolozza) => void;

const suolo = (t: Tavolozza, colore: Color, r = 13) => { // lastricato col cordolo chiaro
  const m = new Mesh(new CylinderGeometry(r, r, 0.14, 48), fumetto({ color: colore, map: selciato(5) })), o = new Mesh(new CylinderGeometry(r + 0.7, r + 0.7, 0.1, 48), fumetto({ color: t.k('marciapiede') }));
  m.position.y = 0.05; o.position.y = 0.04; m.receiveShadow = o.receiveShadow = true; t.aggiungi(m); t.aggiungi(o);
};
const vetrata = (t: Tavolozza, x: number, y: number, z: number, w: number, h: number) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: col('finestra') })); m.position.set(x, y, z); t.aggiungi(m); };
const casetta = (t: Tavolozza, i: number, x: number, z: number, w: number, h: number, d: number) => {
  t.box(t.k(`casa-${(i % 5) + 1}`), x, 0, z, w, h, d); t.c.aggiungi(TETTO, t.k(`tetto-${(i % 3) + 1}`), posa(x, h, z, w, 2.2, d + 0.8));
  t.box(t.k('inchiostro'), x - w * 0.22, 0, z + d / 2, 1.1, 2.2, 0.15, 0, 0); for (let y = 3.2; y < h - 1; y += 2.4) for (const f of [-0.25, 0.25]) vetrata(t, x + w * f, y + 0.4, z + d / 2 + 0.09, 1, 1.3);
};
const auto = (t: Tavolozza, colore: Color, x: number, z: number, giro = 0) => { t.box(colore, x, 0.35, z, 4, 1.1, 1.9, giro, 0.12); t.box(t.k('inchiostro'), x, 1.4, z, 2.1, 0.7, 1.6, giro, 0.1); t.box(colore, x, 2.1, z, 1.9, 0.14, 1.5, giro, 0.04); for (const d of [-1.2, 1.2]) t.box(t.k('inchiostro'), x + d * Math.cos(giro), 0, z - d * Math.sin(giro), 0.8, 0.8, 2.05, giro, 0); };
const lampione = (t: Tavolozza, x: number, z: number) => { t.tubo(t.k('ferro'), x, 0, z, 0.3, 5.6); t.box(t.k('--giallo'), x, 5.5, z, 1, 0.6, 1, 0, 0.12); };

const FONDALI: Record<string, Fondale> = {
  stazione: (t) => {
    suolo(t, t.k('piazzale')); const muro = t.k('casa-3');
    t.box(muro, 0, 0, -8, 22, 6.5, 6); t.box(muro, 0, 6.5, -8, 7, 3.4, 6.4); t.c.aggiungi(TETTO, t.k('tetto-1'), posa(0, 9.9, -8, 7.4, 2.4, 7));
    t.box(t.k('--bianco'), 0, 6.8, -4.7, 2.7, 2.7, 0.3, 0, 0.2); t.box(t.k('inchiostro'), 0, 8.1, -4.5, 0.2, 1, 0.1, 0, 0); t.box(t.k('inchiostro'), 0.35, 8, -4.5, 0.8, 0.2, 0.1, 0, 0);
    for (const x of [-8.5, -4.5, 4.5, 8.5]) vetrata(t, x, 3, -4.95, 2, 3.2); vetrata(t, 0, 2.2, -4.95, 3, 4.2);
    t.box(t.k('--nero'), 0, 5.2, -3.2, 21, 0.5, 4); for (const x of [-9.5, -3.2, 3.2, 9.5]) t.box(t.k('ferro'), x, 0, -1.6, 0.4, 5.2, 0.4, 0, 0.1);
    for (const z of [-13.6, -15.8]) t.box(t.k('ferro'), 0, 0.1, z, 34, 0.25, 0.35, 0, 0);
  },
  municipio: (t) => {
    suolo(t, t.k('--mappa-lastricato')); const muro = t.k('villa-1');
    t.box(muro, 0, 0, -9, 17, 8.5, 6); for (let i = 0; i < 6; i++) t.tubo(t.k('--bianco'), -6.5 + i * 2.6, 0.8, -5.2, 1, 6.4);
    t.box(t.k('cemento'), 0, 0, -5, 17, 0.8, 3.4); t.c.aggiungi(TETTO, t.k('cemento-scuro'), posa(0, 7.3, -5.6, 17, 3, 2.6)); t.box(muro, 0, 8.5, -9, 4, 6, 4); t.c.aggiungi(CONO, t.k('tetto-villa'), posa(0, 14.5, -9, 6, 4.4, 6));
    t.box(t.k('--bianco'), 0, 10.6, -6.9, 2.1, 2.1, 0.2, 0, 0.18);
    t.tubo(t.k('cemento'), 6.5, 0, 3, 5.4, 0.9); t.tubo(t.k('--ciano'), 6.5, 0.9, 3, 4.6, 0.1); t.tubo(t.k('cemento'), 6.5, 0, 3, 1, 2.4); // fontana
  },
  concerto: (t) => {
    suolo(t, t.k('--mappa-lastricato')); const f = t.k('ferro');
    t.box(t.k('inchiostro'), 0, 0, -7, 17, 1.8, 7); t.box(t.k('mezzo'), 0, 1.8, -10.2, 16, 8, 0.6);
    for (const x of [-8.4, 8.4]) { t.box(f, x, 0, -4.2, 0.7, 11, 0.7); t.box(f, x, 0, -10, 0.7, 11, 0.7); t.box(t.k('inchiostro'), x * 1.16, 0, -4, 2.4, 6.5, 2.4); for (let y = 1; y < 6; y += 1.8) t.tubo(t.k('cemento-scuro'), x * 1.16, y, -2.7, 1.3, 0.3); }
    t.box(f, 0, 10.6, -4.2, 18.2, 0.9, 0.9); t.box(f, 0, 10.6, -10, 18.2, 0.9, 0.9); t.box(t.k('--magenta'), 0, 11.5, -7, 18.4, 0.6, 7);
    for (let i = 0; i < 6; i++) t.box(t.k(i % 2 ? '--ciano' : '--giallo'), -6.5 + i * 2.6, 9.7, -4, 1, 0.9, 0.9, 0, 0.12);
  },
  mercato: (t) => {
    suolo(t, t.k('piazzale')); const tende = ['--magenta', '--giallo', '--ciano', 'gelati'].map(t.k), merce = ['--mappa-corteo-1', '--tensione-0', '--magenta', '--giallo'].map(t.k);
    for (let i = 0; i < 6; i++) { const x = -8 + (i % 3) * 8, z = i < 3 ? -8 : -1.5;
      t.box(t.k('legno'), x, 0, z, 5, 1.4, 2.2); t.c.aggiungi(TETTO, tende[i % 4]!, posa(x, 3.6, z, 6, 1.4, 3.4)); for (const d of [-2.4, 2.4]) t.box(t.k('legno'), x + d, 0, z + 1.2, 0.25, 3.7, 0.25, 0, 0.08);
      for (let k = 0; k < 4; k++) t.box(merce[(i + k) % 4]!, x - 1.7 + k * 1.15, 1.4, z + 0.1, 0.9, 0.6, 1.4, 0, 0.08); }
  },
  capannone: (t) => {
    suolo(t, t.k('piazzale')); for (let i = 0; i < 3; i++) { t.box(t.k(`mattone-${i + 1}`), -6.5 + i * 6.5, 0, -7, 6.5, 6.4, 9); t.c.aggiungi(TETTO, t.k('ferro'), posa(-6.5 + i * 6.5, 6.4, -7, 6.5, 2.6, 9.6)); }
    t.box(t.k('inchiostro'), 0, 0, -2.4, 4.6, 4.6, 0.3); t.box(t.k('--giallo'), 0, 4.7, -2.3, 5.4, 0.5, 0.4, 0, 0.1); t.tubo(t.k('mattone-2'), 9.8, 0, -10, 2.6, 17); t.tubo(t.k('linea'), 9.8, 14, -10, 2.8, 1.2);
    for (const x of [-6.5, 6.5]) vetrata(t, x, 3.4, -2.42, 3, 1.8); for (let i = 0; i < 4; i++) t.box(t.k('legno'), -8.5 + (i % 2) * 1.8, i > 1 ? 1.5 : 0, 0.4, 1.6, 1.5, 1.6, 0, 0.12);
  },
  fonderie: (t) => {
    suolo(t, t.k('--mappa-lastricato')); for (const [x, h] of [[-8, 15], [8.5, 12]] as const) { t.tubo(t.k('mattone-1'), x, 0, -9, 3, h); t.tubo(t.k('linea'), x, h - 2.5, -9, 3.2, 1); }
    t.box(t.k('mattone-3'), 0, 0, -9, 13, 6.5, 6); t.c.aggiungi(TETTO, t.k('ferro'), posa(0, 6.5, -9, 13, 2.6, 6.6)); for (const x of [-4, 0, 4]) vetrata(t, x, 3.6, -5.95, 2.2, 3);
    t.box(t.k('casa-2'), 9, 0, -1.5, 5, 4, 5); t.box(t.k('--giallo'), 6.3, 2.9, -1.5, 1.4, 0.3, 5.2, 0, 0.12); // il bar
    t.box(t.k('ferro'), -6.5, 0, 0.5, 2.4, 1.2, 2.4); t.c.aggiungi(CONO, t.k('ferro'), posa(-6.5, 1.2, 0.5, 2.2, 3, 2.2)); // il monumento
  },
  porto: (t) => {
    const acqua = new Mesh(new PlaneGeometry(42, 22).rotateX(-Math.PI / 2), fumetto({ color: t.k('--mappa-acqua') })); acqua.position.set(0, 0.12, -17); t.aggiungi(acqua);
    t.box(t.k('cemento'), 0, 0, -4.5, 34, 0.7, 4); const tinte = ['mattone-1', 'mezzo', '--giallo', 'gelati', 'camion'].map(t.k);
    for (let i = 0; i < 7; i++) t.box(tinte[i % 5]!, -10 + (i % 4) * 4.2, i > 3 ? 3.3 : 0.7, -4.6, 3.9, 2.6, 2.5, 0, 0.16);
    const g = t.k('--giallo'); for (const [x, z] of [[7, -6.5], [11.5, -6.5], [7, -2.5], [11.5, -2.5]] as const) t.box(g, x, 0.7, z, 0.7, 12, 0.7, 0, 0.14); t.box(g, 9.2, 12.4, -9, 5.4, 1.2, 17); t.box(t.k('ferro'), 9.2, 6.5, -14, 0.2, 6, 0.2, 0, 0.05); t.box(tinte[0]!, 9.2, 4, -14, 3.6, 2.4, 2.4);
    t.box(t.k('inchiostro'), -6, 0.1, -13, 18, 2.6, 5); t.box(t.k('--bianco'), -11, 2.7, -13, 5, 3.4, 3.8); t.tubo(t.k('--magenta'), -11, 6.1, -13, 1.4, 2);
  },
  quartiere: (t) => {
    suolo(t, t.k('marciapiede')); [[-9.5, 9], [-3.4, 11.5], [3, 8.5], [9.4, 10.5]].forEach(([x, h], i) => casetta(t, i, x!, -7, 5.8, h!, 6));
    t.box(t.k('asfalto'), 0, 0.13, 1.4, 25, 0.06, 5.6, 0, 0); for (let i = 0; i < 3; i++) auto(t, [t.k('gelati'), t.k('--mappa-folla-2'), t.k('mattone-1')][i]!, -8.5 + i * 7.6, -2.5); for (const x of [-11.6, 11.6]) lampione(t, x, 5);
  },
  parcheggi: (t) => {
    suolo(t, t.k('asfalto')); const tinte = ['--mappa-folla-1', 'mattone-1', 'gelati', '--mappa-folla-3', 'camion', 'villa-2'].map(t.k);
    for (let r = -1; r < 2; r++) for (let i = 0; i < 6; i++) { if (!t.libero(-9.1 + i * 3.7, -8 + r * 6)) continue; t.box(t.k('linea'), -11 + i * 3.7, 0.14, -8 + r * 6, 0.2, 0.05, 4.6, 0, 0); if ((i * 3 + r + 5) % 5) auto(t, tinte[(i + r * 2 + 6) % 6]!, -9.1 + i * 3.7, -8 + r * 6, Math.PI / 2); }
    t.box(t.k('mezzo'), -12, 0, -11.5, 0.4, 5, 0.4, 0, 0.1); t.box(t.k('mezzo'), -12, 4.6, -11.5, 2.4, 2.4, 0.3, 0, 0.2); t.box(t.k('--bianco'), -12.3, 5, -11.3, 0.4, 1.6, 0.1, 0, 0); t.box(t.k('--bianco'), -11.8, 5.8, -11.3, 0.9, 0.8, 0.1, 0, 0);
  },
  casello: (t) => {
    suolo(t, t.k('asfalto')); for (let i = 0; i < 4; i++) { const x = -8.4 + i * 5.6; t.box(t.k('cemento'), x, 0, -4, 1.6, 0.5, 8); t.box(t.k('--bianco'), x, 0.5, -4, 1.5, 2.8, 2.6); vetrata(t, x, 2.2, -2.66, 1, 1.1); if (i < 3) { t.box(t.k('--mappa-transenna'), x + 2.6, 1.3, -2.6, 4, 0.25, 0.25, 0, 0.08); } }
    t.box(t.k('--giallo'), 0, 5.4, -4, 22, 1.3, 6); for (const x of [-10.4, 10.4]) t.box(t.k('ferro'), x, 0, -4, 0.7, 5.4, 0.7);
  },
  tangenziale: (t) => {
    const g = t.k('cemento'); t.box(g, 0, 7, -7, 40, 1.1, 8); for (const z of [-10.8, -3.2]) t.box(t.k('ferro'), 0, 8.1, z, 40, 0.8, 0.25, 0, 0.08); t.box(t.k('asfalto'), 0, 8.1, -7, 40, 0.06, 7, 0, 0);
    for (let x = -13; x <= 13; x += 13) t.box(t.k('cemento-scuro'), x, 0, -7, 2, 7, 4); [['mattone-1', -14, -5.4], ['gelati', -4, -8.8], ['--mappa-folla-1', 6, -5.4], ['camion', 13, -8.8]].forEach(([n, x, z]) => { t.box(t.k(n as string), x as number, 8.4, z as number, 4, 1.2, 1.9, 0, 0.12); });
    t.box(t.k('mezzo'), 0, 10, -2.9, 9, 2.6, 0.3); t.box(t.k('--bianco'), -1, 11, -2.7, 5, 0.5, 0.1, 0, 0);
  },
  viale: (t) => { for (const x of [-11, -4, 4, 11]) { t.tubo(t.k('legno'), x, 0, -7.6, 0.5, 2); t.c.aggiungi(CONO, t.k(x % 2 ? 'erba' : 'erba-scura'), posa(x, 1.6, -7.6, 3.6, 5, 3.6)); } for (const x of [-7.5, 7.5]) lampione(t, x, -6.6); },
  corso: (t) => {
    suolo(t, t.k('marciapiede')); [[-9, 10], [-3, 12], [3, 9], [9, 11]].forEach(([x, h], i) => { casetta(t, i + 2, x!, -8, 5.6, h!, 5); t.c.aggiungi(TETTO, t.k(i % 2 ? '--magenta' : '--ciano'), posa(x!, 2.6, -4.6, 5, 0.9, 1.8)); vetrata(t, x! + 0.8, 1.5, -5.4, 2.6, 1.8); }); for (const x of [-11.6, 0, 11.6]) lampione(t, x, 1);
  },
  banca: (t) => {
    suolo(t, t.k('--mappa-lastricato')); t.box(t.k('cemento'), 0, 0, -7.5, 15, 10, 7); t.box(t.k('--giallo'), 0, 7.6, -3.9, 9, 1.5, 0.3, 0, 0.18); for (let i = 0; i < 4; i++) t.tubo(t.k('--bianco'), -5.4 + i * 3.6, 0, -3.4, 1.1, 7.2);
    t.box(t.k('inchiostro'), 0, 0, -3.9, 3, 5, 0.3, 0, 0); t.box(t.k('cemento-scuro'), 0, 10, -7.5, 16, 0.8, 8); transennata(t, 10.5);
  },
  zona: (t) => { suolo(t, t.k('--mappa-lastricato')); t.box(t.k('villa-3'), 0, 0, -7, 14, 9, 6); for (let i = 0; i < 10; i++) vetrata(t, -5.4 + (i % 5) * 2.7, i < 5 ? 2.6 : 6.2, -3.95, 1.5, 2); for (let i = 0; i < 5; i++) { t.tubo(t.k('ferro'), -6 + i * 3, 9, -5, 0.2, 4); t.box(t.k(['--ciano', '--magenta', '--giallo', '--bianco', 'gelati'][i]!), -5.1 + i * 3, 11.4, -5, 1.7, 1.2, 0.1, 0, 0.1); } transennata(t, 11.5); },
  cantiere: (t) => {
    suolo(t, t.k('suolo')); const f = t.k('ferro'), g = t.k('--giallo'); for (let p = 0; p < 3; p++) { t.box(t.k('cemento'), -3, 3.2 + p * 3.4, -8, 13, 0.5, 6.5); for (const x of [-9, -3, 3]) for (const z of [-10.8, -5.2]) t.box(t.k('cemento-scuro'), x, p * 3.4 + (p ? 0.3 : 0), z, 0.8, 3.2, 0.8, 0, 0.12); }
    t.box(g, 9, 0, -8, 1.3, 21, 1.3); t.box(g, 3.5, 20, -8, 24, 1.2, 1.2); t.box(t.k('cemento-scuro'), 14.4, 18.2, -8, 2.6, 2, 2); t.box(f, -4, 13.4, -8, 0.2, 6.6, 0.2, 0, 0.05); t.box(t.k('mattone-1'), -4, 12.4, -8, 3, 1.1, 1.6);
    for (let i = 0; i < 7; i++) t.box(i % 2 ? g : t.k('--bianco'), -10.5 + i * 3.5, 0, -1.6, 3.3, 2.4, 0.25, 0, 0.12); t.c.aggiungi(CONO, t.k('legno'), posa(9.5, 0, -2, 5, 2.6, 5));
  },
  biglietteria: (t) => { t.box(t.k('--ciano'), 0, 0, -1.4, 8, 3.8, 3); t.box(t.k('--nero'), 0, 3.8, -1, 9, 0.7, 4.4); for (const x of [-2.4, 0, 2.4]) { vetrata(t, x, 2.3, 0.13, 1.6, 1.3); t.box(t.k('--bianco'), x, 1.3, 0.3, 1.8, 0.2, 0.7, 0, 0.08); } },
  tornelli: (t) => { for (let i = -2; i <= 2; i++) t.box(t.k('--giallo'), i * 2.2, 0, 0, 0.7, 1.7, 2, 0, 0.14); t.box(t.k('--nero'), 0, 4.4, 0, 12, 0.7, 3.4); for (const x of [-5.6, 5.6]) t.box(t.k('cemento-scuro'), x, 0, 0, 0.6, 4.4, 0.6, 0, 0.12); },
  retro: (t) => { suolo(t, t.k('asfalto'), 9); t.box(t.k('ferro'), -5, 0, 5.6, 3.4, 3.8, 0.4); t.box(t.k('--magenta'), -5, 4, 5.5, 4.2, 0.5, 0.6, 0, 0.1); for (let i = 0; i < 3; i++) t.box(t.k('erba-scura'), 2.5 + i * 2.2, 0, 4.6, 1.9, 2, 1.6, 0, 0.14); },
};
/** Transenne ad arco davanti a un luogo chiuso. */
function transennata(t: Tavolozza, r: number) { for (let i = 0; i < 9; i++) { const a = -1.15 + (i / 8) * 2.3; t.box(t.k(i % 2 ? '--mappa-transenna' : '--bianco'), Math.sin(a) * r, 0.5, Math.cos(a) * r - 2, 2.4, 1, 0.3, a, 0.12); } }

/** Quale fondale per quale luogo: prima l'id, poi il tipo. */
const QUALE: Record<string, string> = {
  piazza_municipio: 'municipio', piazza_comune: 'municipio', piazza_concerto: 'concerto', piazza_fonderie: 'fonderie', magazzino: 'capannone', magazzino_fonderie: 'capannone', ex_fonderia: 'capannone', banchine: 'porto',
  perimetro_banca: 'banca', zona_rossa: 'zona', cantiere_stadio_nuovo: 'cantiere', corso_centro: 'corso', viale_stazione: 'viale', viale_concerto: 'viale', retro_tribuna: 'retro',
};
export const fondaleDi = (p: Posto): string | null => { const n = QUALE[p.id] ?? p.id; return FONDALI[n] ? n : null; };

export function costruisciLuoghi(pianta: Pianta): { gruppo: Group; ingombri: Ingombro[] } {
  const tutto = new Group(), ingombri: Ingombro[] = []; let qui = { x: 0, z: 0 };
  /** quello che sta all'altezza delle persone (non i lastricati, non i tetti) */ const segna = (x: number, y: number, z: number, l: number, h: number, w: number, giro = 0) => { if (y < TESTA && y + h > 0.4) ingombri.push({ x: qui.x + x, z: qui.z + z, giro, l, w }); };
  for (const p of Object.values(pianta.posti)) {
    const nome = fondaleDi(p); if (!nome || (nome === 'tornelli' && p.x === 0)) continue; // davanti allo stadio i tornelli ci sono già
    const g = new Group(), c = new Costruttore(); g.position.set(p.x, 0, p.z); qui = p; const via = pianta.vie[p.id]?.getSpacedPoints(60) ?? [];
    FONDALI[nome]!({ c, k: col, libero: (x, z) => spento('C210I01') || via.every((q) => Math.hypot(q.x - p.x - x, q.z - p.z - z) > 7.2), aggiungi: (o) => { g.add(o); }, box: (t, x, y, z, w, h, d, giro = 0, tratto = 0.16) => { c.aggiungi(CUBO, t, posa(x, y, z, w, h, d, giro), tratto); segna(x, y, z, w, h, d, giro); }, tubo: (t, x, y, z, r, h) => { c.aggiungi(TUBO, t, posa(x, y, z, r, h, r), 0.14); segna(x, y, z, r, h, r); } });
    g.add(c.fine()); tutto.add(g);
  }
  for (const [id, via] of Object.entries(pianta.vie)) { // le strade che la città non ha già
    const b = pianta.posti[id]!.buca!; if (b === 'davanti-sx' || b === 'davanti-dx') continue;
    tutto.add(nastro(via, 13, 0.18, col('marciapiede')), nastro(via, 9.4, 0.22, col('asfalto'))); for (let u = 0.02; u < 0.97; u += 0.05) tutto.add(nastro(via, 0.35, 0.26, col('linea'), u, u + 0.024));
  }
  return { gruppo: tutto, ingombri };
}

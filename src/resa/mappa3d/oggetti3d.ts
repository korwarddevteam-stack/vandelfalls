// 3D (PO-202): le cose che si vedono nelle chiamate, a misura di persona (statura.ts). Ognuna è una ricetta di solidi: così la
// stessa ricetta si disegna in scena e si misura nel guardiano (tests/oggetti-po202). Un pallone è un pallone, un ombrellone un ombrellone.
import { BackSide, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, Sprite, SpriteMaterial, AdditiveBlending, SRGBColorSpace, type BufferGeometry, type Color, type Matrix4 } from 'three';
import { token } from '../token.ts';
import { macchia } from './arredo3d.ts';
import { cuoio } from './calciatori3d.ts';
import { CHIOMA, CIMA, CONO, CUBO, TUBO } from './forme.ts';
import { col, fumetto, posa } from './materiali.ts';
import type { ClubDueColori } from './stadio3d.ts';

export interface Banco { aggiungi(g: BufferGeometry, colore: Color, m: Matrix4, tratto?: number, liscio?: boolean): Banco }
type Ricetta = (b: Banco, k: (n: string) => Color, club: ClubDueColori) => void;

const ricette = {
  tamburo: (b, k) => { b.aggiungi(TUBO, k('--magenta'), posa(0, 0.35, 0, 1.6, 0.9, 1.6), 0.07).aggiungi(TUBO, k('--bianco'), posa(0, 1.25, 0, 1.66, 0.1, 1.66), 0.06); for (const x of [-0.55, 0.55]) b.aggiungi(CUBO, k('ferro'), posa(x, 0, 0, 0.12, 0.4, 0.9), 0.04); },
  casse: (b, k) => { for (let i = 0; i < 6; i++) b.aggiungi(CUBO, k(i % 2 ? 'legno' : 'casa-4'), posa((i % 3) * 1.05 - 1.05, i > 2 ? 0.8 : 0, (i % 2) * 0.3, 0.95, 0.8, 0.9, i * 0.1), 0.08); },
  cartello: (b, k) => { b.aggiungi(CUBO, k('legno'), posa(0, 0, 0, 0.16, 2, 0.16), 0.05).aggiungi(CUBO, k('--giallo'), posa(0, 1.75, 0.05, 2.2, 1.15, 0.12), 0.08).aggiungi(CUBO, k('inchiostro'), posa(0, 2.42, 0.13, 1.6, 0.16, 0.05), 0).aggiungi(CUBO, k('inchiostro'), posa(-0.25, 2.08, 0.13, 1.1, 0.16, 0.05), 0); },
  mucchio: (b, k) => { for (let i = 0; i < 11; i++) b.aggiungi(CUBO, k(['cemento', 'legno', '--ciano', 'gelati'][i % 4]!), posa(((i * 7) % 5) * 0.55 - 1.1, (i % 3) * 0.28, ((i * 3) % 4) * 0.45 - 0.6, 0.75, 0.3, 0.5, i * 0.9), 0.06); },
  tavolo: (b, k) => { b.aggiungi(CUBO, k('--bianco'), posa(0, 0.9, 0, 3.4, 0.14, 1.3), 0.07); for (const x of [-1.45, 1.45]) for (const z of [-0.45, 0.45]) b.aggiungi(CUBO, k('ferro'), posa(x, 0, z, 0.12, 0.9, 0.12), 0.04); for (const x of [-0.9, 0.2]) b.aggiungi(CUBO, k('--giallo'), posa(x, 1.04, 0.1, 0.5, 0.05, 0.38), 0.03); },
  telecamera: (b, k) => { b.aggiungi(CUBO, k('inchiostro'), posa(0, 1.35, 0, 0.4, 0.38, 0.75), 0.04).aggiungi(CUBO, k('ferro'), posa(0, 1.42, 0.45, 0.24, 0.24, 0.22), 0.03).aggiungi(CONO, k('ferro'), posa(0, 0, 0, 0.75, 1.4, 0.75), 0.03); },
  /** Il microfono, attorno alla mano che lo tiene. */
  microfono: (b, k) => { b.aggiungi(CUBO, k('inchiostro'), posa(0, -0.16, 0, 0.09, 0.34, 0.09), 0.02).aggiungi(CUBO, k('--giallo'), posa(0, 0.12, 0, 0.2, 0.16, 0.2), 0.025).aggiungi(CHIOMA, k('ferro'), posa(0, 0.26, 0, 0.2, 0.24, 0.2), 0.025); },
  ombrellone: (b, k, club) => { b.aggiungi(TUBO, k('mezzo-bianco'), posa(0, 0, 0, 0.14, 3, 0.14), 0.04); for (let i = 0; i < 4; i++) b.aggiungi(CONO, i % 2 ? club.secondario : club.primario, posa(0, 2.6 + i * 0.26, 0, 4 - i, 1.1 - i * 0.24, 4 - i), i ? 0 : 0.08); },
  /** Il pupazzo gonfiabile del centravanti: è grande nella storia, ma si vede che è un pupazzo. */
  pupazzo: (b, k, club) => {
    const pelle = k('pelle-2'), nero = k('inchiostro'); for (const x of [-0.6, 0.6]) b.aggiungi(CIMA, club.secondario, posa(x, 0.35, 0, 1, 1.5, 1), 0.1, true).aggiungi(CHIOMA, nero, posa(x, 0, 0.2, 1, 0.6, 1.4), 0.08);
    b.aggiungi(CHIOMA, club.primario, posa(0, 1.4, 0, 2.5, 2.6, 1.8), 0.12).aggiungi(CHIOMA, pelle, posa(0, 3.5, 0, 1.7, 1.8, 1.6), 0.1).aggiungi(CHIOMA, k('capelli-1'), posa(0, 4.35, -0.12, 1.75, 1.05, 1.6), 0.08);
    for (const x of [-1, 1]) b.aggiungi(CHIOMA, club.primario, posa(x * 1.35, 2.7, 0, 1.1, 1.1, 0.9), 0.08).aggiungi(CIMA, pelle, posa(x * 1.65, 3.4, 0, 0.6, 1.3, 0.6), 0.08, true).aggiungi(CUBO, nero, posa(x * 0.32, 4.35, 0.76, 0.2, 0.32, 0.12), 0);
    b.aggiungi(CUBO, nero, posa(0, 4, 0.76, 0.6, 0.12, 0.1), 0);
  },
  /** La mascotte: una persona col testone di stoffa. */
  mascotte: (b, k, club) => {
    const pelo = k('--giallo'), nero = k('inchiostro'); for (const x of [-0.24, 0.24]) b.aggiungi(TUBO, pelo, posa(x, 0, 0, 0.32, 0.7, 0.32), 0.05).aggiungi(CUBO, club.secondario, posa(x, 0, 0.1, 0.36, 0.16, 0.55), 0.04);
    b.aggiungi(CHIOMA, club.primario, posa(0, 0.5, 0, 1.05, 1.1, 0.85), 0.06).aggiungi(CHIOMA, pelo, posa(0, 1.25, 0, 1.15, 1.05, 1.05), 0.06).aggiungi(CHIOMA, k('--bianco'), posa(0, 1.4, 0.38, 0.55, 0.42, 0.4), 0.03).aggiungi(CUBO, nero, posa(0, 1.66, 0.58, 0.16, 0.1, 0.06), 0);
    for (const x of [-1, 1]) b.aggiungi(CHIOMA, pelo, posa(x * 0.42, 2.02, 0, 0.36, 0.38, 0.24), 0.04).aggiungi(CHIOMA, pelo, posa(x * 0.62, 0.95, 0.1, 0.3, 0.55, 0.3), 0.04).aggiungi(CUBO, nero, posa(x * 0.2, 1.84, 0.48, 0.1, 0.16, 0.06), 0);
  },
} satisfies Record<string, Ricetta>;
export const RICETTE: Record<keyof typeof ricette, Ricetta> = ricette;
/** Quanto possono essere alte e larghe, in persone da 2: chi le mette più grandi se ne accorge dal guardiano. */
export const MASSIMI: Record<keyof typeof ricette, readonly [number, number]> = { tamburo: [0.8, 1], casse: [1, 1.8], cartello: [1.6, 1.3], mucchio: [0.6, 1.9], tavolo: [0.6, 1.9], telecamera: [1, 0.6], microfono: [0.35, 0.2], ombrellone: [2, 2.2], pupazzo: [2.9, 2.2], mascotte: [1.25, 0.9] };

/** Quello che c'è scritto sugli striscioni: solo parole già dette nei testi approvati. «striscione:kiln:3» prende la terza; senza numero resta bianco. */
export const SCRITTE = ['Fratelli', 'MAGAZZINO VUOTO', 'RIDATECI IL FABBRO', 'IL FABBRO SCAPPA, LA CITTÀ PAGA', 'IL FABBRO TORNERÀ', 'SALUTI DAL MARE', 'RAILHEAD NON DIMENTICA', 'Lo stadio è nostro', 'LO STADIO NON È ZONA ROSSA', 'CHI TOCCA IL CAPO TOCCA TUTTI', 'Fonderie', 'Collina', 'ultima partita nello stadio vecchio', 'Varrone & Figli', 'IL GIORNO DOPO'] as const;

/** Lo striscione, col bordo dei colori di chi lo tiene e la scritta della chiamata. */
export function telo(club: ClubDueColori, scritta: string | undefined): Mesh {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 192; const f = c.getContext('2d')!, stile = (x: Color) => `#${x.getHexString()}`;
  f.fillStyle = token('--mappa-cartellone'); f.fillRect(0, 0, 1024, 192); for (const [x, t] of [[0, club.primario], [34, club.secondario], [956, club.secondario], [990, club.primario]] as const) { f.fillStyle = stile(t); f.fillRect(x, 0, 34, 192); }
  f.strokeStyle = token('--nero'); f.lineWidth = 10; f.strokeRect(5, 5, 1014, 182);
  if (scritta) { f.fillStyle = token('--nero'); f.textAlign = 'center'; f.textBaseline = 'middle'; f.font = ['700 112', `px ${getComputedStyle(document.documentElement).getPropertyValue('--font-titoli')}`].join(''); f.fillText(scritta.toUpperCase(), 512, 104, 850); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const m = new Mesh(new PlaneGeometry(9, 1.7), new MeshBasicMaterial({ map: t, side: DoubleSide })); m.position.set(0, 2.55, 0); return m;
}

/** Un pallone vero (coi pentagoni) o uno gonfiabile a spicchi, dove serve grande. */
export function palla(raggio: number, club?: ClubDueColori): Group {
  const g = new Group(), scuro = new MeshBasicMaterial({ color: col('inchiostro'), side: BackSide }); let mappa: CanvasTexture;
  if (club) { const c = document.createElement('canvas'); c.width = 192; c.height = 32; const f = c.getContext('2d')!; for (let i = 0; i < 6; i++) { f.fillStyle = `#${(i % 2 ? col('--bianco') : club.primario).getHexString()}`; f.fillRect(i * 32, 0, 32, 32); } mappa = new CanvasTexture(c); mappa.colorSpace = SRGBColorSpace; } else mappa = cuoio();
  const corpo = new Mesh(new SphereGeometry(raggio, 24, 16), fumetto({ map: mappa })); corpo.castShadow = true; g.add(corpo, new Mesh(new SphereGeometry(raggio + Math.min(0.08, raggio * 0.12), 20, 14), scuro)); return g;
}

/** Aloni tondi di luce, girati sempre verso chi guarda: torce, schermi dei telefoni, lampeggianti degli allarmi. */
export function aloni(colore: Color, cuore: Color): (x: number, y: number, z: number, largo: number) => Group {
  const map = macchia(), luce = (color: Color, opacity: number) => new SpriteMaterial({ map, color, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false }), fuori = luce(colore, 0.85), dentro = luce(cuore, 1);
  return (x, y, z, largo) => { const g = new Group(), a = new Sprite(fuori), b = new Sprite(dentro); a.scale.setScalar(largo); b.scale.setScalar(largo * 0.42); g.add(a, b); g.position.set(x, y, z); return g; };
}

// 3D (PO-200): le divise della partita, dai colori dei due club (dati). Le due squadre si distinguono sempre fra loro e dal prato: se
// la maglia degli ospiti somiglia a quella dei padroni di casa o all'erba, si gioca con la seconda divisa.
import type { Color } from 'three';
import { spento } from '../../interruttori.ts';
import type { ClubDueColori } from './stadio3d.ts';

export interface Divisa { maglia: Color; calzoncini: Color; calzettoni: Color }
/** Distanza fra due colori come li vede l'occhio, circa (0 uguali). */
export const distanza = (a: Color, b: Color): number => { const [x, y] = [a, b].map((c) => c.clone().convertLinearToSRGB()) as [Color, Color], m = (x.r + y.r) / 2; return Math.sqrt((2 + m) * (x.r - y.r) ** 2 + 4 * (x.g - y.g) ** 2 + (3 - m) * (x.b - y.b) ** 2); };
const VICINI = 0.75;

export function divise(club: { sx: ClubDueColori; dx: ClubDueColori }, col: (nome: string) => Color): { squadre: [Record<'campo' | 'portiere', Divisa>, Record<'campo' | 'portiere', Divisa>]; terna: Divisa } {
  const prato = col('--mappa-prato-1'), veste = (c: ClubDueColori, contro: Color | null): Divisa => {
    const buona = (m: Color) => Math.min(distanza(m, prato), contro ? distanza(m, contro) : 9), scelte = [[c.primario, c.secondario], [c.secondario, c.primario], [col('--bianco'), c.primario], [col('inchiostro'), c.primario]] as const;
    const [maglia, altro] = spento('C200D01') ? scelte[0] : scelte.find(([m]) => buona(m) >= VICINI) ?? scelte[0]; return { maglia, calzoncini: altro, calzettoni: maglia };
  };
  const a = veste(club.sx, null), b = veste(club.dx, a.maglia), usati = [a.maglia, b.maglia, prato];
  // I portieri hanno un colore tutto loro, il più lontano da chi è in campo; il secondo lontano anche dal primo
  const tinte = ['--giallo', '--magenta', '--ciano', 'gelati', 'camion', 'lampione', 'casa-3'].map(col), porta = (): Divisa => { const m = tinte.reduce((x, y) => (Math.min(...usati.map((u) => distanza(y, u))) > Math.min(...usati.map((u) => distanza(x, u))) ? y : x)); usati.push(m); return { maglia: m, calzoncini: col('inchiostro'), calzettoni: m }; };
  return { squadre: [{ campo: a, portiere: porta() }, { campo: b, portiere: porta() }], terna: { maglia: col('inchiostro').lerp(col('cemento-scuro'), 0.18), calzoncini: col('inchiostro'), calzettoni: col('inchiostro') } };
}

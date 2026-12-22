// Prova 3D (PO-171, D-290): di che colore è la gente. I due lati dello stadio, padroni di casa e ospiti, i due club della città e
// chi tifa in ogni settore («@settore»); dove i dati non lo dicono, i grigi della folla.
import type { Missione } from '../../logica/tipi.ts';
import { club as datiClub } from '../dati.ts';
import { col } from './materiali.ts';
import type { Pianta } from './pianta.ts';
import type { ClubDueColori } from './stadio3d.ts';

const KILN = 'cinderwick_united', SKYFIELD = 'larkspire_athletic';
export type Colori = Record<string, ClubDueColori> & { sx: ClubDueColori; dx: ClubDueColori };

export function coloriDi(m: Missione, pianta: Pianta): Colori {
  const di = (id: string | undefined): ClubDueColori => {
    const c = datiClub.get(id ?? '')?.colori, primario = col('--mappa-folla-2'), secondario = col('--mappa-folla-1');
    return { primario: c ? primario.set(c.primario) : primario, secondario: c ? secondario.set(c.secondario) : secondario };
  };
  const curva = (id: string) => m.mappa.settori.find((s) => s.id === id)?.club, { sx, dx } = pianta.club;
  const ospiti = m.partita?.ospiti ?? curva('curva_ospiti') ?? dx, casa = m.partita?.casa ?? (ospiti === dx ? sx : dx);
  const via = (id: string) => (id === 'strada_cinderwick' || id === 'piazza_fonderie' ? KILN : id === 'strada_larkspire' ? SKYFIELD : undefined);
  const suo = (s: { id: string; club?: string }) => s.club ?? m.ondate.flatMap((o) => o.eventi).find((e) => e.settore === s.id && e.club)?.club ?? via(s.id);
  return { sx: di(sx), dx: di(dx), kiln: di(KILN), sky: di(SKYFIELD), osp: di(ospiti), casa: di(casa), ...Object.fromEntries(m.mappa.settori.map((s) => [`@${s.id}`, di(suo(s))])) };
}

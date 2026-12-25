// Che cosa si sente in ogni scena (PO-175): il fondo segue l'inquadratura e la folla, gli effetti i cambi di schermata.
import type { Folla } from '../mappa/folla.ts';
import type { Effetto, Fondo } from '../suoni.ts';
import type { Tempo } from './meteo.ts';
import type { Vista3D } from './regia.ts';

const GENTE: Record<Folla['spalti'], number> = { vuoti: 0, arrivo: 0.22, pieni: 0.6, deflusso: 0.18 };

export function fondoDi(ripresa: string, folla: Folla, tempo: Tempo = 'sereno'): Fondo {
  const dentro = /^(sala|bar)/.test(ripresa), vicino = /^(curva|campo|tribuna|spalti)/.test(ripresa) ? 1.35 : 1, gente = GENTE[folla.spalti], corteo = folla.cortei.length > 0, pioggia = (tempo === 'grandine' ? 0.8 : tempo === 'pioggia' ? 0.55 : 0) * (/^(sala|bar)/.test(ripresa) ? 0.4 : 1), strada = ripresa.startsWith('strada_') && corteo;
  if (dentro) return { folla: gente * 0.16, cori: gente * 0.08, citta: 0.12, sala: 0.6, pioggia }; // dalla sala lo stadio arriva attutito
  return { folla: gente * vicino, cori: strada ? 0.55 : folla.spalti === 'pieni' ? 0.38 * vicino : corteo ? 0.2 : 0, citta: 0.34, sala: 0, pioggia };
}

export interface Istante { schermata: string; chiamata: string; urgente: boolean; ripresa: string; umore: string }
/** L'effetto che accompagna il passaggio da un istante all'altro, se ce n'è uno. */
export function effettoDi(prima: Istante | null, ora: Istante): Effetto | null {
  if (ora.chiamata && ora.chiamata !== prima?.chiamata) return ora.urgente ? 'urgente' : 'radio';
  if (ora.schermata !== prima?.schermata) {
    if (ora.schermata === 'fischio') return 'fischio';
    if (ora.schermata === 'tono' || ora.schermata === 'verbale') return ora.umore === 'fiero' ? 'bene' : ora.umore === 'sconfitto' || ora.umore === 'teso' ? 'male' : null;
  }
  return prima && ora.ripresa !== prima.ripresa ? 'volo' : null;
}

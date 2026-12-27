// Che cosa si sente in ogni scena (PO-175): gli effetti seguono i cambi di schermata. PO-197: nessun sottofondo, solo la pioggia dove piove.
import type { Effetto } from '../suoni.ts';
import type { Tempo } from './meteo.ts';
import type { Vista3D } from './regia.ts';

/** Quanto si sente piovere, 0-1: al chiuso arriva attutita, senza pioggia è silenzio. */
export const pioggiaDi = (ripresa: string, tempo: Tempo = 'sereno') => (tempo === 'grandine' ? 0.8 : tempo === 'pioggia' ? 0.55 : 0) * (/^(sala|bar)/.test(ripresa) ? 0.4 : 1);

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

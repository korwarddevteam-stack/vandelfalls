// I fili della partita raccontati nel finale (D-165, D-171): quali, in che ordine, con quale testo. Li disegna la scena 3D
// (mappa3d/sfondi.ts, quadriFinale).
import { spento } from '../interruttori.ts';

/** Il nome del filo nei testi («finale.X») e la variabile che decide la didascalia (data/stato.json). */
// C43-01 (D-196): «carte» (D-189, i faldoni di e35) dopo il fascicolo. Rosso __NO_C4301: senza «carte».
export const TAVOLE = [['fabbro', 'rapporto_dessi'], ['testimone', 'testimone'], ['busta', 'busta'], ['talpa', 'sospetti_talpa'], ['fascicolo', 'fascicolo'], ['carte', 'carte']] as const;
export const tavoleFinale = () => (spento('C4301') ? TAVOLE.filter(([x]) => x !== 'carte') : TAVOLE);
/** D-197: i fili senza un quadro loro stanno come riga sotto un altro (filo → quadro). Rosso __NO_C4301P: nessuna riga. */
export const RIGHE: Record<string, string> = { pista_cattura: 'fabbro' };
export const righeFinale = () => (spento('C4301P') ? {} : RIGHE);

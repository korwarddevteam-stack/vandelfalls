// Episodi nella resa (D-059…D-062): quali si possono giocare, da quali variabili parte un tentativo,
// come si chiude nel salvataggio. I calcoli di stelle e registro stanno in src/logica/episodi.ts.
import { valuta } from '../logica/condizioni.ts';
import { registra, superato, valutaEpisodio, variabiliDiPartenza, type Risultato } from '../logica/episodi.ts';
import { iniziaMissione, type EsitoMissione, type InCorso } from '../logica/missione.ts';
import { semeEpisodio } from '../logica/partita.ts';
import { obiettiviPresi, unisciObiettivi, type TabellaObiettivi } from '../logica/obiettivi.ts';
import tabella from '../logica/obiettivi.json';
import type { Missione } from '../logica/tipi.ts';
import type { Salvataggio } from '../salvataggi/salvataggio.ts';
import { dichiarate, missioni } from './dati.ts';

/** PO-178 C: le soglie degli obiettivi dell'episodio (tools/obiettivi.mjs). */
export const soglieDi = (id: string) => (tabella as TabellaObiettivi)[id];

export type StatoEpisodio = 'superato' | 'da_rigiocare' | 'disponibile' | 'futuro';

/** Un episodio si gioca se i precedenti sono superati e la sua condizione è vera; superato = rigiocabile. */
export function statoEpisodio(s: Salvataggio, m: Missione): StatoEpisodio {
  if (superato(s.episodi, m.id)) return 'superato';
  const prima = missioni.filter((x) => x.episodio < m.episodio);
  if (!prima.every((x) => superato(s.episodi, x.id)) || !valuta(m.disponibile_se, s.variabili)) return 'futuro';
  return (s.episodi[m.id]?.tentativi ?? 0) > 0 ? 'da_rigiocare' : 'disponibile';
}

/** Il primo episodio ancora da superare, se c'è. */
export const prossimoEpisodio = (s: Salvataggio) => missioni.find((m) => statoEpisodio(s, m) !== 'superato' && statoEpisodio(s, m) !== 'futuro') ?? null;

/** Ogni tentativo parte dalle variabili di prima del primo tentativo (D-062), con un seme di partita suo (D-241).
 *  globalThis.__VALMORA_SEME_PARTITA fissa il seme nelle prove (tools/partita-3d.mjs), che giocano col motore la stessa partita. */
const semeFisso = () => (globalThis as { __VALMORA_SEME_PARTITA?: number }).__VALMORA_SEME_PARTITA;
export const iniziaEpisodio = (s: Salvataggio, m: Missione): InCorso =>
  iniziaMissione(m, variabiliDiPartenza(s.episodi, m.id, s.variabili), dichiarate, semeFisso() ?? semeEpisodio(s.seme, m.id, s.episodi[m.id]?.tentativi ?? 0));

/**
 * Chiude un tentativo nel salvataggio. Le variabili della storia cambiano solo se il tentativo è il
 * nuovo migliore E l'episodio è l'ultimo superato (nessun episodio dopo è superato): così rigiocare un
 * episodio vecchio non costringe a ricalcolare quelli dopo (D-062). Un fallimento non cambia la storia.
 */
export function chiudiEpisodio(s: Salvataggio, m: Missione, e: EsitoMissione, ic: Pick<InCorso, 'seme' | 'partenze'>): { salvataggio: Salvataggio; risultato: Risultato; migliore: boolean; nuovi: string[] } {
  const risultato = valutaEpisodio(m, e);
  const prima = variabiliDiPartenza(s.episodi, m.id, s.variabili);
  const { registro: senza, migliore } = registra(s.episodi, m.id, prima, risultato, e.variabili);
  // PO-178 C: gli obiettivi si prendono in qualunque tentativo superato e restano, come il risultato migliore
  const avuti = s.episodi[m.id]?.obiettivi, tutti = unisciObiettivi(avuti, obiettiviPresi(m, e, ic, soglieDi(m.id))), nuovi = tutti.filter((x) => !avuti?.includes(x));
  const registro = tutti.length ? { ...senza, [m.id]: { ...senza[m.id]!, obiettivi: tutti } } : senza;
  const ultimo = !missioni.some((x) => x.episodio > m.episodio && superato(registro, x.id));
  const concluse = migliore && !s.missioni_concluse.includes(m.id) ? [...s.missioni_concluse, m.id] : s.missioni_concluse;
  return {
    salvataggio: { ...s, episodi: registro, missioni_concluse: concluse, variabili: migliore && ultimo ? e.variabili : s.variabili, in_corso: null },
    risultato, migliore, nuovi,
  };
}

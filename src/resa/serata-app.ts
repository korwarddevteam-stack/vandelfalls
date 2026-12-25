// PO-178 pacchetto C: la serata a sorpresa nel salvataggio. Le regole sono in src/logica/serata.ts; qui il giorno del telefono e gli
// episodi superati. La serata non scrive mai variabili, stelle o registro degli episodi: solo «serata» (in corso) e «serate».
import { superato } from '../logica/episodi.ts';
import type { InCorso } from '../logica/missione.ts';
import { iniziaTappa, puntiOndata, segnaSerata, serataDi, serataFinita, type Serata } from '../logica/serata.ts';
import type { Salvataggio } from '../salvataggi/salvataggio.ts';
import type { TestataApp } from './app-ondata.tsx';
import { dichiarate, missione, missioni } from './dati.ts';

/** Il giorno di oggi per chi gioca (ora del telefono), «2026-12-24». globalThis.__VALMORA_GIORNO lo fissa per le prove. */
export const oggi = (): string => {
  const fisso = (globalThis as { __VALMORA_GIORNO?: string }).__VALMORA_GIORNO; if (fisso) return fisso;
  const d = new Date(), due = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
};

export const serataDiOggi = (s: Salvataggio): Serata | null => serataDi(oggi(), missioni.filter((m) => superato(s.episodi, m.id)));

/** Il salvataggio all'inizio della prossima tappa della serata. */
export function apriTappa(s: Salvataggio, x: Serata): Salvataggio {
  const tappa = x.tappe[x.punti.length]!, m = missione(tappa.missione);
  return { ...s, serata: x, in_corso: iniziaTappa(m, tappa, x, s.episodi[m.id]?.variabili_prima ?? s.variabili, dichiarate), rapporto_aperto: null, bozza: null };
}

/** Chiude la tappa appena giocata: o si apre la prossima, o la serata è finita e va nel registro. */
export function chiudiTappa(s: Salvataggio, ic: InCorso): { salvataggio: Salvataggio; finita: Serata | null } {
  const x = s.serata!, dopo: Serata = { ...x, punti: [...x.punti, puntiOndata(missione(ic.missione), ic.rapporti.at(-1)!)] };
  if (!serataFinita(dopo)) return { salvataggio: apriTappa(s, dopo), finita: null };
  return { salvataggio: { ...s, serata: null, serate: segnaSerata(s.serate, dopo), in_corso: null, rapporto_aperto: null, bozza: null }, finita: dopo };
}

/** In testata «Ondata 3/4» diventa «Serata 2/3»: le tre ondate vengono da episodi diversi. */
export const testataSerata = (x: TestataApp, s: Serata): TestataApp => ({ ...x, etichetta: x.etichetta.replace(/[Oo]ndata \d+(\/| di )\d+/, `Serata ${s.punti.length + 1}$1${s.tappe.length}`) });

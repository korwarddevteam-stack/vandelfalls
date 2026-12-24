// La tastiera del computer (PO-178): A, B, C (o 1, 2, 3) scelgono la risposta, Invio va avanti, Esc torna indietro, F lo schermo intero.
// Preme i pulsanti che si vedono: nessuna regola nuova. Mai i pulsanti che cancellano qualcosa (ricomincia, importa, rigioca).
import { eseguiIndietro } from './indietro.ts';
import { cambiaSchermo } from './TastoSchermo.tsx';

/** Quello che Invio può premere, dal più urgente: il primo che c'è vince. */
export const AVANTI = ['conferma-risposta', 'film-avanti', 'guida-avanti', 'guida-fine', 'passo', 'conferma-davvero', 'conferma', 'inizia', 'avanti', 'rapporto', 'prossimo', 'vai-prossimo', 'epilogo', 'avvia-episodio', 'continua'];

export type Comando = { tipo: 'risposta'; quale: number } | { tipo: 'avanti' | 'indietro' | 'schermo' };
/** Che cosa vuol dire un tasto; null = non è nostro. */
export function comandoDi(e: { key: string; ctrlKey?: boolean; altKey?: boolean; metaKey?: boolean; repeat?: boolean }): Comando | null {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return null;
  if (e.key === 'Enter' || e.key === 'ArrowRight') return { tipo: 'avanti' };
  if (e.key === 'Escape' || e.key === 'ArrowLeft') return { tipo: 'indietro' };
  if (/^[1-5]$/.test(e.key)) return { tipo: 'risposta', quale: Number(e.key) - 1 };
  if (/^[a-e]$/i.test(e.key)) return { tipo: 'risposta', quale: e.key.toLowerCase().charCodeAt(0) - 97 };
  return e.key.toLowerCase() === 'f' ? { tipo: 'schermo' } : null;
}

const pronto = (e: HTMLElement) => !!e.offsetWidth && !(e as HTMLButtonElement).disabled && getComputedStyle(e).visibility !== 'hidden';
const primo = (azioni: string[]) => { for (const a of azioni) { const e = [...document.querySelectorAll<HTMLElement>(`main [data-azione="${a}"]`)].find(pronto); if (e) return e; } return null; };

/** PO-148: scelta una risposta con Invio (dal Tab), un secondo Invio involontario non la conferma: si conferma col pulsante, con la
 *  freccia destra o riscegliendo con la lettera. Chi sceglie con A, B, C, coi numeri o col mouse conferma con Invio. */
export const confermaConInvio = (tasto: string, sceltaConInvio: boolean): boolean => tasto !== 'Enter' || !sceltaConInvio;

export function preparaTastiera() {
  let sceltaConInvio = false;
  addEventListener('pointerdown', () => { sceltaConInvio = false; }, true);
  addEventListener('keydown', (e) => {
    const qui = document.activeElement as HTMLElement | null, k = comandoDi(e); if (!k || e.defaultPrevented || qui?.matches('input, textarea, select')) return;
    if (k.tipo === 'risposta') { const o = document.querySelectorAll<HTMLElement>('main .opzione')[k.quale]; if (o && pronto(o)) { sceltaConInvio = false; o.click(); e.preventDefault(); } }
    else if (k.tipo === 'schermo') cambiaSchermo();
    else if (k.tipo === 'indietro') { if (primo(['annulla-risposta'])) primo(['annulla-risposta'])!.click(); else if (e.key === 'ArrowLeft') primo(['indietro', 'guida-indietro'])?.click(); else eseguiIndietro(); }
    else {
      const chiede = primo(['conferma-risposta']), suo = qui?.matches(':focus-visible') && qui.matches('main button') && pronto(qui) && !qui.matches('.opzione'); // chi si muove col Tab preme quello che ha scelto
      if (suo && !(chiede && !qui!.closest('.decidi-risposta'))) { if (e.key === 'ArrowRight') return; return; }
      if (!chiede) sceltaConInvio = e.key === 'Enter' && !!qui?.matches('.opzione');
      else if (!confermaConInvio(e.key, sceltaConInvio)) { e.preventDefault(); return; }
      const b = chiede ?? primo(AVANTI); if (b) { b.click(); e.preventDefault(); }
    }
  });
}

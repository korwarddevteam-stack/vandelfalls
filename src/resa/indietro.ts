// Tasto indietro del telefono e del browser (S-21, D-104, C14-05; PO-207, D-341): mai uscire dal gioco a metà. In ordine:
//  - quello che sta sopra la schermata si chiude (riepilogo, conferme, aiuto, menu «Altro», risposta non ancora confermata);
//  - una schermata a passi rilegge il passo precedente (gestore registrato da Passi, Film, guida);
//  - altrimenti si torna alla schermata prima o alla home, con la partita salvata (App). Niente di confermato si annulla.
// Dalla home il tasto indietro esce, come ci si aspetta.
// Nell'app Android tasto e gesto dal bordo arrivano da MainActivity.java, che chiede a window.__indietro: senza, Android chiudeva
// l'app da qualunque schermata, perché la cronologia della pagina non la guarda. Rosso C207I01: nessuna risposta, come prima.
// Nel browser c'è una voce di cronologia «trappola»: il tasto la consuma e qui si decide. Rosso C25I01: nessuna trappola.
import { useEffect } from 'react';
import { spento } from '../interruttori.ts';

type Gestore = () => boolean; // vero = gestito
const pila: Gestore[] = [], sopra: Gestore[] = [];
let armato = false;
let allaHome: Gestore = () => false;

const arma = () => {
  if (armato || spento('C25I01') || typeof history === 'undefined') return;
  history.pushState({ vandelfalls: 'indietro' }, '');
  armato = true;
};

/** Il tasto Esc (tastiera.ts): chiude quello che sta sopra o torna al passo di prima; mai fuori dalla partita. */
export const eseguiIndietro = (): boolean => [...(spento('C207I02') ? [] : sopra), ...[...pila].reverse()].some((f) => f());

/** Il tasto indietro: falso = siamo alla home e non c'è niente da chiudere, si esce. */
const indietro = (): boolean => eseguiIndietro() || allaHome();

if (typeof window !== 'undefined') {
  (window as unknown as { __indietro: Gestore }).__indietro = () => !spento('C207I01') && indietro();
  window.addEventListener('popstate', () => {
    if (!armato) return;
    armato = false;
    if (indietro()) arma(); else history.back(); // alla home la trappola era rimasta: si esce davvero, non serve premere due volte
  });
}

/** App: fuori dalla home la trappola è armata; «home» torna alla schermata prima e dice se l'ha fatto. */
export function useIndietroApp(inHome: boolean, home: Gestore) {
  allaHome = home;
  useEffect(() => { if (!inHome) arma(); }, [inHome]);
  useEffect(() => () => { allaHome = () => false; }, []); // gioco fermo (errore.tsx): il tasto esce, non resta senza effetto
}

const useGestore = (dove: Gestore[], f: Gestore | null) => useEffect(() => {
  if (!f) return;
  dove.push(f);
  return () => { const i = dove.lastIndexOf(f); if (i >= 0) dove.splice(i, 1); };
}, [dove, f]);

/** Una schermata registra cosa fa il tasto indietro finché è montata (null = niente). */
export const useIndietro = (f: Gestore | null) => useGestore(pila, f);

/** Quello che sta sopra la schermata (riquadro, conferma, menu): il tasto indietro lo chiude, prima di ogni altra cosa. Rosso C207I02: no. */
export function useIndietroChiudi(aperto: boolean, chiudi: () => void) {
  useGestore(sopra, aperto ? () => { chiudi(); return true; } : null);
  useEffect(() => { if (aperto && !spento('C207I02')) arma(); }, [aperto]);
}

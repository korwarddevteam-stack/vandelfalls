// C33-06 (D-143): a fine ondata, prima del rapporto, una scena breve: protagonista e vice in sala, con la faccia
// della serata (PO-059; li disegna la scena 3D, UMORI_ONDATA). Avanza da sola dopo TONO_MS,
// oppure con un tocco o con Invio/Spazio. Il fuoco va sulla scena (D-142), nessun comando da premere per sbaglio.
// Rosso C110V01: niente scena, il rapporto subito, come prima.
import { useEffect, useRef } from 'react';
import type { TonoOndata } from '../espressioni.ts';
import { secondoMs } from './Ondata.tsx';

export const TONO_MS = 2000;

export function Tono(p: { tono: TonoOndata; n: number; avanti: () => void }) {
  const avanti = useRef(p.avanti); avanti.current = p.avanti; // il conto parte una volta sola, anche se la scena si ridisegna
  useEffect(() => {
    const vai = () => avanti.current(), id = setTimeout(vai, (TONO_MS * secondoMs()) / 1000); // il giro foto non aspetta il tempo reale (PO-121)
    const tasto = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vai(); } };
    addEventListener('keydown', tasto);
    return () => { clearTimeout(id); removeEventListener('keydown', tasto); };
  }, []);
  return (
    <div className="tono-ondata" data-tono-scena={p.tono} onClick={() => avanti.current()} data-finestra>
      <p className="tenue">Fine dell'ondata {p.n}</p>
    </div>
  );
}

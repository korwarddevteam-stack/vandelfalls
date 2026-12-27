// Che cosa mostra la scena 3D di un episodio e che cosa ci si può toccare: lo decide la schermata (App, app-ondata, mossa-ui, guida).
import type { ReactNode } from 'react';
import type { Disposizione, Missione } from '../../logica/tipi.ts';
import type { Bisogno } from '../../logica/urgenze.ts';
import type { Segno } from '../segni.ts';

export interface MappaProps {
  m: Missione;
  /** settori illuminati: quello della chiamata, quello di cui parla la fonte */
  accesi?: string[];
  /** PO-187: il posto dove vanno le unità; azzurro, perché giallo e verde dicono già la tensione */
  scelto?: string | null;
  /** PO-193: dove arriva il pericolo e se le unità messe bastano (mentre si schiera) */
  bisogni?: Record<string, Bisogno> | null;
  /** PO-089: settore di cui parla la chiamata in corso */
  citato?: string;
  /** PO-085: segni dell'ultima risposta (▲/▼ pressione o tensione, squadre), per un attimo */
  segni?: Segno[];
  /** tensione per settore: si vede solo come colore e forma (D-055), mai il numero */
  tensione?: Record<string, number> | null;
  presenze?: Disposizione | null;
  /** unità fisse già montate nelle ondate prima (transenne, D-082): si vedono col lucchetto e non si ritirano */
  fisse?: Disposizione | null;
  /** tocco su un settore, e tocco su un'unità già schierata */
  onSettore?: (settore: string) => void;
  onTogli?: (risorsa: string, settore: string) => void;
  /** D-241 idea B (mossa-ui.tsx): si toccano solo le unità spostabili («risorsa@settore»), poi solo i settori ammessi */
  mossa?: { spostabili: string[]; inMano: string | null; ammessi: string[] };
  /** PO-152 (D-241): rapporto radio del costo dopo «Conferma», per il lettore di schermo */
  radio?: ReactNode;
  /** città vuota (niente folla né cortei): il fischio finale, il verbale */
  vuota?: boolean;
}

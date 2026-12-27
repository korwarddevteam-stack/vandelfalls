// Sala operativa: il vice (D-054) presenta la giornata (campo «introduzione» della missione), tutte le battute
// in una carta (PO-199; rosso C199C01: una per passo, come in S-10); sulla mappa
// si accendono i settori. Se l'introduzione manca nei dati si vede la chiave, senza crash.
import { ChevronRight, Coffee } from 'lucide-react';
import { Fragment, useState, type ReactNode } from 'react';
import type { Missione } from '../../logica/tipi.ts';
import { t } from '../dati.ts';
import { Icona } from '../icone.tsx';
import { Sfida } from '../stemma.tsx';
import { VignettaApertura } from '../vignette-gioco.tsx';
import { insieme } from './carte.ts';
import { Mittente } from './Fumetto.tsx';
import { Passi } from './Passi.tsx';
import { Messaggio } from './Scena.tsx';

export function Sala(p: { m: Missione; avanti: () => void; /** PO-178 C: gli obiettivi dell'episodio, solo nel 3D */ obiettivi?: ReactNode; /** PO-181: primo episodio mai giocato: le battute insieme, senza la sfida (appena vista nel film) né gli obiettivi */ breve?: boolean }) {
  const [passo, setPasso] = useState(0);
  const battute = p.m.introduzione ?? [`testi:${p.m.id}.introduzione`];
  const sfida = Sfida({ m: p.m }); // la sfida della serata è il primo passo, se ci sono club
  // Serate senza sfida (e04, e11, e17, e30, e35): nel 3D la vignetta non c'è e la scheda restava vuota (PO-174): dice il fatto della serata
  const vice = battute.map((x, i) => (
    <Messaggio key={i} classe="vice" dati={`vice-${i + 1}`}>
      {i === 0 && <Mittente icona={Coffee} nome="Il vice" vice chi="vice" />}
      <p className={i === 0 ? 'testo-vice' : undefined}>{t(x)}</p>
    </Messaggio>
  ));
  const parla = p.breve || insieme() ? [<Fragment key="vice">{vice}</Fragment>] : vice;
  return (
    <Passi nome="Sala operativa" passo={passo} vai={setPasso}
      passi={p.breve ? parla : [<div key="sfida" className="scheda stasera" data-stasera><p className="etichetta">Stasera</p><VignettaApertura m={p.m} />{sfida ?? <p className="stasera-fatto">{t(`testi:${p.m.id}.ondata1.i`)}</p>}</div>, ...parla, ...(p.obiettivi ? [<Fragment key="obiettivi">{p.obiettivi}</Fragment>] : [])]}
      fine={<button className="pulsante" data-azione="avanti" onClick={p.avanti}>Ascolta le fonti<Icona di={ChevronRight} /></button>} />
  );
}

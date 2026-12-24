// PO-178 pacchetto C: i tre obiettivi di un episodio, con quelli già presi. Solo nella versione 3D (la mappa piatta resta com'è, D-289).
import { Circle, CircleCheckBig } from 'lucide-react';
import { OBIETTIVI, type Obiettivo, type Soglie } from '../../logica/obiettivi.ts';
import { t } from '../dati.ts';
import { Icona } from '../icone.tsx';

const testo = (o: Obiettivo, s: Soglie, ondate: number) => o === 'coperte' ? `${t('obiettivi.coperte')} ${s.coperte} su ${ondate}`
  : o === 'risparmio' ? (s.risparmio ? `${t('obiettivi.risparmio')} ${s.risparmio}` : t('obiettivi.risparmio.zero')) : t('obiettivi.filato');

export function Obiettivi(p: { soglie: Soglie; ondate: number; presi: readonly string[]; /** presi per la prima volta in questo tentativo */ nuovi?: readonly string[] }) {
  return (
    <div className="scheda obiettivi" data-obiettivi={p.presi.length}>
      <p className="etichetta">{t('obiettivi.titolo')}</p>
      <ul>
        {OBIETTIVI.map((o) => {
          const preso = p.presi.includes(o);
          return <li key={o} className={preso ? 'preso' : undefined} data-obiettivo={o} data-nuovo={p.nuovi?.includes(o) ? 'si' : undefined}>
            <Icona di={preso ? CircleCheckBig : Circle} /><span>{testo(o, p.soglie, p.ondate)}<span className="solo-lettore">{`: ${t(preso ? 'obiettivi.preso' : 'obiettivi.da_prendere')}`}</span></span></li>;
        })}
      </ul>
    </div>
  );
}

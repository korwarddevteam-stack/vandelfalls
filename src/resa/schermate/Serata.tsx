// PO-178 pacchetto C: la serata a sorpresa (src/logica/serata.ts): le tre ondate di oggi prima di giocare, il risultato alla fine.
import { ChevronRight, Map as IconaMappa, Play, RotateCcw } from 'lucide-react';
import { PUNTI_ONDATA, totale, type Serata as Dati, type Serate } from '../../logica/serata.ts';
import { missione, t } from '../dati.ts';
import { Icona } from '../icone.tsx';
import { Stelle } from '../stelle.tsx';
import { due, Testata } from './Fumetto.tsx';

/** Il nome dell'ondata della tappa, col suo titolo dai testi dell'episodio. */
const nomeTappa = (id: string, n: number) => { const m = missione(id); return t(m.ondate[n - 1]?.titolo ?? m.titolo); };

export function Serata(p: { s: Dati; finita: boolean; serate: Serate | null; gioca: () => void; citta: () => void; home: () => void }) {
  const massimo = p.s.tappe.length * PUNTI_ONDATA, oggi = p.serate?.ultimo === p.s.giorno;
  return (
    <>
      <Testata numero="★" etichetta={p.finita ? t('serata.titolo') : t('serata.oggi')} titolo={t(p.finita ? 'serata.finita' : 'serata.titolo')} home={p.home} />
      <div className="vetro" data-finestra />
      <div className="scheda serata" data-serata={p.finita ? 'finita' : 'pronta'} data-punti={p.finita ? totale(p.s) : undefined}>
        {p.finita ? <p className="serata-punti"><strong>{totale(p.s)}</strong> su {massimo}</p> : <p>{t('serata.invito')}</p>}
        <ol className="serata-tappe">
          {p.s.tappe.map((x, i) => (
            <li key={x.missione} className="riga"><span><strong>{nomeTappa(x.missione, x.ondata)}</strong><small className="tenue">Episodio {due(missione(x.missione).episodio)} · {t(missione(x.missione).titolo)}</small></span>
              {p.finita && <Stelle n={p.s.punti[i] ?? 0} piccole />}</li>
          ))}
        </ol>
        {p.serate && <p className="riga tenue" data-serate={p.serate.giocate}>{oggi && !p.finita && <span>{t('serata.oggi')}: {p.serate.punti} su {massimo}</span>}<span>{t('serata.migliore')}: {p.serate.migliore} su {massimo}</span></p>}
      </div>
      <div className="verbale-fine"><div className="verbale-riga">
        <button className="pulsante secondario icona" data-azione="citta" aria-label="Mappa della città" title="Mappa della città" onClick={p.citta}><Icona di={IconaMappa} /></button>
        <button className="pulsante" data-azione="gioca-serata" onClick={p.gioca}><Icona di={oggi ? RotateCcw : Play} />{t(oggi ? 'serata.rigioca' : 'serata.gioca')}<Icona di={ChevronRight} /></button>
      </div></div>
    </>
  );
}

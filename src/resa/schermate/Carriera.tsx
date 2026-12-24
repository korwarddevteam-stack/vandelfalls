// PO-178 pacchetto C: la carriera in una schermata. Una casella per episodio (stelle e obiettivi), i totali, le serate a sorpresa.
import { CircleCheckBig, Map as IconaMappa } from 'lucide-react';
import { OBIETTIVI } from '../../logica/obiettivi.ts';
import { PUNTI_ONDATA, TAPPE } from '../../logica/serata.ts';
import type { Salvataggio } from '../../salvataggi/salvataggio.ts';
import { missioni, t } from '../dati.ts';
import { Icona } from '../icone.tsx';
import { Testata } from './Fumetto.tsx';

export function Carriera(p: { sal: Salvataggio; vai: (id: string) => void; citta: () => void; home: () => void }) {
  const stagioni = [...new Set(missioni.map((m) => m.stagione))].sort((a, b) => a - b);
  const stelle = (id: string) => p.sal.episodi[id]?.migliore?.stelle ?? 0, presi = (id: string) => p.sal.episodi[id]?.obiettivi?.length ?? 0;
  const somma = (f: (id: string) => number, n?: number) => missioni.filter((m) => !n || m.stagione === n).reduce((a, m) => a + f(m.id), 0);
  const superati = missioni.filter((m) => p.sal.episodi[m.id]?.migliore).length, s = p.sal.serate;
  return (
    <>
      <Testata numero="★" etichetta="Vandel Falls" titolo={t('carriera.titolo')} home={p.home} />
      <div className="vetro" data-finestra />
      <div className="scheda carriera" data-carriera-stelle={somma(stelle)} data-carriera-obiettivi={somma(presi)}>
        <p className="riga numeri-carriera"><span className="etichetta">★ {somma(stelle)} su {3 * missioni.length}</span><span className="etichetta">{superati} episodi su {missioni.length}</span>
          <span className="etichetta">{t('obiettivi.titolo')} {somma(presi)} su {OBIETTIVI.length * missioni.length}</span></p>
        {stagioni.map((n) => (
          <div key={n} className="carriera-stagione">
            <p className="riga"><strong>{t('carriera.stagione')} {n}</strong><span>★ {somma(stelle, n)} su {3 * missioni.filter((m) => m.stagione === n).length}</span></p>
            <ol>{missioni.filter((m) => m.stagione === n).map((m) => {
              const fatto = !!p.sal.episodi[m.id]?.migliore;
              return <li key={m.id}><button type="button" disabled={!fatto} data-casella={m.id} data-stelle={fatto ? stelle(m.id) : undefined} onClick={() => p.vai(m.id)}
                aria-label={`Episodio ${m.episodio}: ${t(m.titolo)}${fatto ? `, ${stelle(m.id)} stelle su 3, ${presi(m.id)} obiettivi su ${OBIETTIVI.length}` : ''}`}>
                <span>{m.episodio}</span>{fatto && presi(m.id) === OBIETTIVI.length && <Icona di={CircleCheckBig} />}</button></li>;
            })}</ol>
          </div>
        ))}
        {s && <p className="riga tenue" data-serate={s.giocate}><span>{t('serata.giocate')}: {s.giocate}</span><span>{t('serata.migliore')}: {s.migliore} su {TAPPE * PUNTI_ONDATA}</span></p>}
      </div>
      <button className="pulsante" data-azione="citta" onClick={p.citta}><Icona di={IconaMappa} />{t('regia.citta')}</button>
    </>
  );
}

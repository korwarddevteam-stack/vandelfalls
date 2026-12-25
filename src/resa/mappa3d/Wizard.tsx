// Guida giocabile (PO-173): prima il racconto (tre quadri coi testi già approvati), poi quattro prove dentro la scena: girare la
// città, trovare il settore teso, mandare una squadra, rispondere alla radio; in fondo il verdetto. Ogni passo si può saltare e
// «Avanti» funziona sempre (nessun vicolo cieco): una prova saltata si dà per fatta. Non tocca partita né salvataggio.
import { Check, ChevronLeft, ChevronRight, Radio, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { t } from '../dati.ts';
import { Fiducia } from '../fiducia.tsx';
import { Icona, iconaRisorsa } from '../icone.tsx';
import { Figura } from '../ritratti.tsx';
import { useIndietro } from '../indietro.ts';
import type { MappaProps } from '../mappa/Mappa.tsx';
import type { Vista3D } from './regia.ts';

const PASSI = ['citta', 'tu', 'gestisci', 'gira', 'settore', 'schiera', 'chiamata', 'verdetto'] as const;
type Passo = (typeof PASSI)[number];
const PROVE: readonly Passo[] = ['gira', 'settore', 'schiera', 'chiamata'];
const RACCONTO: Partial<Record<Passo, { testo: string; ripresa: string }>> = { citta: { testo: 'guida.1', ripresa: 'citta' }, tu: { testo: 'guida.2', ripresa: 'sala' }, gestisci: { testo: 'guida.3', ripresa: 'stadio' }, verdetto: { testo: 'guida.6', ripresa: 'sala' } };
const SETTORE = 'piazzale', UNITA = 'squadre', PARTENZA = 5;
export type Risposta3D = 'apri' | 'aspetta';

export interface StatoGuida { passo: number; fatte: Passo[]; inMano: boolean; risposta: Risposta3D | null }
export const GUIDA_INIZIO: StatoGuida = { passo: 0, fatte: [], inMano: false, risposta: null };
export const PASSI_GUIDA = PASSI.length;
/** Quanto è teso il piazzale (scala della partita, 0-10) e quanta fiducia c'è, dallo stato della guida. */
export const contiGuida = (s: StatoGuida) => ({ tensione: s.risposta === 'apri' ? 2 : s.risposta === 'aspetta' ? 8 : 6, fiducia: PARTENZA + (s.risposta === 'apri' ? 1 : s.risposta === 'aspetta' ? -1 : 0) });
/** Si va avanti: la prova del passo, fatta o saltata, vale come fatta (la squadra è al suo posto, la radio ha avuto risposta). */
export function avantiGuida(s: StatoGuida): StatoGuida {
  const p = PASSI[s.passo]!, fatte = PROVE.includes(p) && !s.fatte.includes(p) ? [...s.fatte, p] : s.fatte;
  return { passo: Math.min(PASSI.length - 1, s.passo + 1), fatte, inMano: false, risposta: p === 'chiamata' ? s.risposta ?? 'apri' : s.risposta };
}
export function indietroGuida(s: StatoGuida): StatoGuida {
  const passo = Math.max(0, s.passo - 1), p = PASSI[passo]!; // si torna alla prova da rifare
  return { passo, fatte: s.fatte.filter((x) => PASSI.indexOf(x) < passo), inMano: false, risposta: PASSI.indexOf(p) <= PASSI.indexOf('chiamata') ? null : s.risposta };
}

export function useWizard(attivo: boolean, genere: 'm' | 'f') {
  const [s, setS] = useState(GUIDA_INIZIO), passo = PASSI[s.passo]!, film = !PROVE.includes(passo), conti = contiGuida(s);
  if (!attivo && s !== GUIDA_INIZIO) setS(GUIDA_INIZIO); // ogni volta si ricomincia dal primo passo
  useIndietro(attivo && s.passo > 0 ? () => { setS(indietroGuida); return true; } : null);
  const fatta = (p: Passo) => setS((x) => (PASSI[x.passo] === p && !x.fatte.includes(p) ? { ...x, fatte: [...x.fatte, p], inMano: false } : x));
  const conSquadra = s.fatte.includes('schiera'), r = RACCONTO[passo];
  const vista: Vista3D = {
    ondata: passo === 'tu' || passo === 'verdetto' ? 2 : 1, storia: null, film, chi: genere, umore: passo === 'verdetto' ? 'fiero' : 'calmo', umoreVice: 'calmo', parla: true, taglio: r?.ripresa === 'sala',
    ripresa: r?.ripresa ?? (passo === 'chiamata' ? SETTORE : 'tutto'), scena: film ? {} : { piazzale: s.risposta === 'apri' ? 1 : s.risposta === 'aspetta' ? 3 : 2 },
  };
  const settore = (id: string) => { if (id !== SETTORE) return; if (passo === 'settore') fatta('settore'); if (passo === 'schiera' && s.inMano) fatta('schiera'); };
  const mappa: Omit<MappaProps, 'm'> = film ? {} : {
    tensione: { [SETTORE]: conti.tensione, curva_cinderwick: 2, curva_larkspire: 1, strada_cinderwick: 1, strada_larkspire: 0 }, presenze: conSquadra ? { [UNITA]: { [SETTORE]: 1 } } : null,
    accesi: passo === 'gira' || (passo === 'schiera' && !s.inMano) || s.fatte.includes(passo) ? [] : [SETTORE], ...(passo === 'settore' || passo === 'schiera' ? { onSettore: settore } : {}),
  };
  const corpo = (chiudi: () => void, introduttiva: boolean): ReactNode => <Passi s={s} passo={passo} setS={setS} fiducia={conti.fiducia} chiudi={chiudi} introduttiva={introduttiva} />;
  return { vista, mappa, corpo, film, girata: () => fatta('gira') };
}

function Passi(p: { s: StatoGuida; passo: Passo; setS: (f: (x: StatoGuida) => StatoGuida) => void; fiducia: number; chiudi: () => void; introduttiva: boolean }) {
  const { s, passo } = p, n = s.passo + 1, r = RACCONTO[passo], fatta = s.fatte.includes(passo), ultimo = n === PASSI.length;
  const rispondi = (x: Risposta3D) => p.setS((q) => (q.risposta ? q : { ...q, risposta: x, fatte: [...q.fatte, 'chiamata'] }));
  const comandi = (
    <div className="azioni guida-azioni">
      {n > 1 ? <button type="button" className="pulsante secondario" data-azione="guida-indietro" onClick={() => p.setS(indietroGuida)}><Icona di={ChevronLeft} />Indietro</button>
        : <button type="button" className="pulsante secondario" data-azione={p.introduttiva ? 'guida-salta' : 'guida-chiudi'} onClick={p.chiudi}><Icona di={X} />{p.introduttiva ? 'Salta' : 'Chiudi'}</button>}
      {ultimo ? <button type="button" className="pulsante" data-azione="guida-fine" onClick={p.chiudi}>{t(p.introduttiva ? 'guida3d.gioca' : 'guida3d.chiudi')}<Icona di={ChevronRight} /></button>
        : <button type="button" className={`pulsante${r || fatta ? '' : ' secondario'}`} data-azione="guida-avanti" onClick={() => p.setS(avantiGuida)}>{t(r || fatta ? 'regia.avanti' : 'regia.salta')}<Icona di={ChevronRight} /></button>}
    </div>
  );
  const tacche = <span className="wizard-tacche" role="img" aria-label={`Passo ${n} di ${PASSI.length}`}>{PASSI.map((x, i) => <span key={x} className={i < n ? 'piena' : undefined} />)}</span>;
  if (r) return (
    <div className="film-quadro wizard" data-guida={n} data-passo={passo}>
      {n > 1 && !ultimo && <button type="button" className="palco-tasto film-salta" data-azione="guida-salta" onClick={p.chiudi}><Icona di={X} />{t('guida3d.esci')}</button>}
      <div className="film-didascalia" key={passo} role="status">{tacche}<h2>{t(`${r.testo}.t`)}</h2><p>{t(r.testo)}</p></div>
      {comandi}
    </div>
  );
  const detto = passo === 'chiamata' && s.risposta ? `guida3d.chiamata.${s.risposta}.ok` : fatta ? `guida3d.${passo}.ok` : passo === 'schiera' && s.inMano ? 'guida3d.schiera.ora' : `guida3d.${passo}`;
  return (
    <div className="wizard prova" data-guida={n} data-passo={passo} data-fatta={fatta || undefined}>
      <div className="riga">{tacche}<button type="button" className="palco-tasto" data-azione="guida-salta" onClick={p.chiudi}><Icona di={X} />{t('guida3d.esci')}</button></div>
      {passo === 'chiamata' && <Fiducia valore={p.fiducia} max={10} />}
      <div className="scheda">
        <span className={`etichetta${fatta ? ' fatta' : ''}`}>{fatta ? <><Icona di={Check} />{t('guida3d.fatto')}</> : t('guida3d.prova')}</span>
        <h2>{t(`guida3d.${passo}.t`)}</h2>
        {passo === 'chiamata' && !fatta && <p className="tenue"><Figura nome="radio" di={Radio} /> {t('guida3d.chiamata.chi')}</p>}
        <p role="status">{t(detto)}</p>
      </div>
      {passo === 'schiera' && !fatta && <div className="vassoio" role="group" aria-label="Unità da schierare">
        <button type="button" className={`unita${s.inMano ? ' scelta' : ''}`} data-risorsa={UNITA} aria-pressed={s.inMano} onClick={() => p.setS((x) => ({ ...x, inMano: !x.inMano }))}><Figura nome={UNITA} di={iconaRisorsa(UNITA)} /><span className="unita-nome">{t(`risorsa.${UNITA}`)}</span><strong>1</strong></button></div>}
      {passo === 'chiamata' && !fatta && <div className="opzioni">{(['apri', 'aspetta'] as const).map((x) => (
        <button type="button" key={x} className="opzione" data-opzione={x} onClick={() => rispondi(x)}><span className="tasto" aria-hidden="true">{x === 'apri' ? 'A' : 'B'}</span><span className="opzione-testo">{t(`guida3d.chiamata.${x}`)}</span></button>))}</div>}
      {comandi}
    </div>
  );
}

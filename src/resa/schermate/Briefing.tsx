// Briefing sulla mappa: le fonti arrivano a due per carta (PO-199, carte.ts); si accendono i settori della carta
// aperta (campo «settore» del briefing).
// Vero o falso si scopre solo nel verbale (D-024).
import { ChevronRight, Play } from 'lucide-react';
import { Fragment } from 'react';
import type { Missione } from '../../logica/tipi.ts';
import { t } from '../dati.ts';
import { Icona, iconaFonte } from '../icone.tsx';
import { cartaDi, carteFonti, regolaAParte, sentiteAlla } from './carte.ts';
import { Mittente } from './Fumetto.tsx';
import { aCascata, Passi } from './Passi.tsx';
import { RegolaIntera } from './Regola.tsx';
import { Messaggio } from './Scena.tsx';
import { spento } from '../../interruttori.ts';
import { chiDi, VignettaChiamata } from '../vignette-chiamata.tsx';
import { figuraFonte } from '../ritratti.tsx';

export function Briefing(p: { m: Missione; visti: number; vai: (visti: number) => void; inizia: () => void }) {
  const fonte = (b: Missione['briefing'][number], i: number, ultimo: boolean) => (
    <Messaggio key={i} classe={`radio${ultimo ? ' ultimo' : ''}`} dati={`fonte-${i + 1}`}>
      {/* D-126 b (C24-01): torna l'avatar; la vignetta a 42×42 non si leggeva. Rosso C63A01: la vignetta di D-118. */}
      <Mittente chi={figuraFonte(b.fonte, chiDi(b.fonte))} icona={iconaFonte(b.fonte)} nome={t(`fonte.${b.fonte}`)} etichetta={t(`affidabilita.${b.affidabilita}`)}
        figura={!spento('C63A01') ? undefined : <VignettaChiamata m={p.m} c={{ id: `briefing-${i + 1}`, fonte: b.fonte, settore: b.settore, testo: b.testo, opzioni: [] }} ritaglio="xMaxYMid slice" />} />
      <p className="testo-radio">{t(b.testo)}</p>
      {b.settore && <p className="tenue">Settore: {t(`settore.${b.settore}`)}</p>}
    </Messaggio>
  );
  const inizia = <button className="pulsante" data-azione="inizia" onClick={p.inizia}><Icona di={Play} />Alla prima ondata</button>;
  // Rosso C12P01: le fonti si accumulano in colonna, come prima di S-10.
  if (aCascata()) {
    const fonti = p.m.briefing.slice(0, p.visti);
    return (
      <>
        {fonti.map((b, i) => fonte(b, i, i === fonti.length - 1))}
        {p.visti >= p.m.briefing.length ? inizia : <button className="pulsante" data-azione="prossimo" onClick={() => p.vai(p.visti + 1)}>Prossimo messaggio<Icona di={ChevronRight} /></button>}
      </>
    );
  }
  const tutte = p.m.briefing, carte = carteFonti(tutte), aParte = regolaAParte(p.m);
  const passi = carte.map((carta, i) => (
    <Fragment key={i}>
      {carta.map((b) => fonte(b, tutte.indexOf(b), true))}
      {!aParte && i === carte.length - 1 && <RegolaIntera m={p.m} />}
    </Fragment>
  ));
  if (aParte) passi.push(<RegolaIntera key="regola" m={p.m} />);
  return <Passi nome="Briefing" passo={cartaDi(p.visti)} vai={(i) => p.vai(sentiteAlla(i, tutte.length + (aParte ? 1 : 0)))} passi={passi} fine={inizia} />;
}

// D-241 idea B, «una mossa per chiamata»: nella risposta (dopo «Conferma», prima della chiamata dopo) la mappa si tocca per
// spostare UNA unità: tocco sull'unità, poi sul settore dove portarla (anche da tastiera: Invio sui due pulsanti; Esc lascia
// l'unità). Facoltativa: «Avanti» senza mossa resta il default. Rosso C241M02: la mappa non si tocca fra le chiamate.
import { useEffect, useState, type ReactNode } from 'react';
import { spento } from '../interruttori.ts';
import type { InCorso } from '../logica/missione.ts';
import { arrivi, mossaPossibile, sposta, spostabili, turnoMossa } from '../logica/mossa.ts';
import { effettoMossa, type EffettoMossa } from '../logica/previsione.ts';
import type { Missione } from '../logica/tipi.ts';
import { dichiarate, t } from './dati.ts';
import { useIndietroChiudi } from './indietro.ts';
import type { Segno } from './segni.ts';
import type { MappaProps } from './mappa3d/props.ts';

/** Quello che serve alla schermata; PO-194: alla chiusura dell'ondata lo usa scenaOndata (app-ondata.tsx). */
export type MossaApp = NonNullable<ReturnType<typeof useMossa>>;
type PropsMossa = Pick<MappaProps, 'onTogli' | 'onSettore' | 'mossa'>;

export function useMossa(p: { m: Missione | null; ic: InCorso | null; attiva: boolean; icOra: () => InCorso | null; conIc: (ic: InCorso) => unknown }) {
  const [inMano, setInMano] = useState<{ risorsa: string; settore: string } | null>(null);
  // D-262: l'effetto previsto della mossa fatta (settore lasciato e coperto), finché resta questa pausa
  const [effetto, setEffetto] = useState<EffettoMossa[] | null>(null);
  const pausa = p.ic ? `${p.ic.ondata}:${p.ic.scelte.length}` : '';
  useEffect(() => { setInMano(null); setEffetto(null); }, [pausa, p.attiva]);
  useIndietroChiudi(!!inMano, () => setInMano(null));
  useEffect(() => {
    if (!inMano) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setInMano(null); };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [inMano]);
  if (!p.attiva || !p.m || !p.ic || spento('C241M02')) return null;
  const m = p.m, ic = p.ic, turno = turnoMossa(m, ic);
  if (turno === null) return null;
  const possibile = mossaPossibile(m, ic), fatta = (ic.mosse ?? []).includes(turno);
  const muovi = (a: string) => {
    const ora = p.icOra();
    if (!inMano || !ora || !mossaPossibile(m, ora)) return;
    const mossa = { risorsa: inMano.risorsa, da: inMano.settore, a }, dopo = sposta(m, ora, mossa);
    p.conIc(dopo);
    setEffetto(effettoMossa(m, ora, dopo, mossa, dichiarate));
    setInMano(null);
    // C56-05 (D-268): dopo la mossa il fuoco va su «Avanti» (prima finiva su «i» in cima: da tastiera si ripassava tutta
    // l'intestazione). Rosso C268F01: il fuoco resta dove lo mette il browser.
    if (!spento('C268F01')) requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-azione="continua"], [data-azione="rapporto"]')?.focus({ preventScroll: true }));
  };
  const mappa: PropsMossa = possibile ? {
    onTogli: (r, s) => setInMano((x) => (x && x.risorsa === r && x.settore === s ? null : { risorsa: r, settore: s })),
    onSettore: muovi,
    mossa: { spostabili: spostabili(m, ic).map((x) => `${x.risorsa}@${x.settore}`), inMano: inMano && `${inMano.risorsa}@${inMano.settore}`,
      ammessi: inMano ? arrivi(m, ic, inMano) : [] },
  } : {};
  const stato = fatta && !possibile ? 'fatta' : inMano ? 'dove' : 'puoi';
  // D-272 (passo 3): una riga sola anche a 360. Rosso C272F01: il testo di prima, su due righe.
  const nonCambia = spento('C272F01') ? 'mossa.non_cambia' : 'mossa.non_cambia_breve';
  // D-262: dopo la mossa, la riga della previsione e i segni ▲/▼ sui due settori (niente segno dove non cambia)
  const cambi = stato === 'fatta' ? (effetto ?? []).filter((e) => e.verso !== 'pari') : [];
  const riga = stato !== 'fatta' || !effetto?.length ? null : cambi.length
    ? `${t('mossa.previsione')} ${cambi.map((e) => `${t(`settore.${e.settore}`)} ${t(e.verso === 'su' ? 'mossa.si_scalda' : 'mossa.si_calma')}`).join(', ')}.`
    : t(nonCambia);
  const testo = t(stato === 'puoi' && spento('C268M01') ? 'mossa.puoi_c56' : `mossa.${stato}`); // C56-04: «un'unità», non «una squadra»; rosso C268M01: come prima
  const indicazione = <p className="mossa-indicazione" data-mossa={stato}>{testo}{riga && <> <span data-previsione={cambi.map((e) => `${e.settore}:${e.verso}`).join(' ')}>{riga}</span></>}</p>;
  const segni: Segno[] = cambi.map((e) => ({ settore: e.settore, tipo: 'tensione', verso: e.verso as 'su' | 'giu' }));
  // C57-02, D-269: istruzione e previsione si leggono sopra la risposta («indicazione» è per il lettore di schermo); a 360×640 la
  // versione breve, di una riga. Rossi: C269P01 niente previsione; C269I01 niente istruzione; C269B01 il testo intero.
  const istruzione = spento('C269I01') ? '' : stato === 'puoi' && !spento('C269B01') && !spento('C268M01') ? t('mossa.puoi_breve') : testo;
  const previsione = spento('C269P01') ? null : riga;
  const sotto: ReactNode = (istruzione || previsione) && (possibile || riga) ? (
    <p className="istruzione-sotto" data-istruzione-sotto="vera" data-mossa-sotto={stato} aria-hidden="true">
      {istruzione}{istruzione && previsione ? ' ' : ''}{previsione && <span data-previsione-sotto>{previsione}</span>}
    </p>
  ) : null;
  return { mappa, indicazione, segni, sotto, fatta: stato === 'fatta', inMano };
}

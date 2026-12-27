// Fasi dell'ondata in corso (schieramento → chiamate → chiusura): cosa mostrano la testata, la mappa e la scena.
// Staccato da App.tsx (D-241, debito) a codice invariato: lo stato resta in App, qui arriva come contesto.
import type { ReactNode } from 'react';
import { spento } from '../interruttori.ts';
import { apriPausa, arrivi, senzaUnita, spostabili } from '../logica/mossa.ts';
import { comePrima } from '../logica/ripeti.ts';
import { chiamateAperte, chiudiOndata, disponibili, rispondi, schiera, settoriConPosto, type InCorso } from '../logica/missione.ts';
import { bisogni, cheCedono, perUrgenza } from '../logica/urgenze.ts';
import type { MossaApp } from './mossa-ui.tsx';
import type { Disposizione, Missione, Opzione } from '../logica/tipi.ts';
import { sospendi, valida, type InSospeso } from '../logica/sospesa.ts';
import type { Salvataggio } from '../salvataggi/salvataggio.ts';
import { dichiarate, t, testoSe } from './dati.ts';
import type { MappaProps } from './mappa3d/props.ts';
import { segniDi, type Segno } from './segni.ts';
import { faseDi, infoOndata } from './partita.ts';
import { Chiamata, Chiusura, type UltimaMossa } from './schermate/Ondata.tsx';
import { MandaQui } from './schermate/MandaQui.tsx';
import { Schieramento, usate } from './schermate/Schieramento.tsx';

export type TestataApp = { etichetta: string; titolo: string; info?: string | null };
export type ScenaApp = { nome: string; testata: TestataApp | null; mappa: Omit<MappaProps, 'm'> | null; corpo: ReactNode };
export type ContestoOndata = {
  m: Missione; ic: InCorso; titolo: ReactNode; /** PO-194: l'ultima mossa, a chiamate finite */ mossa: MossaApp | null;
  bozza: Disposizione; /** PO-187: il posto della mappa dove vanno le unità */ scelta: string | null; riepilogoAperto: boolean; annulla: (() => void) | null;
  setScelta: (r: string | null) => void; setRiepilogoAperto: (aperto: boolean) => void;
  cambiaBozza: (d: Disposizione) => void; vola: (risorsa: string, settore: string) => void; mostraSegni: (xs: Segno[]) => void;
  setEco: (o: Opzione) => void; sospesa: { current: InSospeso | null }; icOra: () => InCorso | null;
  conIc: (ic: InCorso | null, extra?: Partial<Salvataggio>) => unknown; alRapporto: () => void;
};

export function scenaOndata(cx: ContestoOndata): ScenaApp {
  const { m, ic, bozza, scelta, icOra, conIc, vola } = cx;
  let mappa: Omit<MappaProps, 'm'> | null = null;
  let corpo: ReactNode;
  const f = faseDi(m, ic);
  let nome: string = f.tipo;
  const ondata = m.ondate[ic.ondata - 1];
  const cosa = f.tipo === 'chiamata' ? f.imprevisto ? 'imprevisto' : `chiamata ${f.numero}/${f.totale}` : f.tipo === 'chiusura' ? 'in corso' : 'schieramento';
  const testata = { etichetta: `Ondata ${ic.ondata}/${m.ondate.length} · ${cosa}`, titolo: f.tipo === 'schieramento' && ondata?.titolo ? t(ondata.titolo) : t(m.titolo), info: infoOndata(m, ic.ondata, testoSe) };
  if (f.tipo === 'schieramento') {
    // PO-193: dove arriva il pericolo si vede prima di schierare, e si parte dal posto più urgente. Rosso C193U01: niente, come prima.
    const pericoli = spento('C193U01') ? null : bisogni(m, ic, bozza, dichiarate);
    // PO-187: si sceglie prima il posto, poi quante unità mandarci (MandaQui.tsx)
    const posto = m.mappa.settori.find((s) => s.id === scelta)?.id ?? (pericoli ? perUrgenza(pericoli)[0]! : m.mappa.settori[0]!.id);
    const metti = (r: string) => { // «+» si tocca solo dove l'unità serve e ce n'è ancora; qui si ricontrolla (doppio tocco)
      if ((disponibili(m, ic)[r] ?? 0) - usate(bozza, r) <= 0 || !settoriConPosto(m, ic, bozza, r).includes(posto)) return;
      cx.cambiaBozza({ ...bozza, [r]: { ...bozza[r], [posto]: (bozza[r]?.[posto] ?? 0) + 1 } }); vola(r, posto);
    };
    const togli = (r: string) => cx.cambiaBozza({ ...bozza, [r]: { ...bozza[r], [posto]: Math.max(0, (bozza[r]?.[posto] ?? 0) - 1) } });
    const chiusa = cx.riepilogoAperto;
    mappa = {
      tensione: ic.tensione, presenze: bozza, fisse: spento('C09S02') ? null : ic.fisse, bisogni: pericoli, accesi: chiusa ? [] : [posto], scelto: chiusa ? null : posto,
      // Sulla mappa si tocca un posto (o le unità che ci sono) per aprirlo: niente si toglie per sbaglio.
      // C15-06: col riepilogo aperto la mappa è solo da guardare. Rosso C34R01: resta toccabile, come prima.
      ...(chiusa && !spento('C34R01') ? {} : { onSettore: cx.setScelta, onTogli: (_r: string, s: string) => cx.setScelta(s) }),
    };
    // PO-181: solo a schieramento vuoto e senza mosse da annullare. Rosso C180R01: niente.
    const prima = spento('C180R01') || cx.annulla || Object.keys(bozza).some((r) => usate(bozza, r) > 0) ? null : comePrima(m, ic);
    corpo = <Schieramento pericoli={pericoli ? perUrgenza(pericoli).filter((k) => !pericoli[k]!.regge && pericoli[k]!.pericolo !== 'calmo') : []} posto={<MandaQui bisogno={pericoli?.[posto] ?? null} m={m} ic={ic} d={bozza} posto={posto} vai={cx.setScelta} metti={metti} togli={togli} />} ripeti={prima ? () => cx.cambiaBozza(prima) : null} riepilogoAperto={cx.setRiepilogoAperto} m={m} ic={ic} d={bozza} azzera={() => cx.cambiaBozza({})} annulla={cx.annulla}
      conferma={() => { const ora = icOra(); if (ora && !ora.disposizione && ora.ondata === ic.ondata) conIc(schiera(m, ora, bozza)); }} />;
  } else if (f.tipo === 'chiamata') {
    mappa = { tensione: ic.tensione, presenze: ic.disposizione, fisse: spento('C09S02') ? null : ic.fisse, accesi: f.chiamata.settore ? [f.chiamata.settore] : [], citato: f.chiamata.settore };
    const conferma = (o: string) => {
        const ora = icOra();
        if (!spento('C05R01') && (!ora || !chiamateAperte(m, ora).some((c) => c.id === f.chiamata.id))) return; // già risposta
        if (!ora) return;
        const risposta = rispondi(m, ora, f.chiamata.id, o, dichiarate), scelta0 = f.chiamata.opzioni.find((x) => x.id === o);
        // C56-02 (D-262): la pausa con la mossa che si apre a schermo si segna nel salvataggio (torna dopo una ricarica). Rosso C262R01: no
        const dopo = scelta0?.risposta && !spento('C262R01') ? apriPausa(m, risposta) : risposta;
        conIc(dopo);
        const scelta = f.chiamata.opzioni.find((x) => x.id === o)!;
        // PO-089: le squadre che la risposta impegna raggiungono il punto della chiamata. Rosso C32D01: no.
        if (f.chiamata.settore && !spento('C32D01')) for (const e of scelta.effetti) if ('riserva' in e && e.valore < 0) vola(e.riserva, f.chiamata.settore);
        cx.mostraSegni(segniDi(f.chiamata, scelta, ora, dopo)); // PO-085: la conseguenza sulla mappa, subito (C20-07: solo se cambia)
        if (scelta.risposta) cx.setEco(scelta);
    };
    // PO-148 (D-236): la risposta resta in sospeso (sospesa.ts) finché il giocatore non tocca «Conferma»; annullata non
    // lascia traccia. Rosso C107A01: vale subito, come prima.
    const chiamata = f.chiamata;
    corpo = <Chiamata key={chiamata.id} m={m} ic={ic} c={chiamata} numero={f.numero} totale={f.totale} rispondi={conferma}
      sospendi={spento('C107A01') ? undefined : (o) => { const ora = icOra(); if (!ora || !chiamateAperte(m, ora).some((c) => c.id === chiamata.id)) return false; cx.sospesa.current = sospendi(m, ora, chiamata.id, o); return true; }}
      decidi={(esito) => { const q = cx.sospesa.current, ora = icOra(); cx.sospesa.current = null; if (esito === 'confermata' && q && ora && valida(ora, q)) conferma(q.opzione); }} />;
  } else if (f.tipo === 'chiusura') {
    mappa = { tensione: ic.tensione, presenze: ic.disposizione, fisse: spento('C09S02') ? null : ic.fisse };
    // PO-194: se un posto sta per cedere si può spostare ancora un'unità. A chiamate finite i segni sono la chiusura vera; con un'unità
    // in mano mostrano la mappa senza di lei: si vede prima se il posto che lascia cede.
    const u = cx.mossa, ora0 = u && bisogni(m, ic, ic.disposizione!, dichiarate), cedono = ora0 ? cheCedono(ora0) : [];
    let ultima: UltimaMossa | null = null;
    if (u && ora0 && (cedono.length || u.fatta)) {
      const senza = u.inMano ? bisogni(m, ic, senzaUnita(ic.disposizione!, u.inMano), dichiarate) : null;
      mappa = { ...mappa, ...u.mappa, bisogni: senza ?? ora0 };
      ultima = { cedono, fatta: u.fatta, puo: spostabili(m, ic).some((x) => arrivi(m, ic, x).length > 0), inMano: !!u.inMano, scopre: senza ? cheCedono(senza).filter((k) => !cedono.includes(k)) : [] };
    }
    corpo = <Chiusura m={m} ic={ic} ultima={ultima} chiudi={() => {
      const ora = icOra();
      if (!ora || faseDi(m, ora).tipo !== 'chiusura') return; // già chiusa (doppio tocco)
      const dopo = chiudiOndata(m, ora, dichiarate);
      conIc(dopo, { rapporto_aperto: dopo.rapporti.at(-1)!.n }); cx.alRapporto();
    }} />;
  } else { nome = 'titolo'; corpo = cx.titolo; }
  return { nome, testata, mappa, corpo };
}

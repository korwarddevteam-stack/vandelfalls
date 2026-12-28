// Durante l'ondata: le chiamate una alla volta (fonte, testo, commento del vice, opzioni), la risposta
// alla scelta, poi la chiusura col rapporto. Ogni scelta si salva subito: una ricarica riporta alla
// chiamata successiva (la risposta già letta non torna).
import { Check, ChevronRight, Coffee, FileText, Radio, Undo2 } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { spento } from '../../interruttori.ts';
import { opzioniEsaurite, opzioniValide, unitaFinita, type InCorso } from '../../logica/missione.ts';
import { morsiDellOndata } from '../../logica/dopo.ts';
import type { Chiamata as TChiamata, EffettoMissione, Missione, Opzione } from '../../logica/tipi.ts';
import type { Decisione } from '../../logica/sospesa.ts';
import { dichiarate, t } from '../dati.ts';
import { useIndietroChiudi } from '../indietro.ts';
import { Icona, iconaFonte } from '../icone.tsx';
import { LETTERE, Mittente } from './Fumetto.tsx';
import { facciaVice, Figura, figuraFonte } from '../ritratti.tsx';
import { Messaggio } from './Scena.tsx';
import { chiDi, iconaChi } from '../chi-chiama.ts';
import { urgente } from '../urgente.ts';
import { statoChiamata } from '../../logica/urgenze.ts';
import { EffettiOpzione, quandoCosta } from '../effetti-opzione.tsx';


/** Durata di un «secondo» delle attese della scena (Scena.tsx, Tono.tsx). Solo per gli strumenti: il giro foto mette
 *  globalThis.__VALMORA_SECONDO_MS = 1 per non aspettare il tempo reale. */
export const secondoMs = () => (globalThis as { __VALMORA_SECONDO_MS?: number }).__VALMORA_SECONDO_MS ?? 1000;

export function Chiamata(p: { m: Missione; ic: InCorso; c: TChiamata; numero: number; totale: number; rispondi: (opzione: string) => void;
  sospendi?: (opzione: string) => boolean; decidi?: (esito: Decisione) => void }) {
  // Al primo tocco le opzioni si bloccano: un secondo tocco non cambia la scelta (C-005 R01).
  const [scelta, setScelta] = useState<string | null>(null);
  // PO-148 (D-236, al posto del conto alla rovescia di PO-121/D-148): la scelta resta evidenziata e sotto le opzioni
  // compaiono «Annulla» (toglie la scelta) e «Conferma» (applica la risposta); niente vale prima di «Conferma». Il fuoco non
  // va da solo sui due pulsanti (un Invio involontario non decide): resta sull'opzione scelta, che non si può ripremere.
  // Senza sospendi (rosso C107A01) la risposta vale subito, come prima. Rosso C236C01: la risposta vale già al tocco,
  // anche se i pulsanti compaiono; C236A01: «Annulla» conferma; C236T01 (CSS): pulsanti più bassi di 44 px. Guardiani:
  // tools/partita-3d.mjs e tools/misura-3d.mjs.
  const [inAttesa, setInAttesa] = useState(false);
  const { decidi } = p;
  const annulla = () => { setInAttesa(false); setScelta(null); decidi?.(spento('C236A01') ? 'confermata' : 'annullata'); }; // rosso C236A01: «Annulla» conferma
  const conferma = () => { setInAttesa(false); decidi?.('confermata'); };
  useIndietroChiudi(inAttesa, annulla); // PO-207: il tasto indietro del telefono è «Annulla»
  // i due pulsanti compaiono sotto le opzioni: la pagina scorre fin lì (senza dar loro il fuoco), così si vedono subito
  const barraDecidi = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (inAttesa) barraDecidi.current?.scrollIntoView({ block: 'nearest' }); }, [inAttesa]);
  // PO-193 (sostituisce D-129): «Urgente!» solo se le unità che ci sono non tengono; altrimenti accanto al posto si legge se regge.
  // Rosso C193C01: urgente con un evento grave sul settore, anche se è già coperto.
  const stato = useMemo(() => (spento('C193C01') ? null : statoChiamata(p.m, p.ic, p.c, dichiarate)), [p.m, p.ic, p.c]);
  const urgenteQui = spento('C193C01') ? urgente(p.m, p.c, p.ic.variabili) : stato === 'urgente';
  const imprevistoQui = !!p.c.imprevisto && !spento('C190I01'); // PO-022 (D-190)
  // C28-02: col mouse, alla nuova chiamata l'opzione sotto il puntatore fermo appariva già accesa (106/156): l'evidenza
  // al passaggio vale solo dopo che il puntatore si è mosso. Rosso C87H01: subito, come prima.
  const [fermo, setFermo] = useState(true);
  useEffect(() => {
    if (spento('C87H01')) { setFermo(false); return; }
    setFermo(true);
    const via = () => setFermo(false);
    addEventListener('pointermove', via, { once: true });
    return () => removeEventListener('pointermove', via);
  }, [p.c.id]);
  return (
    <>
      {/* PO-022 (D-190): l'imprevisto interrompe la sequenza; nessun conto alla rovescia. Rosso C190I01: chiamata come le altre */}
      
      <Messaggio key={p.c.id} classe={`radio ultimo${imprevistoQui ? ' imprevisto' : ''}`} dati={`chiamata-${p.c.id}`}>
        {/* C22-09: l'avatar segue la fonte (prima: 222/498 chiamate con l'icona generica). Rosso C59A01 */}
        <Mittente chi={figuraFonte(p.c.fonte, chiDi(p.c.fonte))} icona={(!spento('C59A01') && iconaChi(p.c.fonte)) || iconaFonte(p.c.fonte)} nome={t(`fonte.${p.c.fonte}`)} etichetta={p.c.settore ? t(`settore.${p.c.settore}`) : undefined} stato={stato === 'regge' || stato === 'attento' ? stato : undefined} timbro={urgenteQui ? 'Urgente!' : undefined} urgenza={urgenteQui && !spento('C51O01')} />
        <div className="chiamata-corpo">
          <div>
            <p className="testo-radio">{t(p.c.testo)}</p>
            {p.c.commento && <p className="vice-a-margine">{/* PO-181: se alla radio c'è già il vice, non si presenta due volte. Rosso C181V01: sempre «Il vice —» */}{(p.c.fonte !== 'vice' || spento('C181V01')) && <span className="chi-vice">Il vice — </span>}{t(p.c.commento)}</p>}
          </div>
        </div>
      </Messaggio>
      <div className="opzioni" role="group" aria-label="Che cosa rispondi?" data-fermo={fermo ? '' : undefined}>
        {opzioniValide(p.c, p.ic, p.m).map((o, i) => (
          <button key={o.id} className={`opzione${scelta === o.id ? ' scelta' : ''}`} data-opzione={o.id} disabled={scelta !== null && !spento('C05R01') && !(inAttesa && scelta === o.id)}
            aria-disabled={inAttesa && scelta === o.id ? true : undefined}
            onClick={() => { if (scelta !== null && !spento('C05R01')) return; setScelta(o.id); if (p.sospendi?.(o.id)) { setInAttesa(true); if (spento('C236C01')) decidi?.('confermata'); } else p.rispondi(o.id); }}>
            <span className="tasto" aria-hidden="true">{LETTERE[i]}</span>
            <span className="opzione-testo">
              {t(o.testo)}
              {/* PO-152 (D-241, idea A): prima della scelta solo il testo dell'opzione; il costo arriva dopo «Conferma», come
                  rapporto radio (RapportoCosto). Rosso C241A01: accenno di costo (D-078), «Ti costa…» e icone, come prima. */}
              {spento('C241A01') && <>
                {/* Accenno di costo in parole (D-078); interruttore rosso C05S05 lo nasconde */}
                {o.costo && !spento('C05S05') && <small className="costo" data-costo={o.id}>{t(o.costo)}</small>}
                {quandoCosta(o, p.ic.ondata >= p.m.ondate.length) && <small className="costo costo-quando" data-quando={o.id}>{quandoCosta(o, p.ic.ondata >= p.m.ondate.length)}</small>}
                <EffettiOpzione c={p.c} o={o} />
              </>}
            </span>
          </button>
        ))}
        {/* D-153 (C35-02): la risposta che impegna un'unità finita resta in vista, disattivata, col motivo che nomina l'unità
            (testi «esaurita.<risorsa>»; data-costo per il controllo D-078). Rosso C153A01: sparisce */}
        {opzioniEsaurite(p.c, p.ic, p.m).map((o, i) => (
          <button key={o.id} className="opzione esaurita" data-opzione={o.id} data-esaurita="" disabled aria-disabled="true">
            <span className="tasto" aria-hidden="true">{LETTERE[opzioniValide(p.c, p.ic, p.m).length + i]}</span>
            <span className="opzione-testo">
              {t(o.testo)}
              <small className="costo motivo-esaurita" data-costo={o.id}>{t(`esaurita.${unitaFinita(p.m, p.ic, o) ?? 'squadre'}`)}</small>
            </span>
          </button>
        ))}
      </div>
      {inAttesa && (
        <div className="riga azioni decidi-risposta" role="group" aria-label={t('risposta.decidi')} ref={barraDecidi}>
          <button type="button" className="pulsante secondario" data-annulla data-azione="annulla-risposta" onClick={annulla}><Icona di={Undo2} />{t('risposta.annulla')}</button>
          <button type="button" className="pulsante" data-conferma data-azione="conferma-risposta" onClick={conferma}><Icona di={Check} />{t('risposta.conferma')}</button>
        </div>
      )}
    </>
  );
}

export function Risposta(p: { m: Missione; ic: InCorso; o: Opzione; avanti: () => void; istruzione?: ReactNode }) {
  // D-269 punto b: istruzione e previsione della mossa (mossa-ui.tsx) subito sotto la mappa, prima della risposta: in fondo
  // finivano sotto «Avanti» a pagina ferma (e16 imp_nebbia a 360×640). Rosso C269A01: in fondo alla risposta, come prima.
  const inFondo = spento('C269A01');
  // D-193 (PO-052): esito e conseguenza in un solo blocco, così a 360×640 e 375×667 la pagina non scorre. Rosso C193R01: due
  // messaggi, come prima.
  if (!spento('C193R01')) return (
    <>
      {!inFondo && p.istruzione}
      <Messaggio classe="vice risposta-unica" dati="risposta">
        <p className="testo-radio scelta-riga" data-scelta>{t(p.o.testo)}</p>
        {p.o.risposta && <p className="intanto"><strong><Figura nome={facciaVice(p.o.effetti)} di={Coffee} />Intanto…</strong> {t(p.o.risposta)}</p>}
        <RapportoCosto m={p.m} ic={p.ic} o={p.o} sotto />
        {inFondo && p.istruzione}
      </Messaggio>
      <button className="pulsante" data-azione="continua" onClick={p.avanti}>Avanti<Icona di={ChevronRight} /></button>
    </>
  );
  return (
    <>
      <Messaggio classe="scelta" dati="scelta"><p className="testo-radio">{t(p.o.testo)}</p></Messaggio>
      {p.o.risposta && <Messaggio ritardo={0.15} classe="vice" dati="risposta"><Mittente chi="vice" icona={Coffee} nome="Intanto…" vice /><p>{t(p.o.risposta)}</p></Messaggio>}
      <button className="pulsante" data-azione="continua" onClick={p.avanti}>Avanti<Icona di={ChevronRight} /></button>
    </>
  );
}

/** C54-04 (D-253): il costo di un morso in parole: tipo di effetto, segno e, per tensione e pressione, il settore. */
const conSegno = (n: number) => (n > 0 ? `+${n}` : `−${-n}`);
export const costoMorso = (e: EffettoMissione): string => ('tensione' in e ? `Tensione ${conSegno(e.valore)}, ${t(`settore.${e.tensione}`)}`
  : 'pressione' in e ? `Pressione ${conSegno(e.valore)}, ${t(`settore.${e.pressione}`)}`
  : 'riserva' in e ? `${t(`risorsa.${e.riserva}`)} ${conSegno(e.valore)}`
  : 'aggiungi' in e && e.aggiungi === 'credito' ? `Fiducia ${conSegno(e.valore)}` : '');

/** PO-152 (D-241): dopo «Conferma» il costo della risposta arriva per radio (D-078 rivisto: sempre nei dati, mostrato dopo),
 *  sulla mappa insieme ai segni ▲/▼ (Mappa, prop radio: sopra la mappa, così la risposta non si allunga). Rosso C241A01: niente, il costo era già sotto l'opzione. */
// D-258 (opzione B del PO): «sotto» è la copia nella risposta, sotto la mappa; si vede solo quando il riquadro della mossa
// non ha posto per il rapporto (stretto, compatto, muto: radio-mappa.tsx), così il costo si vede sempre. Rosso C258S01: niente copia.
export function RapportoCosto(p: { m: Missione; ic: InCorso; o: Opzione; sotto?: boolean }) {
  if (spento('C241A01') || !p.o.costo || (p.sotto && spento('C258S01'))) return null;
  const quando = quandoCosta(p.o, p.ic.ondata >= p.m.ondate.length);
  return (
    <p className={`rapporto-costo${p.sotto ? ' rapporto-sotto' : ''}`} data-rapporto-costo={p.o.id} data-sotto={p.sotto ? '' : undefined}>
      <strong><Icona di={Radio} />{t('radio.costo')}</strong> <span data-costo={p.o.id}>{t(p.o.costo)}</span>
      {quando && <> <span data-quando={p.o.id}>{quando}</span></>}
    </p>
  );
}

/** PO-194: l'ultima mossa dell'ondata: chi sta per cedere e, con un'unità in mano, chi cederebbe se parte. */
export interface UltimaMossa { cedono: string[]; fatta: boolean; /** c'è almeno un'unità da spostare */ puo: boolean; inMano: boolean; scopre: string[] }

function RigaUltima({ u }: { u: UltimaMossa }) {
  const posti = (xs: string[]) => xs.map((k) => t(`settore.${k}`)).join(', '), chi = u.cedono.length > 1 ? 'mossa.cedono' : 'mossa.cede';
  return <p className="testo-radio" role="status" data-ultima-mossa={u.fatta ? 'fatta' : u.inMano ? 'dove' : u.puo ? 'puoi' : 'niente'} data-cedono={u.cedono.join(' ')} data-tanti={u.cedono.length > 2 || undefined}>
    <strong className={`ultima-chi${u.cedono.length ? '' : ' regge'}`}>{u.cedono.length ? `${t(u.fatta ? `${chi}_dopo` : chi)} ${posti(u.cedono)}` : t('mossa.reggono')}</strong>
    {u.scopre.length ? `${t('mossa.scopre')} ${posti(u.scopre)}.` : u.fatta ? t('mossa.fatta') : u.puo && t(u.inMano ? 'mossa.ultima_dove' : 'mossa.ultima_puoi')}
  </p>;
}

export function Chiusura(p: { m: Missione; ic: InCorso; chiudi: () => void; /** PO-194; null: nessuno cede, si legge il rapporto come prima */ ultima?: UltimaMossa | null }) {
  // D-241 idea C: le scelte «comode» che mordono alla chiusura di quest'ondata parlano qui, al posto di «La radio tace»
  // (src/logica/dopo.ts; rosso __NO_C241C01: nessun morso, la radio tace)
  const morsi = morsiDellOndata(p.m, p.ic.scelte, p.ic.ondata);
  return (
    <>
      {morsi.length ? <Messaggio classe="radio ultimo" dati="radio-dopo">
        {/* C54-01 (D-253): con due morsi il fumetto faceva scorrere la chiusura (54 px a 360×640, 27 a 375×667): senza la riga
            del mittente, che il costo in testa a ogni messaggio sostituisce. Rosso C253C01: la riga resta. */}
        {spento('C253C01') && <Mittente chi="radio" icona={Radio} nome="Centrale" timbro="In corso" />}
        {/* più morsi nello stesso fumetto: due fumetti a 360×760 facevano scorrere la pagina di 22 px (e02 ondata 4) */}
        {morsi.map((x) => <p key={`${x.chiamata}/${x.opzione}`} className={spento('C253C01') ? 'testo-radio' : 'costo'} data-radio-dopo>
          {/* C54-04 (D-253): il morso dice cosa è costato, una parola sul tipo di effetto. Rosso C253C02: solo il racconto. */}
          {!spento('C253C02') && <strong data-costo-morso>{x.dopo.effetti.map(costoMorso).join(' · ')}. </strong>}{t(x.dopo.rapporto)}</p>)}
        {p.ultima && <RigaUltima u={p.ultima} />}
      </Messaggio> : <Messaggio classe="radio ultimo">
        <Mittente chi="radio" icona={Radio} nome="Centrale" timbro="In corso" />
        {p.ultima ? <RigaUltima u={p.ultima} /> : <p className="testo-radio">La radio tace. Le unità sono ai loro posti: l'ondata fa il suo corso.</p>}
      </Messaggio>}
      <button className="pulsante" data-azione="rapporto" onClick={p.chiudi}><Icona di={FileText} />{p.ultima ? t('mossa.chiudi') : 'Leggi il rapporto'}</button>
    </>
  );
}

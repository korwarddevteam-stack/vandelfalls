// Rapporto dell'ondata: la mappa sopra mostra la tensione per settore a colori (D-055), qui si dice
// solo se il settore è rimasto coperto, quante unità vanno a riposo (D-056) e quante ce ne sono
// nella prossima ondata (rinforzi e perdite contano da lì, C01-A04). Nessun numero di tensione.
// Se durante l'ondata la tensione è salita più in alto di dove è finita, si vede anche il picco (C09-01):
// è quello che conta per le stelle. Rosso C10S01: niente picco.
import { ChevronRight, FileText, Moon, RotateCcw, StepForward } from 'lucide-react';
import { settoriDegenerati, type RapportoOndata } from '../../logica/missione.ts';
import { pesoScoperto } from '../../logica/regole.ts';
import { settoriPersi, type Decisiva } from '../../logica/sconfitta.ts';
import type { Missione } from '../../logica/tipi.ts';
import { genereAttuale, t, quante } from '../dati.ts';
import { tonoOndata } from '../espressioni.ts';
import { VignettaOndata } from '../vignette-gioco.tsx';
import { Icona } from '../icone.tsx';
import { spento } from '../../interruttori.ts';
import { livello, statoSettore } from '../partita.ts';
import { Stelle } from '../stelle.tsx';
import { impegnateDaRisposte } from '../causa.ts';
import type { InCorso } from '../../logica/missione.ts';

export function Rapporto(p: { m: Missione; r: RapportoOndata; ultima: boolean; prossime: Record<string, number>; avanti: () => void; scelte?: InCorso['scelte'];
  /** PO-181: l'ondata in cui la serata è già persa, e come ripartire subito senza giocare il resto */ persa?: Decisiva | null; riparti?: { n: number; vai: () => void } | null;
  /** PO-178 C: ondata della serata a sorpresa: i suoi punti, e se è l'ultima */ serata?: { punti: number; ultima: boolean } | undefined }) {
  // PO-059: protagonista e vice con l'espressione della tensione più alta a fine ondata. Rosso C96P01: niente vignetta.
  const tono = tonoOndata(p.m.mappa.settori.map((s) => livello(p.r.tensione[s.id] ?? 0)), Object.values(p.r.scoperto).filter((n) => n > 0).length);
  const riposo = Object.entries(p.r.aRiposo).filter(([, n]) => n > 0);
  // PO-087: «scoperto» dice sempre perché: cosa ha pesato sul settore e quanto lo coprivi
  const causa = (c: NonNullable<RapportoOndata['causa']>[string], settore: string) => {
    const cosa = [...new Set(c.eventi)].map((e) => t(`evento.${e}`));
    const impegnate = impegnateDaRisposte(p.m, p.scelte ?? [], p.r.n, settore);
    // D-055: niente numeri, il confronto fra pressione e copertura in parole. Rosso C34P01: i numeri, come in 09ff232.
    const quanto = spento('C34P01') ? `pressione ${c.pressione}, copertura ${c.copertura}`
      // C38-01 (D-173, collaudo C-038): il mediatore schierato presidia ma non copre (efficacia nulla): «nessuna unità a
      // coprirlo» contraddiceva la mappa (e14 o1, e17 o3). Rosso C115M01: come prima.
      : c.copertura <= 0 && !spento('C115M01') && c.presenti?.length ? (c.presenti.every((x) => x === 'mediatore') && (spento('C120U01') || impegnate === 0) ? 'presidiato, ma il mediatore qui non basta' : c.presenti.every((x) => x === 'soccorso') && impegnate === 0 ? 'il soccorso da solo non basta' : c.presenti.every((x) => x === 'cinofili') && impegnate === 0 ? 'i cinofili da soli non bastano' : c.presenti.every((x) => x === 'municipale') && impegnate === 0 ? 'la municipale qui non serve' : 'presidiato, ma le unità qui non bastano')
      // C40-04 (D-180): col mediatore ci sono anche unità mandate lì da una risposta: «le unità», non «il mediatore» (e36 o3).
      // Rosso C120U01: come prima.
      // C37-08 (D-166): unità mandate lì da una risposta, ma il settore resta scoperto (non coprono). Rosso C112R01: come prima.
      : c.copertura <= 0 && !spento('C112R01') && impegnate > 0 ? 'le tue risposte non bastano'
      : c.copertura <= 0 ? 'nessuna unità a coprirlo' : c.copertura * 2 < c.pressione ? 'unità troppo poche' : 'unità non abbastanza';
    // C40-03 (D-180): se la copertura dice già «le tue risposte non bastano», le cause non le ripetono (e25 o3: «Folla, le tue
    // risposte: le tue risposte non bastano»). Rosso C119R01: come prima.
    if (c.risposte > 0 && (spento('C119R01') || quanto !== 'le tue risposte non bastano')) cosa.push('le tue risposte');
    if (pesoScoperto(p.m, settore) > 1) cosa.push(t('evento.fragile')); // PO-192
    const testo = cosa.join(', ');
    return `${testo.charAt(0).toUpperCase()}${testo.slice(1)}: ${quanto}`;
  };
  // PO-181: un settore arrivato al rosso decide la serata: non è «sotto controllo», e lo si dice qui, non tre ondate dopo.
  // Al limite (arancione) un avviso. Rossi C180S01 (niente settori persi) e C180A01 (niente avviso).
  const persi = settoriPersi(p.m, p.r);
  const alLimite = !p.persa && !p.ultima && !spento('C180A01') && p.m.mappa.settori.some((s) => livello(p.r.tensione[s.id] ?? 0) === 3);
  const allarme = p.persa ? (
    <p className="avviso" role="status" data-persa={p.persa.n}>{p.persa.n === p.r.n
      ? `Serata persa: ${p.persa.settori.map((s) => t(`settore.${s}`)).join(', ')} al rosso. Da qui non puoi più vincere.`
      : `Serata persa all'ondata ${p.persa.n}: da qui non puoi più vincere.`}</p>
  ) : alLimite ? <p className="avviso buono" data-al-limite="si">Attento all'arancione: con un settore al rosso la serata è persa.</p> : null;
  // a serata persa restano solo le righe che servono: il settore lo dice l'avviso, i punti persi la barra (e36 a 360: 99 px di scroll)
  const fiducia = p.r.fiducia && !(p.persa && p.r.fiducia < 0) ? (
    <p className={p.r.fiducia > 0 ? 'bene' : 'male'} data-premio-fiducia={p.r.fiducia}>
      {/* C39-07: quale settore è degenerato (rosso C39R07: «un settore è degenerato») */}
      Fiducia {p.r.fiducia > 0 ? `+${p.r.fiducia}: nessun settore scoperto` : spento('C39R07') ? `${p.r.fiducia}: ${-p.r.fiducia === 1 ? 'un settore è degenerato' : `${-p.r.fiducia} settori sono degenerati`}`
        : `${p.r.fiducia}: ${-p.r.fiducia === 1 ? 'degenerato' : 'degenerati'} ${settoriDegenerati(p.m, p.r).map((s) => t(`settore.${s}`)).join(', ')}`}.
    </p>
  ) : null;
  return (
    <>
      {!spento('C96P01') && <div className="vignetta-cornice" data-tono={tono}><VignettaOndata tono={tono} genere={genereAttuale() === 'f' ? 'f' : 'm'} /></div>}
      {/* C18-09: la riga della fiducia prima dei settori: in fondo finiva sotto il pulsante fisso. Rosso C42F01: in fondo. */}
      {p.serata ? <div className="serata-stelle"><Stelle n={p.serata.punti} /></div> : !spento('C42F01') && fiducia}
      {allarme}
      <div className="scheda">
      <ul className="elenco-settori">
        {p.m.mappa.settori.map((s) => {
          const scoperto = (p.r.scoperto[s.id] ?? 0) > 0;
          const stato = statoSettore(p.r.tensione[s.id] ?? 0, scoperto);
          const perso = persi.includes(s.id);
          const picco = livello(p.r.picco?.[s.id] ?? 0);
          const salita = !spento('C10S01') && picco > livello(p.r.tensione[s.id] ?? 0);
          return (
            <li key={s.id} className="riga" data-esito-settore={s.id}>
              <span className="riga-sx"><span className={`campione liv-${scoperto && !spento('C10S02') ? Math.max(2, livello(p.r.tensione[s.id] ?? 0)) : livello(p.r.tensione[s.id] ?? 0)}`} aria-hidden="true" /><span className="nome-picco">{t(`settore.${s.id}`)}
                {salita && <small className="picco" data-picco={s.id}><span className={`campione liv-${picco}`} aria-hidden="true" />salita, poi calmata</small>}
                {p.r.causa?.[s.id] && <small className="causa" data-causa={s.id}>{causa(p.r.causa[s.id]!, s.id)}</small>}
                {p.r.contagio?.[s.id] && <small className="causa" data-contagio={s.id}>{t('regola.rapporto.contagio')} {t(`settore.${p.r.contagio[s.id]}`)}</small>}</span></span>
              {/* C17-05: coperto ma ancora a tensione da degenerato: nero con la striscia del colore della tensione */}
              <strong className={perso || stato === 'scoperto' ? 'male' : stato === 'caldo' ? 'caldo' : 'bene'} data-stato-settore={perso ? 'perso' : stato}>
                {perso ? 'fuori controllo' : stato === 'scoperto' ? 'scoperto' : stato === 'caldo' ? <>sotto controllo<small>ma ancora caldo</small></> : 'sotto controllo'}</strong>
            </li>
          );
        })}
      </ul>
      </div>
      {spento('C42F01') && fiducia}
      {riposo.length > 0 && !p.ultima && !p.persa && (
        <p className="riposo"><Icona di={Moon} />A riposo nella prossima ondata: {riposo.map(([r, n]) => quante(n, r)).join(', ')}</p>
      )}
      {!p.ultima && !p.persa && (
        <p className="tenue" data-disponibili="prossima">Disponibili nella prossima ondata: {Object.entries(p.prossime).map(([r, n]) => quante(n, r)).join(', ')}</p>
      )}
      {p.riparti && !p.ultima ? (
        <div className="riga ripartenza">
          <button className="pulsante" data-azione="riparti" data-ondata={p.riparti.n} onClick={p.riparti.vai}><Icona di={p.riparti.n > 1 ? StepForward : RotateCcw} />{p.riparti.n > 1 ? `Riparti dall'ondata\u00a0${p.riparti.n}` : 'Ricomincia'}</button>
          <button className="pulsante secondario" data-azione="avanti" onClick={p.avanti}>Vai avanti<Icona di={ChevronRight} /></button>
        </div>
      ) : (
        <button className="pulsante" data-azione="avanti" onClick={p.avanti}>
          {p.serata ? <>{t(p.serata.ultima ? 'serata.chiudi' : 'serata.prossima')}<Icona di={ChevronRight} /></>
            : p.ultima ? <><Icona di={FileText} />Leggi il verbale</> : <>Prossima ondata<Icona di={ChevronRight} /></>}
        </button>
      )}
    </>
  );
}

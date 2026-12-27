// La scena 3D (PO-171, PO-173; unica dal PO-196): per ogni schermata decide che cosa inquadra la camera, i quadri del film e che cosa
// sta sopra. Il motore 3D si carica a parte, dopo i primi pulsanti; se non parte, Mappa3D si ferma e lo dice errore.tsx.
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { spento } from '../interruttori.ts';
import { genereAttuale, missione, t } from './dati.ts';
import { faseDi, scelteDecisive, sceltaLeggibile } from './partita.ts';
import type { InCorso } from '../logica/missione.ts';
import type { Missione, Opzione } from '../logica/tipi.ts';
import type { TestataApp } from './app-ondata.tsx';
import { Film } from './mappa3d/Film.tsx';
import { quadriFinale, SFONDI, sfondoDi, PASSO_HOME, UMORI_ESITO, UMORI_ONDATA, type Sfondo } from './mappa3d/sfondi.ts';
import { useWizard } from './mappa3d/Wizard.tsx';
import type { TonoEsito, TonoOndata } from './espressioni.ts';
import { aperturaDi, ripresaDi, staccoDi, type Quadro, type Vista3D } from './mappa3d/regia.ts';
import type { MappaProps } from './mappa3d/props.ts';

const Mappa3D = lazy(() => import('./mappa3d/Mappa3D.tsx').then((x) => ({ default: x.Mappa3D })));
const ATTESA = <div className="palco" data-mappa="3d" data-pronta="no" />;

type Pezzi = { nome: string; testata: TestataApp | null; mappa: Omit<MappaProps, 'm'> | null; corpo: ReactNode };
type Contesto = Pezzi & { m: Missione | null; ic: InCorso | null; schermata: string; eco: Opzione | null; finale: InCorso | null;
  /** come sta chi gioca a fine ondata e al verbale */ tonoOndata?: TonoOndata | undefined; tonoEsito?: TonoEsito | undefined; /** la guida: come si chiude, e se è quella della prima partita */ guida: { chiudi: () => void; introduttiva: boolean };
  /** l'epilogo: un filo per quadro, poi i numeri della carriera */ epilogo: { fili: Parameters<typeof quadriFinale>[0]; carriera: string | null; numeri: string[]; fine: () => void } | null; /** fischio dell'ultimo derby: luci spente, 0-1 */ spento?: number };

/** La guida giocabile è nuova: chi ha già visto quella di prima la ritrova una volta, alla prossima partita nuova. */
const GUIDA_3D = 'vandelfalls-guida-3d';
const guida3dVista = () => { try { return localStorage.getItem(GUIDA_3D) === 'si'; } catch { return true; } };
export const segnaGuida3d = () => { try { localStorage.setItem(GUIDA_3D, 'si'); } catch { /* niente */ } };

/** Quello che va a schermo: la scena («palco») e i pezzi che ci stanno sopra. */
type Montata = Pezzi & { palco: (segni?: MappaProps['segni']) => ReactNode; classe: string };
const DENTRO = ['sala', 'briefing', 'gioco', 'rapporto', 'verbale', 'fischio'];

export function useScena3D(schermata: string) {
  const [visti, setVisti] = useState<string[]>([]), [quadro, setQuadro] = useState(0), [giu, setGiu] = useState(false), [tornata, setTornata] = useState<Opzione | null>(null);
  const [chiave, setChiave] = useState('');
  const [eco, setEcoVisto] = useState<Opzione | null>(null);
  // Dopo una risposta si resta un attimo a vedere che cosa è successo, poi si torna alla mappa intera (dove si sposta un'unità)
  useEffect(() => { if (!eco) { setTornata(null); return; } const id = setTimeout(() => setTornata(eco), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2400); return () => clearTimeout(id); }, [eco]);
  useEffect(() => { setQuadro(0); setGiu(false); }, [chiave]);

  const chi = genereAttuale() === 'f' ? 'f' : 'm', wizard = useWizard(schermata === 'guida', chi);
  // La schermata iniziale cambia inquadratura da sola, piano; con «riduci movimento» resta sullo stadio
  const [giro, setGiro] = useState(0), inHome = schermata === 'titolo';
  useEffect(() => { if (!inHome || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const id = setInterval(() => { if (!document.hidden) setGiro((x) => x + 1); }, PASSO_HOME); return () => clearInterval(id); }, [inHome]);

  /** Le schermate fuori dagli episodi: la città dell'episodio 1 fa da sfondo, i comandi stanno sopra. */
  const fuori = (c: Contesto): Montata => {
    let pezzi: Pezzi = { ...c, mappa: {} }, vista: Vista3D, classe = 'tre tre-piena', girata: (() => void) | undefined;
    if (c.schermata === 'guida') {
      if (chiave !== 'guida') setChiave('guida'); vista = wizard.vista; girata = wizard.girata; classe = wizard.film ? 'tre in-film' : `tre${giu ? ' giu' : ''}`;
      pezzi = { nome: 'guida', testata: null, mappa: wizard.mappa, corpo: wizard.corpo(c.guida.chiudi, c.guida.introduttiva) };
    } else if (c.schermata === 'epilogo' && c.epilogo) {
      const e = c.epilogo, quadri = quadriFinale(e.fili, e.carriera), i = Math.min(quadro, quadri.length - 1), q = quadri[i]!, prima = quadri[i - 1]?.ripresa ?? '';
      if (chiave !== 'epilogo') setChiave('epilogo');
      vista = { ondata: q.ripresa === 'bar' ? 3 : 2, storia: null, ripresa: q.ripresa, film: true, chi, umore: 'fiero', umoreVice: 'fiero', festa: true, parla: true, taglio: /^(sala|bar)/.test(q.ripresa) !== /^(sala|bar)/.test(prima) }; classe = 'tre in-film';
      pezzi = { nome: 'epilogo', testata: null, mappa: {}, corpo: <Film quadri={quadri} i={i} vai={setQuadro} sopra={t(q.ripresa === 'bar' ? 'finale.fine' : 'finale.titolo')} ultimo="regia.citta" fine={e.fine} coda={<p className="riga numeri-carriera" data-numeri>{e.numeri.map((n) => <span key={n} className="etichetta">{n}</span>)}</p>} /> };
    } else { // una schermata che non ha uno sfondo suo sta su quello della schermata iniziale: la scena c'è sempre
      const dove = SFONDI.includes(c.schermata) ? c.schermata : 'titolo'; vista = sfondoDi(dove as Sfondo, chi, giro); if (chiave !== dove) setChiave(dove);
    }
    return { ...pezzi, classe, palco: () => <Suspense fallback={ATTESA}><Mappa3D key="e01" m={missione('e01')} {...pezzi.mappa} vista={vista} giu={giu && c.schermata === 'guida' && !wizard.film} setGiu={setGiu} girata={girata} /></Suspense> };
  };

  const monta = (c: Contesto): Montata => {
    const { m, ic } = c, dentro = DENTRO.includes(c.schermata);
    // Un film si rivede quando ricomincia quello che racconta: in città e a partita nuova tutti, all'episodio dopo quelli di prima, ripartendo
    // da un'ondata il finale. Rosso C321F01 (dalla 0.74.0 alla 0.83.0): nella stessa seduta il secondo episodio si apriva senza film.
    const ancora = spento('C321F01') ? visti : ['citta', 'genere'].includes(c.schermata) ? [] : c.schermata === 'sala' ? visti.filter((v) => v === `apertura-${m?.id}`) : c.nome === 'schieramento' ? visti.filter((v) => v !== 'finale') : visti;
    if (ancora.length !== visti.length) setVisti(ancora);
    if (c.eco !== eco) setEcoVisto(c.eco);
    if (!dentro || !m) return fuori(c);
    const chiama = ic && c.nome === 'chiamata' ? faseDi(m, ic) : null, chiamata = chiama?.tipo === 'chiamata' ? chiama.chiamata : null;
    const ondate = m.ondate.length, ondata = c.schermata === 'verbale' || c.schermata === 'fischio' ? ondate : c.schermata === 'rapporto' ? ic?.rapporti.at(-1)?.n ?? 1 : Math.min(ondate, ic?.ondata ?? 1);
    // Il film di questo punto della storia, se non l'hai già visto
    const passo = c.schermata === 'sala' ? 'apertura' : c.nome === 'schieramento' ? `ondata-${ondata}` : c.schermata === 'verbale' && c.finale ? 'finale' : '';
    const peso = passo === 'finale' && c.finale ? scelteDecisive(m, c.finale.scelte) : [];
    const quadri: Quadro[] = passo === 'apertura' ? aperturaDi(m) : passo === 'finale' ? peso.map((x) => { const { chiamata: k, opzione: o } = sceltaLeggibile(m, x); return { ripresa: ripresaDi(m.id, x.chiamata, k?.settore), titolo: o?.testo, testo: o?.risposta, scelta: c.finale!.scelte.indexOf(x) }; }) : passo ? staccoDi(m, ondata) : [];
    const segno = passo === 'apertura' && !spento('C321F01') ? `apertura-${m.id}` : passo, film = !!passo && quadri.length > 0 && !visti.includes(segno), id = `${passo}|${c.nome}|${ic?.ondata ?? 0}|${chiamata?.id ?? ''}`;
    if (id !== chiave) setChiave(id);
    let pezzi: Pezzi = c, vista: Vista3D;
    if (film) {
      const i = Math.min(quadro, quadri.length - 1), q = quadri[i]!, scelte = q.scelta === undefined ? null : c.finale!.scelte.slice(0, q.scelta + 1), quale = scelte?.at(-1)?.ondata ?? ondata;
      vista = { ondata: quale, storia: scelte ? { ondata: quale, scelte } : ic, ripresa: q.ripresa, cortina: q.cortina, film: true, cose: q.cose, ...(q.ripresa === 'sala' ? { chi, taglio: true, umore: 'calmo' as const } : {}) };
      pezzi = { nome: 'film', testata: null, mappa: {}, corpo: <Film quadri={quadri} i={i} vai={setQuadro} sopra={passo === 'finale' ? t('regia.finale') : undefined} ultimo={passo === 'finale' ? 'regia.verbale' : passo === 'apertura' ? 'regia.gioca' : 'regia.avanti'} fine={() => setVisti((v) => [...v, segno])} /> };
    } else {
      const acceso = c.mappa?.accesi?.[0], ferma = c.eco && tornata !== c.eco, ultima = ic?.scelte.at(-1), detta = ultima ? sceltaLeggibile(m, ultima).chiamata : undefined;
      const ripresa = chiamata ? ripresaDi(m.id, chiamata.id, chiamata.settore) : ferma && ultima ? ripresaDi(m.id, ultima.chiamata, detta?.settore) : c.schermata === 'briefing' && acceso ? (c.mappa!.accesi!.length > 1 ? 'tutto' : ripresaDi(m.id, '', acceso)) : c.schermata === 'sala' || c.schermata === 'verbale' || c.nome === 'tono' ? 'sala' : c.schermata === 'fischio' ? 'stadio' : 'tutto';
      const passata = c.schermata === 'rapporto' && ic ? { ondata, scelte: ic.scelte.filter((x) => x.ondata <= ondata) } : c.finale ? { ondata: ondate, scelte: c.finale.scelte } : ic;
      vista = { ondata, storia: passata, esito: c.schermata === 'rapporto' && c.nome !== 'tono', aperta: chiamata ? { id: chiamata.id, settore: chiamata.settore } : undefined, ripresa, soloAccesi: c.schermata === 'briefing', film: c.schermata === 'sala' || c.schermata === 'verbale' || c.schermata === 'fischio',
        chi, parla: c.nome === 'tono', taglio: ripresa === 'sala', spento: c.spento ?? 0, festa: c.schermata === 'verbale' && c.tonoEsito === 'bene', ...(c.nome === 'tono' && c.tonoOndata ? UMORI_ONDATA[c.tonoOndata] : c.schermata === 'verbale' && c.tonoEsito ? UMORI_ESITO[c.tonoEsito] : { umore: 'calmo' as const }) };
    }
    const props = pezzi.mappa ?? {}, vuota = (c.schermata === 'verbale' && !film) || c.schermata === 'fischio';
    return { ...pezzi, classe: `tre${film ? ' in-film' : c.nome === 'tono' ? ' tre-piena' : ''}${giu ? ' giu' : ''}`,
      palco: (segni) => <Suspense fallback={ATTESA}><Mappa3D key={m.id} m={m} {...props} vuota={vuota} segni={segni} vista={vista} giu={giu} setGiu={setGiu} /></Suspense> };
  };
  return { monta, guidaNuova: !guida3dVista() };
}

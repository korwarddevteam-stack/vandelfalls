// Prova 3D (PO-171, D-287): accende la mappa 3D e il film sugli episodi. Esiste solo nella build di prova (VALMORA_3D=1): nella
// build normale __PROVA_3D__ è falso: il motore 3D non entra nel pacchetto e App si comporta come prima.
import { TastoSchermo } from './TastoSchermo.tsx';
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Box, Map as IconaMappa } from 'lucide-react';
import { genereAttuale, missione } from './dati.ts';
import { faseDi, scelteDecisive, sceltaLeggibile } from './partita.ts';
import type { InCorso } from '../logica/missione.ts';
import type { Missione, Opzione } from '../logica/tipi.ts';
import type { TestataApp } from './app-ondata.tsx';
import { t } from './dati.ts';
import { Icona } from './icone.tsx';
import { Film } from './mappa3d/Film.tsx';
import { quadriFinale, SFONDI, sfondoDi, PASSO_HOME, UMORI_ESITO, UMORI_ONDATA, type Sfondo } from './mappa3d/sfondi.ts';
import { useWizard } from './mappa3d/Wizard.tsx';
import type { TonoEsito, TonoOndata } from './espressioni.ts';
import { aperturaDi, ripresaDi, staccoDi, type Quadro, type Vista3D } from './mappa3d/regia.ts';
import type { MappaProps } from './mappa/Mappa.tsx';
import { webglDisponibile } from './mappa/webgl.ts';

declare const __PROVA_3D__: boolean | undefined;
export const PROVA_3D: boolean = typeof __PROVA_3D__ === 'boolean' && __PROVA_3D__;
/** Il 3D non parte (file mancante senza rete, scheda grafica che rifiuta): il gioco continua con la mappa di prima, per questa volta. */
const GUASTO = 'vandelfalls-3d-guasto', guasto = () => { dispatchEvent(new Event(GUASTO)); };
const Mappa3D = PROVA_3D ? lazy(() => import('./mappa3d/Mappa3D.tsx').then((x) => ({ default: x.Mappa3D }), (e: Error) => { console.warn(`3D non caricato: ${e.message}`); setTimeout(guasto); return { default: (() => null) as unknown as typeof import('./mappa3d/Mappa3D.tsx').Mappa3D }; })) : null;
const CHIAVE = 'vandelfalls-mappa-3d';
const conWebgl = PROVA_3D && typeof document !== 'undefined' && webglDisponibile();
const leggi = () => { try { return localStorage.getItem(CHIAVE) !== 'no'; } catch { return true; } };

type Pezzi = { nome: string; testata: TestataApp | null; mappa: Omit<MappaProps, 'm'> | null; corpo: ReactNode };
type Contesto = Pezzi & { m: Missione | null; ic: InCorso | null; schermata: string; eco: Opzione | null; finale: InCorso | null;
  /** come sta chi gioca a fine ondata e al verbale */ tonoOndata?: TonoOndata | undefined; tonoEsito?: TonoEsito | undefined; /** la guida: come si chiude, e se è quella della prima partita */ guida: { chiudi: () => void; introduttiva: boolean };
  /** l'epilogo: un filo per quadro, poi i numeri della carriera */ epilogo: { fili: Parameters<typeof quadriFinale>[0]; carriera: string | null; numeri: string[]; fine: () => void } | null; /** fischio dell'ultimo derby: luci spente, 0-1 */ spento?: number };

/** La guida giocabile è nuova: chi ha già visto quella di prima la ritrova una volta, alla prossima partita nuova. */
const GUIDA_3D = 'vandelfalls-guida-3d';
const guida3dVista = () => { try { return localStorage.getItem(GUIDA_3D) === 'si'; } catch { return true; } };
export const segnaGuida3d = () => { try { localStorage.setItem(GUIDA_3D, 'si'); } catch { /* niente */ } };

export function useProva3D(schermata: string) {
  const [vuole, setVuole] = useState(leggi), [visti, setVisti] = useState<string[]>([]), [quadro, setQuadro] = useState(0), [giu, setGiu] = useState(false), [tornata, setTornata] = useState<Opzione | null>(null);
  const [chiave, setChiave] = useState('');
  useEffect(() => { const no = () => setVuole(false); addEventListener(GUASTO, no); return () => removeEventListener(GUASTO, no); }, []);
  const cambia = () => { setVuole(!vuole); try { localStorage.setItem(CHIAVE, vuole ? 'no' : 'si'); } catch { /* senza memoria vale per questa volta */ } };
  const [eco, setEcoVisto] = useState<Opzione | null>(null);
  // Dopo una risposta si resta un attimo a vedere che cosa è successo, poi si torna alla mappa intera (dove si sposta un'unità)
  useEffect(() => { if (!eco) { setTornata(null); return; } const id = setTimeout(() => setTornata(eco), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2400); return () => clearTimeout(id); }, [eco]);
  useEffect(() => { setQuadro(0); setGiu(false); }, [chiave]);

  const attiva3d = conWebgl && !!Mappa3D && vuole, chi = genereAttuale() === 'f' ? 'f' : 'm', wizard = useWizard(attiva3d && schermata === 'guida', chi);
  // La schermata iniziale cambia inquadratura da sola, piano; con «riduci movimento» resta sullo stadio
  const [giro, setGiro] = useState(0), inHome = attiva3d && schermata === 'titolo';
  useEffect(() => { if (!inHome || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const id = setInterval(() => { if (!document.hidden) setGiro((x) => x + 1); }, PASSO_HOME); return () => clearInterval(id); }, [inHome]);

  /** Le schermate fuori dagli episodi: la città dell'episodio 1 fa da sfondo, i comandi stanno sopra. */
  const fuori = (c: Contesto) => {
    if (!Mappa3D || !attiva3d) return null;
    let pezzi: Pezzi = { ...c, mappa: {} }, vista: Vista3D, classe = 'tre tre-piena', girata: (() => void) | undefined;
    if (c.schermata === 'guida') {
      if (chiave !== 'guida') setChiave('guida'); vista = wizard.vista; girata = wizard.girata; classe = wizard.film ? 'tre in-film' : `tre${giu ? ' giu' : ''}`;
      pezzi = { nome: 'guida', testata: null, mappa: wizard.mappa, corpo: wizard.corpo(c.guida.chiudi, c.guida.introduttiva) };
    } else if (c.schermata === 'epilogo' && c.epilogo) {
      const e = c.epilogo, quadri = quadriFinale(e.fili, e.carriera), i = Math.min(quadro, quadri.length - 1), q = quadri[i]!, prima = quadri[i - 1]?.ripresa ?? '';
      if (chiave !== 'epilogo') setChiave('epilogo');
      vista = { ondata: q.ripresa === 'bar' ? 3 : 2, storia: null, ripresa: q.ripresa, film: true, chi, umore: 'fiero', umoreVice: 'fiero', festa: true, parla: true, taglio: /^(sala|bar)/.test(q.ripresa) !== /^(sala|bar)/.test(prima) }; classe = 'tre in-film';
      pezzi = { nome: 'epilogo', testata: null, mappa: {}, corpo: <Film quadri={quadri} i={i} vai={setQuadro} sopra={t(q.ripresa === 'bar' ? 'finale.fine' : 'finale.titolo')} ultimo="regia.citta" fine={e.fine} coda={<p className="riga numeri-carriera" data-numeri>{e.numeri.map((n) => <span key={n} className="etichetta">{n}</span>)}</p>} /> };
    } else if (SFONDI.includes(c.schermata)) { vista = sfondoDi(c.schermata as Sfondo, chi, giro); if (chiave !== c.schermata) setChiave(c.schermata); }
    else return null;
    return { ...pezzi, classe, palco: () => <Suspense fallback={<div className="palco" data-mappa="3d" data-pronta="no" />}><Mappa3D key="e01" m={missione('e01')} {...pezzi.mappa} vista={vista} giu={giu && c.schermata === 'guida' && !wizard.film} setGiu={setGiu} girata={girata} guasto={guasto} /></Suspense> };
  };

  const monta = (c: Contesto): (Pezzi & { palco: (home: () => void, segni: MappaProps['segni']) => ReactNode; classe: string }) | null => {
    const altrove = fuori(c); if (altrove) return altrove;
    const { m, ic } = c, dentro = ['sala', 'briefing', 'gioco', 'rapporto', 'verbale', 'fischio'].includes(c.schermata);
    const attiva = conWebgl && !!Mappa3D && !!m && dentro;
    if (!dentro && visti.length) setVisti([]);
    if (c.eco !== eco) setEcoVisto(c.eco);
    if (!attiva || !m || !Mappa3D || !vuole) return null;
    const chiama = ic && c.nome === 'chiamata' ? faseDi(m, ic) : null, chiamata = chiama?.tipo === 'chiamata' ? chiama.chiamata : null;
    const ondate = m.ondate.length, ondata = c.schermata === 'verbale' || c.schermata === 'fischio' ? ondate : c.schermata === 'rapporto' ? ic?.rapporti.at(-1)?.n ?? 1 : Math.min(ondate, ic?.ondata ?? 1);
    // Il film di questo punto della storia, se non l'hai già visto
    const passo = c.schermata === 'sala' ? 'apertura' : c.nome === 'schieramento' ? `ondata-${ondata}` : c.schermata === 'verbale' && c.finale ? 'finale' : '';
    const peso = passo === 'finale' && c.finale ? scelteDecisive(m, c.finale.scelte) : [];
    const quadri: Quadro[] = passo === 'apertura' ? aperturaDi(m) : passo === 'finale' ? peso.map((x) => { const { chiamata: k, opzione: o } = sceltaLeggibile(m, x); return { ripresa: ripresaDi(m.id, x.chiamata, k?.settore), titolo: o?.testo, testo: o?.risposta, scelta: c.finale!.scelte.indexOf(x) }; }) : passo ? staccoDi(m, ondata) : [];
    const film = !!passo && quadri.length > 0 && !visti.includes(passo), id = `${passo}|${c.nome}|${ic?.ondata ?? 0}|${chiamata?.id ?? ''}`;
    if (id !== chiave) setChiave(id);
    let pezzi: Pezzi = c, vista: Vista3D;
    if (film) {
      const i = Math.min(quadro, quadri.length - 1), q = quadri[i]!, scelte = q.scelta === undefined ? null : c.finale!.scelte.slice(0, q.scelta + 1), quale = scelte?.at(-1)?.ondata ?? ondata;
      vista = { ondata: quale, storia: scelte ? { ondata: quale, scelte } : ic, ripresa: q.ripresa, cortina: q.cortina, film: true, cose: q.cose, ...(q.ripresa === 'sala' ? { chi, taglio: true, umore: 'calmo' as const } : {}) };
      pezzi = { nome: 'film', testata: null, mappa: {}, corpo: <Film quadri={quadri} i={i} vai={setQuadro} sopra={passo === 'finale' ? t('regia.finale') : undefined} ultimo={passo === 'finale' ? 'regia.verbale' : passo === 'apertura' ? 'regia.gioca' : 'regia.avanti'} fine={() => setVisti((v) => [...v, passo])} /> };
    } else {
      const acceso = c.mappa?.accesi?.[0], ferma = c.eco && tornata !== c.eco, ultima = ic?.scelte.at(-1), detta = ultima ? sceltaLeggibile(m, ultima).chiamata : undefined;
      const ripresa = chiamata ? ripresaDi(m.id, chiamata.id, chiamata.settore) : ferma && ultima ? ripresaDi(m.id, ultima.chiamata, detta?.settore) : c.schermata === 'briefing' && acceso ? (c.mappa!.accesi!.length > 1 ? 'tutto' : ripresaDi(m.id, '', acceso)) : c.schermata === 'sala' || c.schermata === 'verbale' || c.nome === 'tono' ? 'sala' : c.schermata === 'fischio' ? 'stadio' : 'tutto';
      const passata = c.schermata === 'rapporto' && ic ? { ondata, scelte: ic.scelte.filter((x) => x.ondata <= ondata) } : c.finale ? { ondata: ondate, scelte: c.finale.scelte } : ic;
      vista = { ondata, storia: passata, esito: c.schermata === 'rapporto' && c.nome !== 'tono', aperta: chiamata ? { id: chiamata.id, settore: chiamata.settore } : undefined, ripresa, soloAccesi: c.schermata === 'briefing', film: c.schermata === 'sala' || c.schermata === 'verbale' || c.schermata === 'fischio',
        chi, parla: c.nome === 'tono', taglio: ripresa === 'sala', spento: c.spento ?? 0, festa: c.schermata === 'verbale' && c.tonoEsito === 'bene', ...(c.nome === 'tono' && c.tonoOndata ? UMORI_ONDATA[c.tonoOndata] : c.schermata === 'verbale' && c.tonoEsito ? UMORI_ESITO[c.tonoEsito] : { umore: 'calmo' as const }) };
    }
    const props = pezzi.mappa ?? {}, vuota = (c.schermata === 'verbale' && !film) || c.schermata === 'fischio';
    return { ...pezzi, classe: `tre${film ? ' in-film' : c.nome === 'tono' ? ' tre-piena' : ''}${giu ? ' giu' : ''}`,
      palco: (_home, segni) => <Suspense fallback={<div className="palco" data-mappa="3d" data-pronta="no" />}><Mappa3D key={m.id} m={m} {...props} vuota={vuota} segni={segni} vista={vista} giu={giu} setGiu={setGiu} guasto={guasto} /></Suspense> };
  };
  const tasto = <button type="button" className="palco-tasto cambia-mappa" data-azione="cambia-mappa" onClick={cambia}><Icona di={vuole ? IconaMappa : Box} />{t(vuole ? 'regia.a_2d' : 'regia.a_3d')}</button>;
  /** Con la mappa di prima, in sala operativa, il pulsante per tornare al 3D. */
  const ritorno = (m: Missione | null, schermata: string) => (conWebgl && !vuole && m && schermata === 'sala' ? tasto : null);
  return { monta, ritorno, tasto: conWebgl ? <>{tasto}{attiva3d && <TastoSchermo largo />}</> : null, attiva: attiva3d, guidaNuova: attiva3d && !guida3dVista() };
}

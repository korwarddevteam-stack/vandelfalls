// Schieramento: il posto scelto con «−» e «+» per ogni unità (MandaQui.tsx), l'aiuto, la barra e il riepilogo prima di confermare.
import { ArrowLeft, Check, CircleHelp, History, RotateCcw, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { spento } from '../../interruttori.ts';
import { disponibili, type InCorso } from '../../logica/missione.ts';
import type { Disposizione, Missione } from '../../logica/tipi.ts';
import { t, quante } from '../dati.ts';
import { Icona, iconaRisorsa } from '../icone.tsx';
import { Figura } from '../ritratti.tsx';
import { aCosaServe } from '../serve.ts';
import { RegolaAiuto } from './Regola.tsx';
import { useIndietroChiudi } from '../indietro.ts';
import { useFuocoTitolo } from '../fuoco-titolo.ts';

/** C42-06 (D-185): «Ti resta 1 mediatore», non «Ti restano». Rosso C42R01: sempre «Ti restano». */
export const tiResta = (n: number) => (n === 1 && !spento('C42R01') ? 'Ti resta' : 'Ti restano');

export const usate = (d: Disposizione, r: string) => Object.values(d[r] ?? {}).reduce((a, n) => a + n, 0);

export function Schieramento(p: {
  m: Missione; ic: InCorso; d: Disposizione; azzera: () => void; conferma: () => void; annulla: (() => void) | null;
  /** C15-06: dice all'App quando il riepilogo è aperto (la mappa allora non si tocca) */
  riepilogoAperto?: (aperto: boolean) => void;
  /** PO-181, «Come prima»: rimette lo schieramento dell'ondata precedente; null se non c'è */
  ripeti?: (() => void) | null;
  /** PO-187: il posto scelto con «−» e «+» per ogni unità */
  posto: ReactNode;
  /** PO-193: i posti in pericolo che con queste unità non reggono, dal più urgente: li dice il riepilogo */
  pericoli?: string[];
}) {
  const [riepilogo, setRiepilogo] = useState(false);
  const { riepilogoAperto } = p;
  useEffect(() => { riepilogoAperto?.(riepilogo); return () => riepilogoAperto?.(false); }, [riepilogo, riepilogoAperto]);
  const [aiuto, setAiuto] = useState(false);
  useIndietroChiudi(riepilogo || aiuto, () => (riepilogo ? setRiepilogo(false) : setAiuto(false)));
  const ripetuto = useRef(0); // il secondo tocco di un doppio tocco su «Come prima» cade su «Annulla»: non deve disfare
  const finestraAiuto = useRef<HTMLDivElement>(null); // C18-07: aperto, si porta in vista
  useEffect(() => {
    if (!aiuto || spento('C42A01')) return;
    const el = finestraAiuto.current;
    el?.scrollIntoView({ block: 'nearest' });
    // C20-04: a 360×760 il riquadro è già nella finestra ma sotto la barra fissa «Conferma»: si scorre quanto serve
    // a mostrarlo sopra la barra, con lo stacco di --spazio-2. Rosso C44A01: solo scrollIntoView, come prima.
    const barra = document.querySelector('[data-barra]');
    if (!el || !barra || spento('C44A01')) return;
    const stacco = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--spazio-2')) || 0;
    const sotto = el.getBoundingClientRect().bottom + stacco - barra.getBoundingClientRect().top;
    if (sotto > 0) window.scrollBy({ top: sotto });
  }, [aiuto]);
  const disp = disponibili(p.m, p.ic);
  const restano = Object.entries(disp).map(([r, n]) => [r, n - usate(p.d, r)] as const).filter(([, n]) => n > 0);
  const tutte = restano.length === 0;
  // S-12 (PO-061): prima di confermare, il riepilogo di cosa va dove e di cosa resta. Rosso C17C01: conferma subito.
  if (riepilogo && !spento('C17C01')) return <Riepilogo m={p.m} d={p.d} restano={restano} pericoli={p.pericoli ?? []} indietro={() => setRiepilogo(false)} conferma={p.conferma} />;
  // S-24 (PO, «Compatto», C16-02), D-139: sotto il posto solo la barra: Annulla (o Ripeti), «?», Azzera, «Conferma» grande.
  const parola = !spento('C283P01'); // D-283 (D-12): parola sotto le icone della barra
  const fisse = Object.entries(p.m.mappa.risorse).filter(([, x]) => x.fissa).map(([r]) => r);
  // C18-07: l'aiuto si apre sotto le unità e si porta in vista. Rosso C42A01: sopra le unità, come prima.
  const sopra = spento('C42A01');
  const segni = !spento('C193U01') ? `${t('manda.aiuto_urgenze')} ` : '';
  const scatola = aiuto && (
    <div className="scheda aiuto-schieramento" data-aiuto ref={finestraAiuto}>
      <RegolaAiuto m={p.m} />
      <ul className="a-cosa-servono">
        {Object.keys(p.m.mappa.risorse).map((r) => aCosaServe(p.m, r, t) && <li key={r} data-serve-aiuto={r}><span className="figura-serve"><Figura nome={r} di={iconaRisorsa(r)} /></span><span><strong>{t(`risorsa.${r}`)}.</strong> {aCosaServe(p.m, r, t)}{fisse.includes(r) && <span data-nota-fisse={r}> Una volta montate restano fino a fine serata.</span>}</span></li>)}
      </ul>
      <p>{`${t('manda.aiuto')} ${t('costo.nota_pannello')}`}</p>
      {/* PO-193: i segni della mappa nella stessa riga del rosso: un capoverso in più usciva dallo schermo a 375×667 */}
      {/* nella serata a sorpresa la regola non vale (ondate singole, senza partenze) */}
      {!spento('C180A01') && p.ic.partenze ? <p data-regola-rosso="">{segni}Se un settore diventa rosso, la serata è persa.</p> : segni && <p>{segni}</p>}
    </div>
  );
  return (
    <div className="schieramento compatto">
      {sopra && scatola}
      {p.posto}
      {!sopra && scatola}
      {/* D-283 (D-12, M-2): i tre pulsanti a icona della barra hanno la parola sotto l'icona (il «title» non compare al tocco).
          Rosso C283P01: solo l'icona, come prima. */}
      <div className={`barra-schieramento${parola ? ' con-parole' : ''}`} data-barra>
        {/* PO-181: a schieramento vuoto non c'è niente da annullare: lì sta «Come prima». Rosso C180R01: sempre «Annulla». */}
        {p.ripeti ? <button className="pulsante secondario" data-azione="come-prima" aria-label="Ripeti: rimetti le unità dell'ondata precedente" title="Rimetti le unità dell'ondata precedente" onClick={() => { ripetuto.current = Date.now(); p.ripeti!(); }}><Icona di={History} />{parola && <span className="parola-icona">Ripeti</span>}</button>
        : <button className="pulsante secondario" data-azione="annulla" aria-label="Annulla l'ultima mossa" title="Annulla l'ultima mossa" disabled={!p.annulla} onClick={() => { if (Date.now() - ripetuto.current > 500) p.annulla?.(); }}><Icona di={Undo2} />{parola && <span className="parola-icona">Annulla</span>}</button>}
        <button type="button" className="pulsante secondario aiuto" data-azione="aiuto" aria-pressed={aiuto} aria-label={parola ? 'Aiuto: come si schiera' : 'Come si schiera'} title="Come si schiera" onClick={() => setAiuto(!aiuto)}><Icona di={CircleHelp} />{parola && <span className="parola-icona">Aiuto</span>}</button>
        <button className="pulsante secondario" data-azione="azzera" aria-label={parola ? 'Azzera: ritira tutte le unità' : 'Ritira tutte le unità'} title="Ritira tutte le unità" onClick={p.azzera}><Icona di={RotateCcw} />{parola && <span className="parola-icona">Azzera</span>}</button>
        <button className="pulsante" data-azione="conferma" aria-label={tutte ? 'Conferma lo schieramento' : 'Conferma lo schieramento, con unità libere'} onClick={() => (spento('C17C01') ? p.conferma() : setRiepilogo(true))}><Icona di={Check} />Conferma</button>
      </div>
    </div>
  );
}

const elenco = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} e ${xs.at(-1)}` : xs[0] ?? '');

/** Seconda conferma (S-12, PO-061): cosa hai messo dove e, se avanzano unità, quante. */
function Riepilogo(p: { m: Missione; d: Disposizione; restano: (readonly [string, number])[]; pericoli: string[]; indietro: () => void; conferma: () => void }) {
  const righe = p.m.mappa.settori.map((s) => [s.id, Object.entries(p.d).map(([r, ps]) => [r, ps[s.id] ?? 0] as const).filter(([, n]) => n > 0)] as const)
    .filter(([, xs]) => xs.length);
  const titolo = useRef<HTMLHeadingElement>(null);
  useFuocoTitolo(titolo); // C34-01
  return (
    <>
      <div className="scheda riepilogo" data-riepilogo={righe.reduce((a, [, xs]) => a + xs.reduce((b, [, n]) => b + n, 0), 0)}>
        <h3 ref={titolo} tabIndex={-1} className="titolo-fuoco">Il tuo schieramento</h3>
        {righe.length ? (
          <ul>{righe.map(([s, xs]) => <li key={s} data-riepilogo-settore={s}><strong>{t(`settore.${s}`)}</strong>: {elenco(xs.map(([r, n]) => quante(n, r)))}</li>)}</ul>
        ) : <p className="tenue">Nessuna unità schierata.</p>}
      </div>
      {p.pericoli.length > 0 && <p className="avviso" role="alert" data-pericoli={p.pericoli.join()}>{t('manda.restano_scoperti')} {elenco(p.pericoli.map((s) => t(`settore.${s}`)))}.</p>}
      {p.restano.length > 0 && (
        <p className="avviso" role="alert" data-restano={p.restano.reduce((a, [, n]) => a + n, 0)}>
          {tiResta(p.restano.reduce((a, [, n]) => a + n, 0))} {elenco(p.restano.map(([r, n]) => quante(n, r)))}: confermi lo stesso?
        </p>
      )}
      <div className="riga azioni riepilogo-azioni">
        <button className="pulsante secondario" data-azione="modifica" onClick={p.indietro}><Icona di={ArrowLeft} />Torna allo schieramento</button>
        <button className="pulsante" data-azione="conferma-davvero" onClick={p.conferma}><Icona di={Check} />Sì, conferma</button>
      </div>
    </>
  );
}

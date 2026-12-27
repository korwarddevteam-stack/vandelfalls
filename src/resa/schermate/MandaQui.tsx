// PO-187: si sceglie prima il posto, poi quante unità mandarci con «−» e «+». Il posto si cambia toccando la mappa o con le frecce.
// Prima si toccava un'unità e poi un punto della città: chi gioca non capiva che cosa era in mano. Solo nel 3D: la mappa piatta
// resta com'era. Rosso C187P01: torna il vassoio con l'unità in mano.
// PO-198: le unità sono carte con la figura grande, e una fascia dice col colore della mappa se il posto regge.
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { disponibili, settoriConPosto, type InCorso } from '../../logica/missione.ts';
import type { Disposizione, Missione } from '../../logica/tipi.ts';
import type { Bisogno } from '../../logica/urgenze.ts';
import { t } from '../dati.ts';
import { Icona, iconaRisorsa } from '../icone.tsx';
import { Figura } from '../ritratti.tsx';
import { livello } from '../partita.ts';
import { effettoQui } from '../serve.ts';
import { RigaRegola } from './Regola.tsx';

/** Una carta (PO-198; prima era una riga di tabella): chi è, che cosa fa qui, quante te ne restano e quante stanno in questo posto. La
 *  usa anche la guida. Quando un numero cambia rimbalza: si vede che l'unità è partita. */
export function CartaUnita(p: { r: string; sotto: string; /** quante ne hai ancora da mandare */ libere: number; qui: number; meno: (() => void) | null; piu: (() => void) | null; dove: string }) {
  const nome = t(`risorsa.${p.r}`);
  return (
    <li className={`manda-carta${p.qui ? ' messa' : ''}${p.libere ? '' : ' finita'}`} data-risorsa={p.r}>
      <span className="figura-serve"><Figura nome={p.r} di={iconaRisorsa(p.r)} /></span>
      <span className="manda-restano"><small aria-hidden="true">{t('manda.libere')}</small><strong className="manda-libere" data-libere={p.r} aria-label={`${t('manda.libere')} ${p.libere}`}><span key={p.libere}>{p.libere}</span></strong></span>
      <span className="manda-chi"><strong>{nome}</strong><small data-serve={p.r}>{p.sotto}</small></span>
      <span className="manda-conti">
        <button type="button" className="manda-tasto" data-togli={p.r} disabled={!p.meno} aria-label={`${t('manda.togli')}: ${nome}, ${p.dove}`} onClick={() => p.meno?.()}><Icona di={Minus} /></button>
        <strong className="manda-n" data-qui={p.r} aria-live="polite" aria-label={`${t('manda.qui')} ${p.qui}`}><span key={p.qui}>{p.qui}</span></strong>
        <button type="button" className="manda-tasto piu" data-metti={p.r} disabled={!p.piu} aria-label={`${t('manda.metti')}: ${nome}, ${p.dove}`} onClick={() => p.piu?.()}><Icona di={Plus} /></button>
      </span>
    </li>
  );
}

/** PO-193: che cosa succede nel posto scelto, prima di mandarci qualcuno. */
const cosaSuccede = (b: Bisogno) => [t(`manda.${b.pericolo}`), b.eventi[0] ? t(`evento.${b.eventi[0]}`) : ''].filter(Boolean).join(': ');
/** PO-198: la fascia sotto il nome dice se le unità bastano, con lo stesso colore del posto sulla mappa. */
function fascia(b: Bisogno, unita: number, caldo: boolean): { come: string; testo: string } {
  if (b.pericolo === 'calmo') return { come: 'calmo', testo: t(caldo ? 'manda.caldo' : 'manda.calmo') };
  return b.regge ? { come: 'regge', testo: t('manda.regge') } : { come: b.pericolo, testo: t(unita ? 'manda.non_basta' : 'manda.scoperto') };
}

export function MandaQui(p: { m: Missione; ic: InCorso; d: Disposizione; posto: string; vai: (s: string) => void; metti: (r: string) => void; togli: (r: string) => void; /** PO-193; null: come prima (rosso C193U01) */ bisogno?: Bisogno | null }) {
  const { m, ic, d, posto } = p, xs = m.mappa.settori, i = xs.findIndex((s) => s.id === posto), disp = disponibili(m, ic), nome = t(`settore.${posto}`);
  const b = p.bisogno, unita = Object.values(d).reduce((a, ps) => a + (ps[posto] ?? 0), 0);
  const gira = (k: number) => p.vai(xs[(i + k + xs.length) % xs.length]!.id);
  const stato = b && fascia(b, unita, livello(ic.tensione[posto] ?? 0) >= 2);
  return (
    <div className="manda" data-posto={posto} data-come={stato?.come}>
      <div className="manda-posto">
        <button type="button" className="manda-tasto" data-azione="posto-prima" aria-label={t('manda.prima')} onClick={() => gira(-1)}><Icona di={ChevronLeft} /></button>
        <p role="status" key={posto}>
          <strong className="manda-nome">{nome}</strong>
          {!b && <small>{t('manda.chi')}</small>}
          <RigaRegola m={m} ic={ic} d={d} posto={posto} />
        </p>
        <button type="button" className="manda-tasto" data-azione="posto-dopo" aria-label={t('manda.dopo')} onClick={() => gira(1)}><Icona di={ChevronRight} /></button>
      </div>
      {stato && <p className={`manda-stato ${stato.come}`} data-pericolo={b.pericolo} data-regge={b.pericolo === 'calmo' ? undefined : b.regge ? 'si' : 'no'} role="status">{b.pericolo !== 'calmo' && <span className="manda-pericolo">{cosaSuccede(b)}</span>}<strong key={stato.testo}>{stato.testo}</strong></p>}
      <ul className="manda-unita">
        {Object.entries(disp).map(([r, n]) => {
          const libere = n - Object.values(d[r] ?? {}).reduce((a, x) => a + x, 0), qui = d[r]?.[posto] ?? 0, montate = ic.fisse?.[r]?.[posto] ?? 0, riposo = ic.riposo[r] ?? 0;
          const conti = [riposo ? `${riposo} ${t('manda.riposo')}` : '', montate ? `${montate} ${t('manda.montate')}` : ''].filter(Boolean).join(', ');
          return <CartaUnita key={r} r={r} dove={nome} qui={qui} libere={Math.max(0, libere)} sotto={[effettoQui(m, r, posto, t), conti].filter(Boolean).join(' · ')} meno={qui > 0 ? () => p.togli(r) : null} piu={libere > 0 && settoriConPosto(m, ic, d, r).includes(posto) ? () => p.metti(r) : null} />;
        })}
      </ul>
    </div>
  );
}

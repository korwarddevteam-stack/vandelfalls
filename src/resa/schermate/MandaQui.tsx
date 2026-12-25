// PO-187: si sceglie prima il posto, poi quante unità mandarci con «−» e «+». Il posto si cambia toccando la mappa o con le frecce.
// Prima si toccava un'unità e poi un punto della città: chi gioca non capiva che cosa era in mano. Solo nel 3D: la mappa piatta
// resta com'era. Rosso C187P01: torna il vassoio con l'unità in mano.
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { disponibili, settoriConPosto, type InCorso } from '../../logica/missione.ts';
import type { Disposizione, Missione } from '../../logica/tipi.ts';
import { t } from '../dati.ts';
import { Icona, iconaRisorsa } from '../icone.tsx';
import { Figura } from '../ritratti.tsx';
import { effettoQui } from '../serve.ts';
import { RigaRegola } from './Regola.tsx';

/** Una riga: chi è, che cosa fa qui, quante ce ne sono in questo posto. La usa anche la guida. */
export function RigaUnita(p: { r: string; sotto: string; /** quante ne hai ancora da mandare */ libere: number; qui: number; meno: (() => void) | null; piu: (() => void) | null; dove: string }) {
  const nome = t(`risorsa.${p.r}`);
  return (
    <li className={`manda-riga${p.qui ? ' messa' : ''}`} data-risorsa={p.r}>
      <span className="figura-serve"><Figura nome={p.r} di={iconaRisorsa(p.r)} /></span>
      <span className="manda-chi"><strong>{nome}</strong><small data-serve={p.r}>{p.sotto}</small></span>
      <strong className={`manda-libere${p.libere ? '' : ' finite'}`} data-libere={p.r} aria-label={`${t('manda.libere')} ${p.libere}`}>{p.libere}</strong>
      <button type="button" className="manda-tasto" data-togli={p.r} disabled={!p.meno} aria-label={`${t('manda.togli')}: ${nome}, ${p.dove}`} onClick={() => p.meno?.()}><Icona di={Minus} /></button>
      <strong className="manda-n" data-qui={p.r} aria-live="polite">{p.qui}</strong>
      <button type="button" className="manda-tasto piu" data-metti={p.r} disabled={!p.piu} aria-label={`${t('manda.metti')}: ${nome}, ${p.dove}`} onClick={() => p.piu?.()}><Icona di={Plus} /></button>
    </li>
  );
}

/** Che cosa dicono i due numeri: quante te ne restano, quante stanno qui. */
export const CapoRighe = () => <p className="manda-capo" aria-hidden="true"><span>{t('manda.libere')}</span><span>{t('manda.qui')}</span></p>;

export function MandaQui(p: { m: Missione; ic: InCorso; d: Disposizione; posto: string; vai: (s: string) => void; metti: (r: string) => void; togli: (r: string) => void }) {
  const { m, ic, d, posto } = p, xs = m.mappa.settori, i = xs.findIndex((s) => s.id === posto), disp = disponibili(m, ic), nome = t(`settore.${posto}`);
  const gira = (k: number) => p.vai(xs[(i + k + xs.length) % xs.length]!.id);
  return (
    <div className="manda" data-posto={posto}>
      <div className="manda-posto">
        <button type="button" className="manda-tasto" data-azione="posto-prima" aria-label={t('manda.prima')} onClick={() => gira(-1)}><Icona di={ChevronLeft} /></button>
        <p role="status"><small>{t('manda.chi')}</small><strong>{nome}</strong><RigaRegola m={m} ic={ic} d={d} posto={posto} /></p>
        <button type="button" className="manda-tasto" data-azione="posto-dopo" aria-label={t('manda.dopo')} onClick={() => gira(1)}><Icona di={ChevronRight} /></button>
      </div>
      <CapoRighe />
      <ul className="manda-unita">
        {Object.entries(disp).map(([r, n]) => {
          const libere = n - Object.values(d[r] ?? {}).reduce((a, x) => a + x, 0), qui = d[r]?.[posto] ?? 0, montate = ic.fisse?.[r]?.[posto] ?? 0, riposo = ic.riposo[r] ?? 0;
          const conti = [riposo ? `${riposo} ${t('manda.riposo')}` : '', montate ? `${montate} ${t('manda.montate')}` : ''].filter(Boolean).join(', ');
          return <RigaUnita key={r} r={r} dove={nome} qui={qui} libere={Math.max(0, libere)} sotto={[effettoQui(m, r, posto, t), conti].filter(Boolean).join(' · ')} meno={qui > 0 ? () => p.togli(r) : null} piu={libere > 0 && settoriConPosto(m, ic, d, r).includes(posto) ? () => p.metti(r) : null} />;
        })}
      </ul>
    </div>
  );
}

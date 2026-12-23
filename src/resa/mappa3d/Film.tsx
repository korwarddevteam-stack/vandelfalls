// Prova 3D (PO-171): il film. Un quadro alla volta sulla scena 3D, con la didascalia da fumetto; avanza col tocco (mai da solo:
// ognuno legge col suo tempo), «Salta» sempre in vista. Tasto indietro del telefono: il quadro prima.
import { ChevronRight, SkipForward } from 'lucide-react';
import type { ReactNode } from 'react';
import { t } from '../dati.ts';
import { Icona } from '../icone.tsx';
import { useIndietro } from '../indietro.ts';
import type { Quadro } from './regia.ts';

export function Film(p: { quadri: Quadro[]; i: number; vai: (i: number) => void; fine: () => void; ultimo: string; sopra?: string; /** in fondo all'ultimo quadro */ coda?: ReactNode }) {
  const q = p.quadri[p.i]!, n = p.quadri.length, avanti = () => (p.i < n - 1 ? p.vai(p.i + 1) : p.fine());
  useIndietro(p.i > 0 ? () => { p.vai(p.i - 1); return true; } : null);
  return (
    <div className="film-quadro" data-quadro={`${p.i + 1}/${n}`} onClick={avanti}>
      {n > 1 && <button type="button" className="palco-tasto film-salta" data-azione="salta-film" onClick={(e) => { e.stopPropagation(); p.fine(); }}><Icona di={SkipForward} />{t('regia.salta')}</button>}
      <div className="film-didascalia" key={p.i} role="status">
        {p.sopra && <span className="etichetta">{p.sopra}</span>}
        {q.titolo && <h2>{t(q.titolo)}</h2>}
        {q.testo && <p>{t(q.testo)}</p>}
        {q.sotto && <p className="tenue">{t(q.sotto)}</p>}
        {p.i === n - 1 && p.coda}
      </div>
      <button type="button" className="pulsante" data-azione="film-avanti" onClick={(e) => { e.stopPropagation(); avanti(); }}>{p.i < n - 1 ? t('regia.avanti') : t(p.ultimo)}<Icona di={ChevronRight} /></button>
    </div>
  );
}

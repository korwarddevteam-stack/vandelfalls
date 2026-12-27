// 3D (PO-173): gli episodi di una stagione sulla città vera. Ogni episodio è una bandierina col numero, piantata a terra: gira
// con la scena (Mappa3D la sposta, --px/--py). A camera ferma sta sulla griglia dei luoghi (missione.luogo): mai una sull'altra.
import { Check, Lock, Play } from 'lucide-react';
import { t } from '../dati.ts';
import type { Missione } from '../../logica/tipi.ts';
import type { StatoEpisodio } from '../episodi.ts';
import { Icona } from '../icone.tsx';
import { Stelle } from '../stelle.tsx';

import { spento } from '../../interruttori.ts';

export interface VoceCitta { m: Missione; stato: StatoEpisodio; stelle: number | null }
/** Episodio abbozzato (D-087): lo dice la scheda. Rosso C14B01: nessun segno. */
export const bozza = (m: Missione) => !!m.bozza && !spento('C14B01');

export function PuntiCitta(p: { voci: VoceCitta[]; scelto: string | null; scegli: (id: string) => void }) {
  return (
    <div className="punti3d" data-finestra data-segnaposto role="group" aria-label="Mappa di Vandel Falls">
      {p.voci.map((v, i) => {
        const l = v.m.luogo ?? { x: ((i + 1) * 100) / (p.voci.length + 1), y: 50 }, futuro = v.stato === 'futuro';
        return (
          <button key={v.m.id} type="button" className={`punto3d ${v.stato}${p.scelto === v.m.id ? ' acceso' : ''}`} data-episodio={v.m.id} data-stato={v.stato} data-punto={`${l.x},${l.y}`} disabled={futuro} aria-pressed={p.scelto === v.m.id} onClick={() => p.scegli(v.m.id)}
            aria-label={`Episodio ${v.m.episodio}: ${t(v.m.titolo)}${v.stelle !== null ? `, ${v.stelle} stelle su 3` : ''}${futuro ? ', non ancora disponibile' : ''}`}>
            <span className="punto3d-testa">{v.m.episodio}</span>
            {v.stelle !== null ? <Stelle n={v.stelle} piccole /> : <span className="punto3d-segno"><Icona di={futuro ? Lock : v.stato === 'superato' ? Check : Play} /></span>}
          </button>);
      })}
    </div>
  );
}

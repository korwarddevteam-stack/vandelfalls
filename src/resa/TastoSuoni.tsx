// Il tasto che accende e spegne i suoni (PO-175). PO-188: uno solo, sempre nell'angolo in alto a destra di ogni schermata 3D:
// prima sul telefono spariva sulla mappa intera e nei film. Spento si vede scuro e barrato. Rosso C188A01: nessun tasto.
import { Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { t } from './dati.ts';
import { Icona } from './icone.tsx';
import { accendiSuoni, suoniAccesi } from './suoni.ts';

export function TastoSuoni() {
  const [si, setSi] = useState(suoniAccesi);
  return (
    <button type="button" className="palco-tasto tasto-suoni" data-azione="suoni" aria-pressed={si} aria-label={t('regia.suoni')} onClick={() => { accendiSuoni(!si); setSi(!si); }}>
      <Icona di={si ? Volume2 : VolumeX} />
    </button>
  );
}

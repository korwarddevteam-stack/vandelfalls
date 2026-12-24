// Il tasto che accende e spegne i suoni (PO-175): sulla scena è solo un'icona, nel menu «Altro» porta anche la parola.
import { Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { t } from './dati.ts';
import { Icona } from './icone.tsx';
import { accendiSuoni, suoniAccesi } from './suoni.ts';

export function TastoSuoni(p: { largo?: boolean; /** sulla mappa intera c'è posto solo negli schermi larghi */ piu?: boolean }) {
  const [si, setSi] = useState(suoniAccesi);
  return (
    <button type="button" className={`palco-tasto${p.largo ? ' cambia-mappa' : p.piu ? ' solo-largo' : ''}`} data-azione="suoni" aria-pressed={si} aria-label={t('regia.suoni')} onClick={() => { accendiSuoni(!si); setSi(!si); }}>
      <Icona di={si ? Volume2 : VolumeX} />{p.largo && t('regia.suoni')}
    </button>
  );
}

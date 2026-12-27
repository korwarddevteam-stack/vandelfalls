// Schermo intero su computer (PO-178): solo dove il browser lo permette e la finestra è larga (stile-3d-largo.css).
import { Maximize, Minimize } from 'lucide-react';
import { useEffect, useState } from 'react';
import { t } from './dati.ts';
import { Icona } from './icone.tsx';

const conPagina = typeof document !== 'undefined'; // nei test la schermata si scrive senza pagina
const intero = () => conPagina && !!document.fullscreenElement;
export function cambiaSchermo() { if (!document.fullscreenEnabled) return; void (intero() ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { /* il browser ha detto no: resta com'è */ }); }

export function TastoSchermo(p: { largo?: boolean }) {
  const [si, setSi] = useState(intero);
  useEffect(() => { const f = () => setSi(intero()); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  if (!conPagina || !document.fullscreenEnabled) return null;
  return (
    <button type="button" className={`palco-tasto solo-largo${p.largo ? ' cambia-mappa' : ''}`} data-azione="schermo" aria-pressed={si} aria-label={t('regia.schermo')} onClick={cambiaSchermo}>
      <Icona di={si ? Minimize : Maximize} />{p.largo && t('regia.schermo')}
    </button>
  );
}

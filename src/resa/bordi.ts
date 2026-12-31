// PO-215: nell'app per iPhone la pagina arriva fin sotto l'orologio e la tacca, e la barra in alto finiva lì sotto. Qui si chiede a iOS quanto
// spazio lasciare (viewport-fit=cover accende env(safe-area-inset-*)); lo stile lo usa solo con data-bordi (token.css, stile-3d.css).
// Solo iPhone: nel browser la pagina sta già sotto le sue barre, e su Android ci pensa Capacitor (chiedere «cover» gli farebbe cambiare i margini).
import { Capacitor } from '@capacitor/core';
import { spento } from '../interruttori.ts';

export function preparaBordi() {
  if (Capacitor.getPlatform() !== 'ios' || spento('C215T01')) return;
  const m = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (m && !m.content.includes('viewport-fit')) m.content += ', viewport-fit=cover';
  document.documentElement.dataset.bordi = 'si';
}

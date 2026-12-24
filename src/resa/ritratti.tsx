// 3D (PO-173, D-295): dove c'erano icone piatte per unità e persone, una figura 3D. Qui solo il deposito delle immagini e il
// componente: le figure le disegna il motore (mappa3d/figure3d.ts). Senza 3D il deposito resta vuoto e si vede l'icona di prima.
import type { LucideIcon } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import type { EffettoMissione } from '../logica/tipi.ts';
import { Icona } from './icone.tsx';

const immagini = new Map<string, string>(), ascolta = new Set<() => void>();
export const mettiRitratto = (nome: string, src: string) => { immagini.set(nome, src); for (const f of ascolta) f(); };
export const haRitratto = (nome: string) => immagini.has(nome);

/** Persone diverse al telefono e negli uffici: la stessa fonte ha sempre la stessa faccia. */
export const VARIANTI = { telefono: 4, ufficio: 2 } as const;
const somma = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
export function figuraFonte(fonte: string, chi: string): string {
  if (/informatore|anonimo|qualcuno/.test(fonte)) return 'strada';
  const n = VARIANTI[chi as keyof typeof VARIANTI];
  return n ? `${chi}-${somma(fonte) % n}` : chi;
}

/** La figura 3D se c'è, con l'icona di riserva (lo stile sceglie: la figura si vede solo sopra la scena 3D). */
const useRitratto = (nome: string) => useSyncExternalStore((f) => { ascolta.add(f); return () => ascolta.delete(f); }, () => immagini.get(nome), () => undefined);
export function Figura(p: { nome: string; di: LucideIcon; /** appena compare muove la bocca, per il tempo di una frase */ parla?: boolean }) {
  const src = useRitratto(p.nome), voce = useRitratto(`${p.nome}+`);
  return <>{src && p.parla && voce && <img className="figura3d bocca" src={voce} alt="" aria-hidden="true" draggable={false} />}{src && <img className="figura3d" src={src} alt="" aria-hidden="true" draggable={false} data-figura={p.nome} />}<Icona di={p.di} /></>;
}

/** Che faccia fa il vice alla risposta: conta quello che cambia subito (la fiducia vale il doppio). */
export function facciaVice(effetti: readonly EffettoMissione[]): 'vice' | 'vice-bene' | 'vice-male' {
  const conto = effetti.reduce((a, e) => a + ('aggiungi' in e ? (e.aggiungi === 'credito' ? e.valore * 2 : 0) : 'tensione' in e || 'pressione' in e ? -e.valore : 0), 0);
  return conto > 0 ? 'vice-bene' : conto < 0 ? 'vice-male' : 'vice';
}

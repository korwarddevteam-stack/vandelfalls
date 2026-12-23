// 3D (PO-173, D-295): dove c'erano icone piatte per unità e persone, una figura 3D. Qui solo il deposito delle immagini e il
// componente: le figure le disegna il motore (mappa3d/figure3d.ts). Senza 3D il deposito resta vuoto e si vede l'icona di prima.
import type { LucideIcon } from 'lucide-react';
import { useSyncExternalStore } from 'react';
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
export function Figura(p: { nome: string; di: LucideIcon }) {
  const src = useSyncExternalStore((f) => { ascolta.add(f); return () => ascolta.delete(f); }, () => immagini.get(p.nome), () => undefined);
  return <>{src && <img className="figura3d" src={src} alt="" aria-hidden="true" draggable={false} data-figura={p.nome} />}<Icona di={p.di} /></>;
}

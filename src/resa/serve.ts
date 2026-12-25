// PO-182 (sostituisce D-116/PO-099): a cosa serve un'unità, detto appena la si tocca e nell'aiuto. Si legge dai dati della missione
// (efficacia per tipo di settore, eventi che dimezza) e dice il tipo di posto, mai il settore: chi gioca sceglie ancora dove andare.
// Rosso C182U01: niente, come da 0.14.0.
import { spento } from '../interruttori.ts';
import type { Missione } from '../logica/tipi.ts';

const elenco = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} e ${xs.at(-1)}` : xs[0] ?? '');

export function aCosaServe(m: Missione, r: string, t: (k: string) => string): string {
  const ris = m.mappa.risorse[r];
  if (!ris || spento('C182U01')) return '';
  if (ris.dimezza?.length) return `Dimezza ${elenco(ris.dimezza.map((e) => t(`dimezza.${e}`)))} dove lo mandi. Affiancagli altre unità.`;
  const tipi = [...new Set(m.mappa.settori.map((s) => s.tipo))], vale = (x: string) => ris.efficacia[x] ?? 0;
  const max = Math.max(0, ...tipi.map(vale)), dove = (f: (v: number) => boolean) => tipi.filter((x) => f(vale(x)));
  if (!max) return '';
  const altri = dove((v) => v > 0 && v < max), niente = dove((v) => v === 0);
  if (!altri.length && !niente.length) return 'Valgono uguale ovunque.';
  const forti = `Forti ${elenco(dove((v) => v === max).map((x) => t(`posto.${x}`)))}`;
  const resto = altri.length ? (altri.every((x) => vale(x) * 2 === max) ? 'altrove valgono la metà' : 'altrove valgono meno') : '';
  return `${[forti, resto, niente.length ? `non servono ${elenco(niente.map((x) => t(`posto.${x}`)))}` : ''].filter(Boolean).join('; ')}.`;
}

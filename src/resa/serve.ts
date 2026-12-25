// PO-182 (sostituisce D-116/PO-099): a cosa serve un'unità, detto appena la si tocca e nell'aiuto. Si legge dai dati della missione
// (efficacia per tipo di settore, eventi che dimezza) e dice il tipo di posto, mai il settore: chi gioca sceglie ancora dove andare.
// Rosso C182U01: niente, come da 0.14.0.
import { spento } from '../interruttori.ts';
import type { Missione } from '../logica/tipi.ts';

const elenco = (xs: string[], e = 'e') => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} ${e} ${xs.at(-1)}` : xs[0] ?? '');

/** Che cosa fa l'unità, dove mandarla, che cosa non fa: tre frasi corte (PO-185). */
export function aCosaServe(m: Missione, r: string, t: (k: string) => string): string {
  const ris = m.mappa.risorse[r];
  if (!ris || spento('C182U01')) return '';
  // PO-186: la municipale tiene la strada come una squadra e in più dimezza: sulle auto in sosta basta da sola
  if (r === 'municipale' && ris.dimezza?.length) return `In strada vale come una squadra, e dimezza il peso ${elenco(ris.dimezza.map((e) => t(`dimezza_di.${e}`)))}. Altrove non serve.`;
  if (ris.dimezza?.length) return r === 'cinofili' ? `Dove c'è ${elenco(ris.dimezza.map((e) => t(`dimezza.${e}`)), 'o')}, ne dimezzano il peso. Da soli non bastano: affianca squadre o steward.` // PO-184
    : `Dove c'è ${elenco(ris.dimezza.map((e) => t(`dimezza.${e}`)), 'o')}, ne dimezza il peso. Da solo non basta: affiancagli squadre o steward.`;
  if (ris.raffredda) return 'Se il settore regge, a fine ondata lì la tensione va a zero. Da solo non basta: affiancagli squadre o steward.'; // PO-183
  const tipi = [...new Set(m.mappa.settori.map((s) => s.tipo))], vale = (x: string) => ris.efficacia[x] ?? 0;
  const max = Math.max(0, ...tipi.map(vale)), dove = (f: (v: number) => boolean) => tipi.filter((x) => f(vale(x)));
  if (!max) return '';
  const altri = dove((v) => v > 0 && v < max), niente = dove((v) => v === 0);
  if (!altri.length && !niente.length) return 'Tengono calmo un settore. Valgono uguale ovunque.';
  const doppio = altri.length && altri.every((x) => vale(x) * 2 <= max) ? (spento('C185D01') ? 'Valgono il doppio' : 'Valgono il doppio (×2)') : 'Valgono di più';
  const no = niente.length ? ` Non servono ${elenco(niente.map((x) => t(`posto.${x}`)))}.` : '';
  return `Tengono calmo un settore. ${doppio} ${elenco(dove((v) => v === max).map((x) => t(`posto.${x}`)))}.${no}`;
}

/** PO-185: i settori dove l'unità in mano vale il doppio: sulla mappa portano «×2». Dice quanto vale l'unità, non dove arriva il
 *  pericolo: la scelta resta a chi gioca. Rosso C185D01: nessun segno. */
export function valeDoppio(m: Missione, r: string | null | undefined): string[] {
  const ris = r ? m.mappa.risorse[r] : undefined; if (!ris || spento('C185D01')) return [];
  const vale = (s: { tipo: string }) => ris.efficacia[s.tipo] ?? 0, max = Math.max(0, ...m.mappa.settori.map(vale)), altri = m.mappa.settori.map(vale).filter((v) => v > 0 && v < max);
  return altri.length && altri.every((v) => v * 2 <= max) ? m.mappa.settori.filter((s) => vale(s) === max).map((s) => s.id) : [];
}

/** PO-187: che effetto ha l'unità nel posto scelto, in poche parole. */
export function effettoQui(m: Missione, r: string, settore: string, t: (k: string) => string): string {
  const ris = m.mappa.risorse[r], s = m.mappa.settori.find((x) => x.id === settore); if (!ris || !s) return '';
  const vale = ris.efficacia[s.tipo] ?? 0, tiene = vale ? t(vale >= 4 ? 'manda.quadruplo' : vale >= 2 ? 'manda.doppio' : 'manda.normale') : '';
  if (ris.raffredda) return t('manda.raffredda');
  // la municipale dimezza solo dove tiene (in strada), il mediatore e i cinofili ovunque capiti l'evento
  if (ris.dimezza?.length && (vale || !Object.keys(ris.efficacia).length)) return [tiene, `${t(tiene ? 'manda.e_dimezza' : 'manda.dimezza')} ${elenco(ris.dimezza.map((e) => t(r === 'municipale' ? `manda.${e}` : `dimezza.${e}`)))}`].filter(Boolean).join(', ');
  return tiene || t('manda.niente');
}

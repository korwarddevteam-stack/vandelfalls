// Prova 3D (PO-171, D-290): il copione degli episodi. Per ogni chiamata dice che cosa si vede nel suo settore e che cosa resta dopo
// ogni risposta, con le parole del vocabolario (comparse.ts). Una riga per chiamata:
//   chiamata: cose  >  risposta: cose; risposta: cose
// Dopo una risposta: vuoto = il fatto sparisce, «=» = resta com'è, «+ cose» = resta e si aggiunge, altrimenti si sostituisce.
// «cosa@settore» la mette in un altro settore. Funzioni pure: tutto si ricava dalle scelte salvate.
import type { InCorso } from '../../logica/missione.ts';
import type { Missione } from '../../logica/tipi.ts';
import type { Cose } from './comparse.ts';
import { STAGIONE_1 } from './copione-s1.ts';
import { STAGIONE_2 } from './copione-s2.ts';
import { STAGIONE_3 } from './copione-s3.ts';

export interface Battuta { prima: string; dopo: Record<string, string> }
export type Copione = Record<string, Battuta>;
export function leggiCopione(testo: string): Copione {
  const out: Copione = {};
  for (const riga of testo.split('\n')) {
    const m = /^\s*(\w+):([^>]*)>(.*)$/.exec(riga); if (!m) { if (riga.trim()) throw new Error(`copione illeggibile: ${riga}`); continue; }
    out[m[1]!] = { prima: m[2]!.trim(), dopo: Object.fromEntries(m[3]!.split(';').map((x) => { const i = x.indexOf(':'); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; })) };
  }
  return out;
}
const TESTI: Record<string, string> = { ...STAGIONE_1, ...STAGIONE_2, ...STAGIONE_3 }, letti = new Map<string, Copione>();
export const copioneDi = (ep: string): Copione => { let c = letti.get(ep); if (!c) { c = leggiCopione(TESTI[ep] ?? ''); letti.set(ep, c); } return c; };
/** Le varianti (D-241) raccontano lo stesso fatto: «fumogeni_v» vale «fumogeni». */
export const battutaDi = (ep: string, id: string): Battuta | undefined => { const c = copioneDi(ep); return c[id] ?? c[id.replace(/_v$/, '')]; };

const settoreDi = (m: Missione, ondata: number, id: string) => m.ondate[ondata - 1]?.chiamate?.find((c) => c.id === id)?.settore;
/** Le cose in scena: quelle lasciate dalle risposte di questa ondata, più il fatto della chiamata aperta. Per settore vale l'ultimo fatto. */
export function coseDi(m: Missione, ic: Pick<InCorso, 'ondata' | 'scelte'> | null, aperta?: { id: string; settore?: string | undefined }): Cose {
  const cose: Cose = {};
  const metti = (parole: string, settore: string | undefined, svuota: boolean) => {
    if (svuota && settore) cose[settore] = [];
    for (const x of parole.split(/\s+/).filter(Boolean)) { const [cosa = '', altrove] = x.split('@'), s = altrove ?? settore; if (s) (cose[s] ??= []).push(cosa); }
  };
  for (const x of ic?.scelte ?? []) {
    const b = x.ondata === ic!.ondata ? battutaDi(m.id, x.chiamata) : undefined; if (!b) continue;
    const s = settoreDi(m, x.ondata, x.chiamata), d = b.dopo[x.opzione] ?? '=';
    if (d === '=' || d.startsWith('+')) { metti(b.prima, s, true); metti(d.slice(1), s, false); } else metti(d, s, true);
  }
  if (aperta) metti(battutaDi(m.id, aperta.id)?.prima ?? '', aperta.settore, true);
  return cose;
}
/** Una chiamata senza settore si guarda dove il copione mette il fatto; dopo la risposta, dove ne mette il seguito. */
export function doveGuardare(ep: string, chiamata: string, risposta?: string): string {
  const b = battutaDi(ep, chiamata), dove = (x?: string) => /@(\w+)/.exec(x ?? '')?.[1];
  return dove(risposta && b?.dopo[risposta]) ?? dove(b?.prima) ?? 'stadio';
}

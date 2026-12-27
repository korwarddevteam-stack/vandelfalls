// PO-199 (D-324): meno schermate prima di schierare, da 11 a 8 (9 nelle serate con una regola). In sala le battute di Malvasi stanno in una carta sola; nel
// briefing le fonti arrivano a due per carta e si accendono i posti di tutte e due. Rosso __NO_C199C01: una per carta, com'era.
import { spento } from '../../interruttori.ts';
import type { Missione } from '../../logica/tipi.ts';

export const FONTI_PER_CARTA = 2;
export const insieme = (): boolean => !spento('C199C01');
const quante = () => (insieme() ? FONTI_PER_CARTA : 1);

/** Le fonti divise in carte, nell'ordine in cui arrivano. */
export function carteFonti<T>(fonti: readonly T[]): T[][] {
  const q = quante(), carte: T[][] = [];
  for (let i = 0; i < fonti.length; i += q) carte.push(fonti.slice(i, i + q));
  return carte;
}
/** La regola della serata (PO-192) ha la sua carta: sotto due fonti la pagina scorreva di 66-107 px a 360 e 375 (e04, e11, e35). */
export const regolaAParte = (m: Pick<Missione, 'regola'>): boolean => insieme() && !!m.regola && !spento('C192V01');
/** Quante fonti si sono sentite quando si vede la carta i (da 0); la carta della regola conta come una in più. */
export const sentiteAlla = (i: number, totale: number): number => Math.min(totale, (i + 1) * quante());
/** La carta in cui sta l'ultima fonte sentita. */
export const cartaDi = (sentite: number): number => Math.max(0, Math.ceil(sentite / quante()) - 1);
/** I posti da accendere: quelli delle fonti della carta aperta, senza ripetizioni. */
export const postiDi = (fonti: readonly { settore?: string | undefined }[], sentite: number): string[] =>
  [...new Set((carteFonti(fonti)[cartaDi(sentite)] ?? []).flatMap((f) => (f.settore ? [f.settore] : [])))];

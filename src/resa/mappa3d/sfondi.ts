// 3D (PO-173): che cosa si vede dietro le schermate fuori dagli episodi: schermata iniziale, inizio di una partita, città, epilogo.
// Funzioni pure: schermata → inquadratura, ora, chi c'è in sala.
import type { TonoEsito, TonoOndata } from '../espressioni.ts';
import type { Umore } from './personaggi.ts';
import type { Quadro, Vista3D } from './regia.ts';

/** Il giro della schermata iniziale: lo stadio, la sala operativa, la città; poi da capo. */
export const GIRO_HOME = ['stadio', 'sala', 'citta', 'sala_larga'] as const;
export const PASSO_HOME = 7000; // millisecondi per inquadratura (solo resa)

export type Sfondo = 'titolo' | 'crediti' | 'privacy' | 'conferma' | 'genere' | 'citta' | 'serata' | 'carriera';
export const SFONDI: readonly string[] = ['titolo', 'crediti', 'privacy', 'conferma', 'genere', 'citta', 'serata', 'carriera'] satisfies Sfondo[];

export function sfondoDi(schermata: Sfondo, chi: 'm' | 'f', giro: number): Vista3D {
  const base: Vista3D = { ondata: 2, storia: null, ripresa: 'stadio', film: true, chi };
  if (schermata === 'citta') return { ...base, ondata: 1, ripresa: 'panorama', gira: true };
  if (schermata === 'genere') return { ...base, ripresa: 'sala', chi: 'scelta', umore: 'fiero' };
  if (schermata === 'serata') return { ...base, ripresa: 'stadio', festa: true };
  if (schermata === 'carriera') return { ...base, ripresa: 'sala', umore: 'fiero', umoreVice: 'fiero', parla: true };
  if (schermata === 'conferma') return { ...base, ripresa: 'sala_vice', umore: 'teso' };
  if (schermata === 'titolo') return { ...base, ripresa: GIRO_HOME[giro % GIRO_HOME.length]!, festa: true, parla: true };
  return { ...base, ripresa: 'citta' };
}

/** Come stanno chi gioca e il vice a fine ondata e al verbale (PO-059: il vice resta calmo finché può). */
export const UMORI_ONDATA: Record<TonoOndata, { umore: Umore; umoreVice: Umore }> = { calmo: { umore: 'fiero', umoreVice: 'fiero' }, teso: { umore: 'teso', umoreVice: 'calmo' }, critico: { umore: 'teso', umoreVice: 'teso' } };
export const UMORI_ESITO: Record<TonoEsito, { umore: Umore; umoreVice: Umore }> = { bene: { umore: 'fiero', umoreVice: 'fiero' }, medio: { umore: 'calmo', umoreVice: 'fiero' }, male: { umore: 'teso', umoreVice: 'calmo' }, fallita: { umore: 'sconfitto', umoreVice: 'sconfitto' } };

/** Il finale: un filo della partita per quadro, coi testi già approvati («finale.X», «finale.X.valore»); per ultimo il bar. */
const DOVE: Record<string, string> = { fabbro: 'fonderie', testimone: 'stadio', busta: 'sala', talpa: 'sala_vice', fascicolo: 'sala_larga', carte: 'citta' };
export function quadriFinale(fili: { tavola: string; valore: string; riga?: { id: string; valore: string } | undefined }[], carriera: string | null): Quadro[] {
  return [...fili.map((f) => ({ ripresa: DOVE[f.tavola] ?? 'citta', titolo: `finale.${f.tavola}`, testo: `finale.${f.tavola}.${f.valore}`, ...(f.riga ? { sotto: `epilogo.${f.riga.id}.${f.riga.valore}` } : {}) })),
    { ripresa: 'bar', titolo: 'finale.bar', testo: `finale.bar.${carriera ?? 'ignota'}` }];
}

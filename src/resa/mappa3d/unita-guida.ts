// PO-182: «Chi mandi dove», il passo animato della guida. Quattro scene sulla città dell'episodio 1, ognuna in due tempi: il settore teso,
// poi che cosa cambia quando arriva l'unità giusta (o nessuno). Puro: dal conto dei tempi allo stato da mostrare. I conti sono quelli del
// gioco (tests/serve-po182 li rifà col motore sui dati di e01).
import type { Disposizione } from '../../logica/tipi.ts';

export const DURATA_SCENA = 2800; // ms per tempo: il testo si legge in due tempi
interface Scena { id: 'squadre' | 'steward' | 'mediatore' | 'rosso'; settore: string; manda: Record<string, number>; prima: number; dopo: number }
export const SCENE_UNITA: readonly Scena[] = [
  { id: 'squadre', settore: 'strada_cinderwick', manda: { squadre: 2 }, prima: 6, dopo: 2 },
  { id: 'steward', settore: 'curva_cinderwick', manda: { steward: 2 }, prima: 6, dopo: 2 },
  { id: 'mediatore', settore: 'strada_cinderwick', manda: { mediatore: 1, steward: 2 }, prima: 6, dopo: 2 },
  { id: 'rosso', settore: 'piazzale', manda: {}, prima: 4, dopo: 9 },
];
export const inizioScena = (i: number) => i * 2;
export function statoScena(tempo: number) {
  const n = tempo % (SCENE_UNITA.length * 2), i = Math.floor(n / 2), x = SCENE_UNITA[i]!, dopo = n % 2 === 1;
  const presenze: Disposizione | null = dopo && Object.keys(x.manda).length ? Object.fromEntries(Object.entries(x.manda).map(([r, q]) => [r, { [x.settore]: q }])) : null;
  const tensione: Record<string, number> = { curva_cinderwick: 1, curva_larkspire: 1, piazzale: 1, strada_cinderwick: 1, strada_larkspire: 1, [x.settore]: dopo ? x.dopo : x.prima };
  return { i, settore: x.settore, dopo, presenze, tensione };
}

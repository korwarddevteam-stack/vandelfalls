// PO-192: la regola della serata. Alcuni episodi hanno una regola in più, legata alla loro storia, che cambia come conviene
// schierare. Sta nei dati (missione.regola), una sola per episodio; senza regola l'episodio si gioca come sempre. Pura.
// - fragile: nel settore ci sono famiglie; se resta scoperto, lì la tensione sale del doppio. Rosso __NO_C192F01.
// - contagio: due settori legati; se a fine ondata uno resta scoperto, si scalda anche l'altro. Rosso __NO_C192C01.
// - talpa: se un settore ha le stesse unità dell'ondata prima, lì arriva più gente. Rosso __NO_C192T01.
// - massimo: non più di tante unità per settore. Rosso __NO_C192M01.
import { spento } from '../interruttori.ts';
import type { Disposizione, Missione, Regola } from './tipi.ts';

const ROSSI: Record<Regola['tipo'], string> = { fragile: 'C192F01', contagio: 'C192C01', talpa: 'C192T01', massimo: 'C192M01' };

export function regolaDi<T extends Regola['tipo']>(m: Missione, tipo: T): Extract<Regola, { tipo: T }> | null {
  return m.regola?.tipo === tipo && !spento(ROSSI[tipo]) ? (m.regola as Extract<Regola, { tipo: T }>) : null;
}

/** Quanto pesa ogni punto di pressione scoperta sulla tensione del settore. */
export const pesoScoperto = (m: Missione, settore: string): number => (regolaDi(m, 'fragile')?.settore === settore ? 2 : 1);

const unitaIn = (d: Disposizione | null | undefined, settore: string): string =>
  Object.entries(d ?? {}).map(([r, ps]) => `${r}:${ps[settore] ?? 0}`).filter((x) => !x.endsWith(':0')).sort().join();

/** Talpa: nel settore ci sono esattamente le unità dell'ondata prima (vuoto non conta: lì la talpa non ha niente da dire). */
export function ripetuto(m: Missione, ultima: Disposizione | null | undefined, d: Disposizione, settore: string): boolean {
  if (!regolaDi(m, 'talpa')) return false;
  const ora = unitaIn(d, settore);
  return ora !== '' && ora === unitaIn(ultima, settore);
}
export const pressioneTalpa = (m: Missione, ultima: Disposizione | undefined, d: Disposizione, settore: string): number =>
  (ripetuto(m, ultima, d, settore) ? regolaDi(m, 'talpa')!.valore : 0);

/** Contagio: per ogni settore scaldato, il settore legato rimasto scoperto. */
export function contagiati(m: Missione, scoperto: Record<string, number>): Record<string, string> {
  const c = regolaDi(m, 'contagio');
  if (!c) return {};
  const [a, b] = c.settori;
  return { ...((scoperto[a] ?? 0) > 0 ? { [b]: a } : {}), ...((scoperto[b] ?? 0) > 0 ? { [a]: b } : {}) };
}

/** Quante unità (di ogni risorsa) ci sono nel settore. */
export const quanteIn = (d: Disposizione, settore: string): number => Object.values(d).reduce((t, ps) => t + (ps[settore] ?? 0), 0);
/** Il settore ha già il massimo di unità della serata: non ne entrano altre. */
export function pieno(m: Missione, d: Disposizione, settore: string): boolean {
  const x = regolaDi(m, 'massimo');
  return !!x && quanteIn(d, settore) >= x.unita;
}

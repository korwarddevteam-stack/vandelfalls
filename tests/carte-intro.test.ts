// PO-199 (D-324): intro più corta. Prima di schierare al massimo 8 schermate (9 se la serata ha una regola), e01 la prima volta che si gioca compreso.
// E le risposte restano brevi. Rosso __NO_C199C01: una battuta e una fonte per carta, 4 e 4.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import type { Missione } from '../src/logica/tipi.ts';
import { aperturaDi, staccoDi } from '../src/resa/mappa3d/regia.ts';
import { Briefing } from '../src/resa/schermate/Briefing.tsx';
import { cartaDi, postiDi, regolaAParte, sentiteAlla } from '../src/resa/schermate/carte.ts';
import { Sala } from '../src/resa/schermate/Sala.tsx';
import { leggiDati } from '../tools/dati-disco.mjs';

const d = leggiDati() as Record<string, unknown>, g = globalThis as Record<string, unknown>, niente = () => {};
const ms = Object.keys(d).filter((k) => /^missioni\/e\d+\.json$/.test(k)).sort().map((k) => d[k] as Missione);
const carte = (html: string) => Number(/data-passo="\d+\/(\d+)"/.exec(html)?.[1]);
/** e01 ha un film più lungo: la prima volta la sala è in una carta sola («breve», PO-181). */
const sala = (m: Missione, breve = m.id === 'e01') => renderToStaticMarkup(createElement(Sala, { m, avanti: niente, obiettivi: 'obiettivi', breve }));
const briefing = (m: Missione, visti: number) => renderToStaticMarkup(createElement(Briefing, { m, visti, vai: niente, inizia: niente }));
const schermate = (m: Missione) => aperturaDi(m).length + carte(sala(m)) + carte(briefing(m, 1)) + staccoDi(m, 1).length;
/** Si va avanti fino in fondo: le fonti sentite a ogni carta. */
const giro = (m: Missione) => { const n = m.briefing.length + (regolaAParte(m) ? 1 : 0), out = [sentiteAlla(0, n)]; while (out.at(-1)! < n && out.length < 9) out.push(sentiteAlla(cartaDi(out.at(-1)!) + 1, n)); return out; };
afterEach(() => { delete g.__NO_C199C01; });

describe('PO-199: meno schermate prima di schierare', () => {
  it('verde: al massimo 8 in ogni episodio, 9 con la regola della serata', () => { expect(ms.length).toBe(36); expect(ms.filter((m) => m.regola).length).toBe(9); expect(ms.filter((m) => !(schermate(m) <= (m.regola ? 9 : 8))).map((m) => `${m.id}: ${schermate(m)}`)).toEqual([]); });
  it('rosso C199C01: tre in più in ogni episodio (due in e01, dove la sala era già breve, e con la regola, che stava sotto l\'ultima fonte)', () => { const ora = ms.map(schermate); g.__NO_C199C01 = true; expect(ms.map(schermate)).toEqual(ora.map((x, i) => x + (ms[i]!.id === 'e01' || ms[i]!.regola ? 2 : 3))); });
  it('nessuna fonte si perde: tutte nella pagina, e la carta aperta accende i posti delle sue', () => {
    for (const m of ms) {
      const html = briefing(m, 1), n = m.briefing.length; for (let i = 1; i <= n; i++) expect(html.split(`data-messaggio="fonte-${i}"`).length, m.id).toBe(2);
      expect(giro(m), m.id).toEqual(m.regola ? [2, 4, 5] : [2, 4]); expect(new Set(giro(m).flatMap((v) => postiDi(m.briefing, v)))).toEqual(new Set(m.briefing.flatMap((b) => (b.settore ? [b.settore] : []))));
    }
  });
  it('tornando indietro si rilegge la carta di prima', () => { expect(cartaDi(4)).toBe(1); expect(cartaDi(sentiteAlla(0, 4))).toBe(0); });
});

/** La risposta dopo una scelta: il testo di prima del 27/12/2026 arrivava a 136 caratteri. */
const RISPOSTA_MAX = 80;
const lunghe = (dati: Record<string, unknown>) => Object.entries(dati).filter(([f]) => /^testi\/it\/(imp_)?e\d+\.json$/.test(f)).flatMap(([, x]) => Object.entries(x as Record<string, string>)).filter(([k, v]) => /\.r(@f)?$/.test(k) && v.length > RISPOSTA_MAX).map(([k, v]) => `${k} ${v.length}`);
describe('PO-199: risposte brevi', () => {
  it(`ogni risposta ≤ ${RISPOSTA_MAX} caratteri`, () => { expect(lunghe(d)).toEqual([]); });
  it('braccio rosso: una risposta lunga viene segnalata', () => { expect(lunghe({ 'testi/it/e01.json': { 'e01.op.x.r': 'x'.repeat(81) } })).toEqual(['e01.op.x.r 81']); });
});

// PO-192: la regola della serata (src/logica/regole.ts), una per episodio nei dati. Ogni regola ha il suo rosso.
import { afterEach, describe, expect, it } from 'vitest';
import { leggiDati } from '../tools/dati-disco.mjs';
import { STRATEGIE } from '../src/logica/bot.ts';
import { creaCaso } from '../src/logica/caso.ts';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { chiudiOndata, controllaDisposizione, giocaMissione, iniziaMissione } from '../src/logica/missione.ts';
import { quanteIn } from '../src/logica/regole.ts';
import type { Dichiarazione, Disposizione, Evento, Missione, Regola } from '../src/logica/tipi.ts';

const dati = leggiDati() as Record<string, unknown>, missioni = Object.entries(dati).filter(([k]) => k.startsWith('missioni/')).map(([, m]) => m as Missione);
const dich = new Map((dati['stato.json'] as { variabili: Dichiarazione[] }).variabili.map((x) => [x.id, x]));
const g = globalThis as Record<string, unknown>;
afterEach(() => { for (const k of ['F', 'C', 'T', 'M']) delete g[`__NO_C192${k}01`]; });
const e01 = missioni.find((m) => m.id === 'e01')!, [A, B] = ['curva_cinderwick', 'curva_larkspire'];
/** Un'ondata sola di e01 con una regola e una pressione di 4 in A: il rapporto. */
const gioca = (regola: Regola | undefined, d: Disposizione, ultima?: Disposizione) => {
  const eventi: Evento[] = [{ id: 'x', tipo: 'curva', settore: A!, pressione: 4 }];
  const { regola: _, ...resto } = e01, m: Missione = { ...resto, ...(regola ? { regola } : {}), ondate: [{ ...e01.ondate[0]!, chiamate: [], eventi }] };
  return chiudiOndata(m, { ...iniziaMissione(m, variabiliIniziali(dich.values()), dich), disposizione: d, ...(ultima ? { ultima } : {}) }, dich).rapporti[0]!;
};
const uno = { squadre: { [A!]: 1 } }, tre = { squadre: { [A!]: 4 } };

describe('regole della serata (PO-192)', () => {
  it('fragile: il settore scoperto si scalda il doppio, coperto no', () => {
    const r: Regola = { testi: 'regola.mercato', tipo: 'fragile', settore: A! };
    expect(gioca(undefined, uno).tensione[A!]).toBe(3); expect(gioca(r, uno).tensione[A!]).toBe(6); expect(gioca(r, tre).tensione[A!]).toBe(0);
    g.__NO_C192F01 = true; expect(gioca(r, uno).tensione[A!]).toBe(3);
  });
  it('contagio: il settore scoperto scalda quello legato, anche se coperto, e il rapporto dice da chi', () => {
    const r: Regola = { testi: 'regola.fazioni', tipo: 'contagio', settori: [A!, B!], valore: 2 }, d = { squadre: { [A!]: 1, [B!]: 2 } };
    expect(gioca(undefined, d).tensione[B!]).toBe(0);
    const x = gioca(r, d); expect(x.tensione[B!]).toBe(2); expect(x.contagio).toEqual({ [B!]: A }); expect(x.picco![B!]).toBe(2);
    expect(gioca(r, tre).contagio).toBeUndefined();
    g.__NO_C192C01 = true; expect(gioca(r, d).tensione[B!]).toBe(0);
  });
  it('talpa: le stesse unità dell\'ondata prima attirano più gente; cambiarne una basta', () => {
    const r: Regola = { testi: 'regola.talpa', tipo: 'talpa', valore: 2 };
    expect(gioca(r, uno).tensione[A!]).toBe(3); // prima ondata: niente da studiare
    const x = gioca(r, uno, uno); expect(x.tensione[A!]).toBe(5); expect(x.causa![A!]!.eventi).toContain('talpa');
    expect(gioca(r, uno, { steward: { [A!]: 1 } }).tensione[A!]).toBe(3);
    expect(gioca(r, {}, {}).tensione[A!]).toBe(4); // vuoto due volte: conta solo la pressione
    g.__NO_C192T01 = true; expect(gioca(r, uno, uno).tensione[A!]).toBe(3);
  });
  it('massimo: oltre il massimo per posto lo schieramento non è valido', () => {
    const m: Missione = { ...e01, regola: { testi: 'regola.notte', tipo: 'massimo', unita: 3 } }, s = iniziaMissione(m, variabiliIniziali(dich.values()), dich);
    expect(controllaDisposizione(m, s, { squadre: { [A!]: 2 }, steward: { [A!]: 1 } })).toEqual([]);
    expect(controllaDisposizione(m, s, { squadre: { [A!]: 2 }, steward: { [A!]: 2 } }).join()).toContain('al massimo 3');
    g.__NO_C192M01 = true; expect(controllaDisposizione(m, s, tre)).toEqual([]);
  });
  it('le righe sopra le unità stanno in una riga a 360 px: al massimo 35 caratteri, così i pulsanti non si spostano', () => {
    const testi = Object.assign({}, ...Object.entries(dati).filter(([k]) => k.startsWith('testi/it/')).map(([, x]) => x)) as Record<string, string>;
    const righe = missioni.flatMap((m) => (m.regola ? [testi[`${m.regola.testi}.breve`]!, ...(m.regola.tipo === 'contagio' ? m.regola.settori.map((x) => `${testi['regola.qui.contagio']} ${testi[`settore.${x}`]}`) : [])] : []));
    expect([...righe, ...['fragile', 'talpa', 'massimo'].map((x) => testi[`regola.qui.${x}`]!)].filter((x) => x.length > 35)).toEqual([]);
  });
  it('ogni bot finisce gli episodi con una regola senza mai violarla', () => {
    const con = missioni.filter((m) => m.regola); expect(con.map((m) => m.id)).toEqual(['e04', 'e11', 'e15', 'e19', 'e21', 'e25', 'e26', 'e33', 'e35']);
    for (const m of con) for (const [nome, f] of Object.entries(STRATEGIE)) {
      const gio = f(creaCaso(`${m.id}:${nome}`), dich);
      expect(() => giocaMissione(m, variabiliIniziali(dich.values()), dich, { ...gio, schiera: (x, s) => {
        const d = gio.schiera(x, s); if (m.regola!.tipo === 'massimo') for (const k of m.mappa.settori) expect(quanteIn(d, k.id)).toBeLessThanOrEqual(m.regola!.unita); return d;
      } }, 7)).not.toThrow();
    }
  });
});

// PO-178 pacchetto C (D-302): serata a sorpresa e obiettivi.
import { describe, expect, it } from 'vitest';
import { attenta, casuale } from '../src/logica/bot.ts';
import { creaCaso } from '../src/logica/caso.ts';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { chiamateAperte, chiudiOndata, giocaMissione, rispondi, schiera, type InCorso } from '../src/logica/missione.ts';
import { obiettiviPresi, ondateCoperte, ripartito, unisciObiettivi, unitaImpegnate, type TabellaObiettivi } from '../src/logica/obiettivi.ts';
import tabella from '../src/logica/obiettivi.json';
import { semeDa } from '../src/logica/partita.ts';
import { iniziaTappa, puntiOndata, segnaSerata, serataDi, TAPPE, totale } from '../src/logica/serata.ts';
import { apriTappa, chiudiTappa } from '../src/resa/serata-app.ts';
import { dichiarate, missione, missioni } from '../src/resa/dati.ts';
import { migra, SAVE_VERSION, type Salvataggio } from '../src/salvataggi/salvataggio.ts';

const iniziali = variabiliIniziali(dichiarate.values()), bot = attenta(creaCaso(1), dichiarate);
const giocaOndata = (ic: InCorso): InCorso => {
  const m = missione(ic.missione); let s = schiera(m, ic, bot.schiera(m, ic)), n = 0;
  for (let c = chiamateAperte(m, s)[0]; c; c = chiamateAperte(m, s)[0]) { s = rispondi(m, s, c.id, bot.scegli(m, s, c), dichiarate); n++; }
  expect(n).toBeGreaterThanOrEqual(3); // mai un'ondata vuota
  return chiudiOndata(m, s, dichiarate);
};
const base = (): Salvataggio => ({ save_version: SAVE_VERSION, game_version: '0', seme: 5, caso: 5, variabili: iniziali, missioni_concluse: missioni.map((m) => m.id), genere: 'm', in_corso: null, rapporto_aperto: null,
  episodi: Object.fromEntries(missioni.map((m) => [m.id, { migliore: { esito: 'contenuto', fallita: false, stelle: 2 as const }, tentativi: 1, variabili_prima: iniziali, variabili_dopo: iniziali }])) });

describe('serata a sorpresa', () => {
  it('uguale per tutto il giorno, diversa il giorno dopo, solo da episodi superati e mai due volte lo stesso', () => {
    expect(serataDi('2026-12-24', missioni.slice(0, 2))).toBeNull();
    const viste = new Set<string>();
    for (let g = 1; g <= 60; g++) {
      const x = serataDi(`g${g}`, missioni.slice(0, 12))!;
      expect(serataDi(`g${g}`, missioni.slice(0, 12))).toEqual(x);
      expect(new Set(x.tappe.map((t) => t.missione)).size).toBe(TAPPE);
      for (const t of x.tappe) { expect(missione(t.missione).stagione).toBe(1); expect(missione(t.missione).ondate[t.ondata - 1]).toBeDefined(); }
      viste.add(JSON.stringify(x.tappe));
    }
    expect(viste.size).toBeGreaterThan(55);
  });
  it('ogni ondata di ogni episodio si gioca da sola fino in fondo', () => {
    for (const m of missioni) for (const o of m.ondate) {
      const fine = giocaOndata(iniziaTappa(m, { missione: m.id, ondata: o.n }, { giorno: 'x' }, iniziali, dichiarate));
      expect(fine.rapporti).toHaveLength(1);
      expect(puntiOndata(m, fine.rapporti[0]!)).toBeGreaterThanOrEqual(1);
    }
  });
  it('dall\'inizio alla fine nel salvataggio: valido a ogni passo, e la storia non cambia', () => {
    const prima = base(); let s = apriTappa(prima, serataDi('2026-12-24', missioni)!), finita = null;
    for (let i = 0; i < TAPPE; i++) {
      s = { ...s, in_corso: giocaOndata(s.in_corso!) };
      expect(migra(JSON.parse(JSON.stringify(s)))).toEqual(JSON.parse(JSON.stringify(s)));
      ({ salvataggio: s, finita } = chiudiTappa(s, s.in_corso!));
    }
    expect(finita!.punti).toHaveLength(TAPPE);
    expect(s).toMatchObject({ in_corso: null, serata: null, serate: { giocate: 1, ultimo: '2026-12-24', migliore: totale(finita!) } });
    expect([s.variabili, s.episodi, s.missioni_concluse]).toEqual([prima.variabili, prima.episodi, prima.missioni_concluse]);
  });
  it('punti e registro: il giorno conta una volta, resta il migliore', () => {
    const m = missioni[0]!, z = Object.fromEntries(m.mappa.settori.map((x) => [x.id, 0])), k = Object.keys(z), r = (sc: number[], t = 3) => ({ n: 1, aRiposo: {}, tensione: { ...z, [k[0]!]: t }, scoperto: { ...z, ...Object.fromEntries(sc.map((n, i) => [k[i]!, n])) } });
    expect([r([]), r([1]), r([1, 1]), r([1], 8)].map((x) => puntiOndata(m, x))).toEqual([3, 2, 1, 0]);
    const s = (giorno: string, punti: number[]) => ({ giorno, tappe: [], punti });
    const a = segnaSerata(null, s('a', [3, 2, 1])), b = segnaSerata(a, s('a', [3, 3, 2])), c = segnaSerata(b, s('b', [1, 1, 1]));
    expect([a, b, c]).toEqual([{ giocate: 1, migliore: 6, ultimo: 'a', punti: 6 }, { giocate: 1, migliore: 8, ultimo: 'a', punti: 8 }, { giocate: 2, migliore: 8, ultimo: 'b', punti: 3 }]);
  });
  it('un salvataggio con la serata rovinata si riconosce', () => {
    expect(() => migra({ ...base(), serata: { giorno: 1 } })).toThrow(/serata malformata/);
    expect(() => migra({ ...base(), serate: { giocate: -1 } })).toThrow(/serate malformate/);
  });
});

describe('obiettivi', () => {
  const soglie = tabella as TabellaObiettivi;
  it('ogni episodio ha le sue soglie, e si possono raggiungere tutte e tre', () => {
    for (const m of missioni) {
      const s = soglie[m.id]!, presi = new Set<string>(), aCaso = casuale(creaCaso(`prova:${m.id}`), dichiarate);
      expect(s.coperte).toBeLessThanOrEqual(m.ondate.length);
      for (let i = 0; i < 400 && presi.size < 3; i++) {
        const r = giocaMissione(m, iniziali, dichiarate, { schiera: bot.schiera, scegli: aCaso.scegli }, semeDa(`prova:${m.id}:${i}`));
        for (const x of obiettiviPresi(m, r, {}, s)) presi.add(x);
      }
      expect([m.id, ...[...presi].sort()]).toEqual([m.id, 'coperte', 'filato', 'risparmio']);
    }
  }, 60000);
  it('niente obiettivi se l\'episodio è fallito; quelli presi non si perdono; ripartire si vede', () => {
    const m = missioni[0]!, r = giocaMissione(m, iniziali, dichiarate, bot);
    expect(obiettiviPresi(m, { ...r, esito: { ...r.esito, fallita: true } }, {}, soglie[m.id])).toEqual([]);
    expect(unisciObiettivi(['filato'], ['coperte'])).toEqual(['coperte', 'filato']);
    expect([ondateCoperte(r) >= 0, unitaImpegnate(m, r.scelte) >= 0]).toEqual([true, true]);
    expect([ripartito({ seme: 4, partenze: { 1: { seme: 4 } as InCorso } }), ripartito({ seme: 9, partenze: { 1: { seme: 4 } as InCorso } }), ripartito({ seme: 0 })]).toEqual([false, true, false]);
  });
});

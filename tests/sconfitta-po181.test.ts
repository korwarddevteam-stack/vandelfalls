// PO-181: la sconfitta si capisce (sconfitta.ts, premio in missione.ts) e «Come prima» rimette lo schieramento (ripeti.ts).
import { afterEach, describe, expect, it } from 'vitest';
import { leggiDati } from '../tools/dati-disco.mjs';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { chiamateAperte, chiudiOndata, controllaDisposizione, disponibili, giocaMissione, iniziaMissione, missioneFinita, opzioniValide, ricominciaMissione, riprendiDallOndata, rispondi, schiera, sogliaTensione } from '../src/logica/missione.ts';
import { ondataDecisiva, settoriPersi } from '../src/logica/sconfitta.ts';
import { ripartito } from '../src/logica/obiettivi.ts';
import { faseDi } from '../src/resa/partita.ts';
import { comePrima } from '../src/logica/ripeti.ts';
import { casuale } from '../src/logica/bot.ts';
import { creaCaso } from '../src/logica/caso.ts';
import type { Dichiarazione, Missione } from '../src/logica/tipi.ts';

const d = leggiDati() as Record<string, unknown>;
const dich = new Map((d['stato.json'] as { variabili: Dichiarazione[] }).variabili.map((x) => [x.id, x]));
const v0 = variabiliIniziali(dich.values());
const ms = Object.entries(d).filter(([k]) => k.startsWith('missioni/')).map(([, m]) => m as Missione);
const g = globalThis as Record<string, unknown>;
afterEach(() => { delete g.__NO_C180S01; delete g.__NO_C180F01; });

const partite = () => ms.flatMap((m) => Array.from({ length: 30 }, (_, k) => ({ m, r: giocaMissione(m, v0, dich, casuale(creaCaso(`po180:${m.id}:${k}`), dich), k + 1) })));

describe('sconfitta comprensibile (PO-181)', () => {
  const senzaCausa = () => partite().filter(({ m, r }) => r.esito.fallita && r.variabili.tensione_max as number > sogliaTensione(m) && !ondataDecisiva(m, r.rapporti)).length;
  it('ogni sconfitta per tensione dice ondata e settore; chi vince non ne ha', () => {
    expect(senzaCausa()).toBe(0);
    for (const { m, r } of partite()) if (!r.esito.fallita) expect(ondataDecisiva(m, r.rapporti)).toBeNull();
  });
  it('rosso __NO_C180S01: la causa manca', () => { g.__NO_C180S01 = true; expect(senzaCausa()).toBeGreaterThan(0); });

  const premiate = () => partite().filter(({ m, r }) => { delete g.__NO_C180S01; const k = ondataDecisiva(m, r.rapporti); return k && (r.rapporti[k.n - 1]!.fiducia ?? 0) > 0; }).length;
  it('nessun premio di fiducia nell\'ondata in cui si perde', () => { expect(premiate()).toBe(0); });
  it('rosso __NO_C180F01: il premio torna', () => { g.__NO_C180F01 = true; expect(premiate()).toBeGreaterThan(0); });
  it('un salvataggio vecchio senza picco usa la tensione finale', () => {
    const m = ms[0]!, k = m.mappa.settori[0]!.id;
    expect(settoriPersi(m, { tensione: { [k]: 10 } })).toEqual([k]);
  });
});

describe('«Come prima» (PO-181)', () => {
  it('sempre valido, mai più unità di prima o di quelle libere, tutte rimesse se bastano', () => {
    let viste = 0, parziali = 0;
    for (const m of ms) for (let k = 0; k < 10; k++) {
      const c = creaCaso(`ripeti:${m.id}:${k}`), b = casuale(c, dich);
      let s = iniziaMissione(m, v0, dich, k + 1);
      expect(comePrima(m, s)).toBeNull();
      while (!missioneFinita(m, s)) {
        const p = comePrima(m, s);
        if (p) {
          viste++; expect(controllaDisposizione(m, s, p)).toEqual([]);
          for (const [r, n] of Object.entries(disponibili(m, s))) {
            if (m.mappa.risorse[r]!.fissa) { expect(p[r]).toBeUndefined(); continue; }
            const tot = (x?: Record<string, number>) => Object.values(x ?? {}).reduce((a, y) => a + y, 0);
            expect(tot(p[r])).toBe(Math.min(n, tot(s.ultima![r]))); if (tot(p[r]) < tot(s.ultima![r])) parziali++;
            for (const [q, y] of Object.entries(p[r] ?? {})) expect(y).toBeLessThanOrEqual(s.ultima![r]![q]!);
          }
        }
        s = schiera(m, s, b.schiera(m, s));
        for (let q = chiamateAperte(m, s)[0]; q; q = chiamateAperte(m, s)[0]) s = rispondi(m, s, q.id, c.scegli(opzioniValide(q, s, m)).id, dich);
        s = chiudiOndata(m, s, dich);
      }
    }
    expect(viste).toBeGreaterThan(500); expect(parziali).toBeGreaterThan(0);
  });
});

describe('conto delle chiamate (PO-181)', () => {
  /** Quante volte il totale cresce subito dopo un imprevisto, o la chiamata dopo salta un numero. */
  const salti = () => {
    let n = 0, visti = 0;
    for (const m of ms) for (let k = 0; k < 10; k++) {
      const c = creaCaso(`conto:${m.id}:${k}`), b = casuale(c, dich);
      let s = iniziaMissione(m, v0, dich, k + 1);
      while (!missioneFinita(m, s)) {
        s = schiera(m, s, b.schiera(m, s));
        for (let f = faseDi(m, s); f.tipo === 'chiamata'; f = faseDi(m, s)) {
          const carta = !!f.chiamata.imprevisto, prima = f.numero; if (carta) visti++;
          s = rispondi(m, s, f.chiamata.id, c.scegli(opzioniValide(f.chiamata, s, m)).id, dich);
          const dopo = faseDi(m, s); if (dopo.tipo === 'chiamata' && dopo.numero !== (carta ? prima : prima + 1)) n++;
        }
        s = chiudiOndata(m, s, dich);
      }
    }
    expect(visti).toBeGreaterThan(50); return n;
  };
  it('un imprevisto non fa saltare il conto', () => { delete g.__NO_C180N01; expect(salti()).toBe(0); });
  it('rosso __NO_C180N01: il conto salta', () => { g.__NO_C180N01 = true; try { expect(salti()).toBeGreaterThan(0); } finally { delete g.__NO_C180N01; } });
});

describe('ricominciare dal rapporto (PO-181)', () => {
  it('è un tentativo nuovo dalla prima ondata; «Riparti» invece resta una ripartenza', () => {
    for (const m of ms) {
      let s = iniziaMissione(m, v0, dich, 7);
      s = schiera(m, s, {}); for (let q = chiamateAperte(m, s)[0]; q; q = chiamateAperte(m, s)[0]) s = rispondi(m, s, q.id, opzioniValide(q, s, m)[0]!.id, dich);
      s = chiudiOndata(m, s, dich);
      const r = ricominciaMissione(s)!;
      expect([r.ondata, r.rapporti.length, r.scelte.length, comePrima(m, r)]).toEqual([1, 0, 0, null]);
      expect(r.seme).not.toBe(s.seme); expect(ripartito(r)).toBe(false); expect(ripartito(riprendiDallOndata(s, 2)!)).toBe(true);
    }
  });
});

// PO-193 (D-315): dove serve intervenire si vede prima di schierare, e «Urgente!» lo dice solo chi non regge. Le parole si controllano
// contro la chiusura vera dell'ondata: se il cartello dice «regge» e nessuno risponde male, il posto regge davvero.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { leggiDati } from '../tools/dati-disco.mjs';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { STRATEGIE } from '../src/logica/bot.ts';
import { creaCaso } from '../src/logica/caso.ts';
import { chiamateAperte, chiudiOndata, iniziaMissione, missioneFinita, opzioniValide, rispondi, schiera, type InCorso } from '../src/logica/missione.ts';
import { bisogni, perUrgenza, statoChiamata } from '../src/logica/urgenze.ts';
import { urgente } from '../src/resa/vignette-evento.tsx';
import type { Chiamata, Dichiarazione, Disposizione, Missione } from '../src/logica/tipi.ts';

const d = leggiDati() as Record<string, unknown>;
const dich = new Map((d['stato.json'] as { variabili: Dichiarazione[] }).variabili.map((x) => [x.id, x])), v0 = variabiliIniziali(dich.values());
const ms = Object.entries(d).filter(([k]) => k.startsWith('missioni/')).map(([, m]) => m as Missione), testi = d['testi/it/comune.json'] as Record<string, string>;

/** Gioca i 36 episodi col bot che copre a caso e guarda ogni schieramento, ogni chiamata e ogni fine ondata. */
function gira(prima: (m: Missione, s: InCorso, disp: Disposizione) => void, chiama: (m: Missione, s: InCorso, c: Chiamata) => void, dopo: (m: Missione, s: InCorso) => void = () => {}) {
  for (const m of ms) for (const seme of [1, 2, 3]) {
    const g = STRATEGIE.casuale!(creaCaso(`po193:${m.id}:${seme}`), dich); let s = iniziaMissione(m, v0, dich, seme);
    while (!missioneFinita(m, s)) {
      const disp = g.schiera(m, s); prima(m, s, disp); s = schiera(m, s, disp);
      for (let c = chiamateAperte(m, s)[0]; c; c = chiamateAperte(m, s)[0]) { chiama(m, s, c); s = rispondi(m, s, c.id, g.scegli(m, s, c), dich); }
      s = chiudiOndata(m, s, dich); dopo(m, s);
    }
  }
}

describe('urgenze (PO-193)', () => {
  it('ogni posto in pericolo ha un evento con un nome, i calmi no; si parte sempre dal più urgente', () => {
    let urgenti = 0, calmi = 0, tutti = 0;
    gira((m, s, disp) => {
      const vuoto = bisogni(m, s, {}, dich), b = bisogni(m, s, disp, dich); expect(Object.keys(b)).toEqual(m.mappa.settori.map((x) => x.id));
      for (const [k, x] of Object.entries(vuoto)) {
        tutti++; if (x.pericolo === 'urgente') urgenti++; if (x.pericolo === 'calmo') calmi++;
        expect(x.regge, `${m.id} ${k}: vuoto e in pericolo, non regge`).toBe(x.pericolo === 'calmo'); expect(b[k]!.pericolo, 'il pericolo non cambia con le unità').toBe(x.pericolo);
        for (const e of x.eventi) expect(testi[`evento.${e}`], `evento.${e}`).toBeTruthy();
      }
      const peso = { urgente: 0, attento: 1, calmo: 2 }, ordine = perUrgenza(vuoto).map((k) => peso[vuoto[k]!.pericolo]); expect(ordine).toEqual([...ordine].sort());
    }, () => {});
    // Un segno su tutto non dice niente: gli urgenti restano meno di metà dei posti, e qualcuno è sempre tranquillo
    expect(urgenti).toBeGreaterThan(0); expect(urgenti / tutti).toBeLessThan(0.5); expect(calmi / tutti).toBeGreaterThan(0.2);
  }, 120_000);
  it('«Regge» è vero qualunque cosa si risponda a quella chiamata; «Urgente!» mai su un posto che regge. Rosso C193C01: la regola di prima sì', () => {
    let regge = 0, rosso = 0; const conta = { urgente: 0, attento: 0, regge: 0 };
    gira(() => {}, (m, s, c) => {
      const st = statoChiamata(m, s, c, dich); if (!c.settore) return expect(st).toBeNull(); conta[st!]++;
      const ora = bisogni(m, s, s.disposizione!, dich)[c.settore]!;
      if (st === 'urgente') expect(ora.regge, `${m.id} ${c.id}`).toBe(false);
      if (urgente(m, c, s.variabili) && ora.regge) rosso++; // com'era: urgente anche dove le unità bastano
      if (st === 'regge') { regge++; for (const o of opzioniValide(c, s, m)) { const x = rispondi(m, s, c.id, o.id, dich); expect(bisogni(m, x, x.disposizione!, dich)[c.settore]!.regge, `${m.id} ${c.id} ${o.id}`).toBe(true); } }
    });
    expect(Math.min(conta.urgente, conta.attento, conta.regge)).toBeGreaterThan(0); expect(regge).toBeGreaterThan(100); expect(rosso).toBeGreaterThan(100);
  }, 120_000);
  it('gli interruttori rossi sono nel codice, e le parole ci sono', () => {
    const app = readFileSync('src/resa/app-ondata.tsx', 'utf8'), ondata = readFileSync('src/resa/schermate/Ondata.tsx', 'utf8');
    expect(app).toContain("spento('C193U01')"); expect(ondata).toContain("spento('C193C01')");
    for (const k of ['manda.urgente', 'manda.attento', 'manda.calmo', 'manda.caldo', 'chiamata.regge', 'chiamata.attento']) expect(testi[k], k).toBeTruthy();
  });
});

// PO-194 (D-317): a chiamate finite, prima che l'ondata si chiuda, si può spostare ancora un'unità, sapendo chi sta per cedere.
// Quello che la schermata dice si controlla contro la chiusura vera. Rosso C194M01: l'ondata si chiude senza ultima mossa.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { leggiDati } from '../tools/dati-disco.mjs';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { STRATEGIE } from '../src/logica/bot.ts';
import { creaCaso } from '../src/logica/caso.ts';
import { chiamateAperte, chiudiOndata, iniziaMissione, missioneFinita, rispondi, schiera, type InCorso } from '../src/logica/missione.ts';
import { allaChiusura, apriPausa, arrivi, mossaPossibile, rinunciaMossa, rispostaDaRiprendere, senzaUnita, sposta, spostabili } from '../src/logica/mossa.ts';
import { bisogni, cheCedono } from '../src/logica/urgenze.ts';
import { migra } from '../src/salvataggi/salvataggio.ts';
import type { Dichiarazione, Missione } from '../src/logica/tipi.ts';

const g = globalThis as Record<string, unknown>;
afterEach(() => { delete g.__NO_C194M01; });
const d = leggiDati() as Record<string, unknown>;
const dich = new Map((d['stato.json'] as { variabili: Dichiarazione[] }).variabili.map((x) => [x.id, x])), v0 = variabiliIniziali(dich.values());
const ms = Object.entries(d).filter(([k]) => /^missioni\/e\d+\.json$/.test(k)).map(([, m]) => m as Missione);

/** Gioca i 36 episodi a caso; a chiamate finite «ultima» guarda lo stato e può restituirne uno nuovo (la mossa). */
function gira(ultima: (m: Missione, s: InCorso) => InCorso, semi = [1, 2, 3]) {
  for (const m of ms) for (const seme of semi) {
    const b = STRATEGIE.casuale!(creaCaso(`po194:${m.id}:${seme}`), dich); let s = iniziaMissione(m, v0, dich, seme);
    while (!missioneFinita(m, s)) {
      s = schiera(m, s, b.schiera(m, s));
      for (let c = chiamateAperte(m, s)[0]; c; c = chiamateAperte(m, s)[0]) s = rispondi(m, s, c.id, b.scegli(m, s, c), dich);
      s = chiudiOndata(m, ultima(m, s), dich);
    }
  }
}
const cede = (m: Missione, s: InCorso) => cheCedono(bisogni(m, s, s.disposizione!, dich));
/** I posti scoperti nel rapporto vero dell'ondata chiusa adesso, in ordine alfabetico. */
const scoperti = (m: Missione, s: InCorso) => Object.entries(chiudiOndata(m, s, dich).rapporti.at(-1)!.scoperto).filter(([, n]) => n > 0).map(([k]) => k).sort();

describe('l\'ultima mossa (PO-194)', () => {
  it('a chiamate finite si può sempre fare, una volta; rosso C194M01: mai', () => {
    let ondate = 0;
    gira((m, s) => {
      ondate++; expect(allaChiusura(m, s)).toBe(true); expect(mossaPossibile(m, s)).toBe(true);
      g.__NO_C194M01 = true; expect(mossaPossibile(m, s)).toBe(false); delete g.__NO_C194M01;
      return s;
    }, [1]);
    expect(ondate).toBeGreaterThan(100);
  });
  it('chi la schermata dice che cede è chi cede davvero, prima e dopo ogni mossa; dopo la mossa la radio resta chiusa', () => {
    let mosse = 0, salvate = 0;
    gira((m, s) => {
      const prima = cede(m, s); expect([...prima].sort()).toEqual(scoperti(m, s));
      let migliore = s;
      if (prima.length) for (const x of spostabili(m, s)) for (const a of arrivi(m, s, x)) {
        const dopo = sposta(m, s, { risorsa: x.risorsa, da: x.settore, a }); mosse++;
        expect(chiamateAperte(m, dopo)).toEqual([]); expect(mossaPossibile(m, dopo)).toBe(false); expect(allaChiusura(m, dopo)).toBe(true);
        const ora = cede(m, dopo); expect([...ora].sort()).toEqual(scoperti(m, dopo));
        if (ora.length < cede(m, migliore).length) migliore = dopo;
      }
      if (migliore !== s) salvate++;
      return migliore;
    }, [1]);
    expect(mosse).toBeGreaterThan(500); expect(salvate).toBeGreaterThan(20);
  });
  it('con l\'unità in mano si vede prima se il posto che lascia cede: vale per qualunque posto la porti', () => {
    let avvisi = 0;
    gira((m, s) => {
      const prima = cede(m, s);
      if (prima.length) for (const x of spostabili(m, s)) {
        if (!cheCedono(bisogni(m, s, senzaUnita(s.disposizione!, x), dich)).includes(x.settore) || prima.includes(x.settore)) continue;
        avvisi++;
        for (const a of arrivi(m, s, x)) expect(cede(m, sposta(m, s, { risorsa: x.risorsa, da: x.settore, a })), `${m.id} ${x.settore}`).toContain(x.settore);
      }
      return s;
    }, [1]);
    expect(avvisi).toBeGreaterThan(20);
  });
  it('non si perde lasciando l\'ultima risposta, non la fa tornare dopo una ricarica, e nel salvataggio resta usata', () => {
    gira((m, s) => {
      expect(rinunciaMossa(m, s)).toBe(s); expect(apriPausa(m, s)).toBe(s); expect(rispostaDaRiprendere(m, s)).toBeNull();
      const x = spostabili(m, s).find((y) => arrivi(m, s, y).length); if (!x) return s;
      const dopo = sposta(m, s, { risorsa: x.risorsa, da: x.settore, a: arrivi(m, s, x)[0]! });
      const vero = JSON.parse(readFileSync('tests/salvataggi-reali/v3-0.57.0-e01-ondata2-in-corso.json', 'utf8'));
      if (m.id === 'e01') { const r = migra(JSON.parse(JSON.stringify({ ...migra(vero), in_corso: dopo }))).in_corso!; expect(r).toEqual(dopo); expect(mossaPossibile(m, r)).toBe(false); }
      return dopo;
    }, [1]);
  });
});

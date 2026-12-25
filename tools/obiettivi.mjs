// Soglie degli obiettivi (src/logica/obiettivi.ts), scritte in src/logica/obiettivi.json: per ogni episodio il valore più esigente
// che almeno QUOTA delle partite superate raggiunge, su PARTITE partite con schieramento attento e risposte a caso (semi fissi:
// stesso risultato a ogni giro). Uso: node tools/obiettivi.mjs [--controlla]
import { readFileSync, writeFileSync } from 'node:fs';
import { leggiDati } from './dati-disco.mjs';
import { creaCaso } from '../src/logica/caso.ts';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { attenta, casuale } from '../src/logica/bot.ts';
import { giocaMissione } from '../src/logica/missione.ts';
import { ondateCoperte, unitaImpegnate } from '../src/logica/obiettivi.ts';
import { semeDa } from '../src/logica/partita.ts';

const PARTITE = 200, QUOTA = 0.1, FILE = 'src/logica/obiettivi.json';
export function soglie(dati) {
  const dich = new Map(dati['stato.json'].variabili.map((d) => [d.id, d])), v = variabiliIniziali(dich.values()), out = {};
  const missioni = Object.entries(dati).filter(([k]) => k.startsWith('missioni/')).map(([, m]) => m).sort((a, b) => a.episodio - b.episodio);
  for (const m of missioni) {
    const coperte = [], impegnate = [];
    for (let i = 1; i <= PARTITE; i++) {
      const caso = creaCaso(`obiettivi:${m.id}:${i}`), g = { schiera: attenta(caso, dich).schiera, scegli: casuale(caso, dich).scegli };
      const r = giocaMissione(m, v, dich, g, semeDa(`obiettivi:${m.id}:${i}`));
      if (!r.esito.fallita) { coperte.push(ondateCoperte(r)); impegnate.push(unitaImpegnate(m, r.scelte)); }
    }
    if (!coperte.length) throw new Error(`${m.id}: nessuna partita superata su ${PARTITE}`);
    const k = Math.min(coperte.length - 1, Math.floor(coperte.length * QUOTA));
    out[m.id] = { coperte: Math.max(1, coperte.sort((a, b) => b - a)[k]), risparmio: impegnate.sort((a, b) => a - b)[k], _: [coperte.length, coperte[coperte.length >> 1], impegnate[impegnate.length >> 1]] };
  }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const s = soglie(leggiDati());
  for (const [id, x] of Object.entries(s)) { console.log(`${id}: coperte ≥ ${x.coperte} (mediana ${x._[1]}), impegnate ≤ ${x.risparmio} (mediana ${x._[2]}), superate ${x._[0]}/${PARTITE}`); delete x._; }
  const testo = `${JSON.stringify(s)}\n`;
  if (process.argv.includes('--controlla')) { const ok = readFileSync(FILE, 'utf8') === testo; console.log(ok ? 'obiettivi: tabella aggiornata' : 'obiettivi: tabella da rifare'); process.exit(ok ? 0 : 1); }
  writeFileSync(FILE, testo);
}

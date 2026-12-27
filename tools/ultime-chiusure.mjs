// PO-194: salvataggi fermi alla chiusura dell'ondata con l'ultima mossa da fare, per sonda-altezze.mjs.
import * as M from '../src/logica/missione.ts';
import { STRATEGIE } from '../src/logica/bot.ts';
import { creaCaso } from '../src/logica/caso.ts';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { morsiDellOndata } from '../src/logica/dopo.ts';
import { bisogni, cheCedono } from '../src/logica/urgenze.ts';
import { GAME_VERSION } from '../src/versione.ts';

/** PO-194: le chiusure con l'ultima mossa e il testo più lungo (posti che cedono e morsi insieme): di ogni episodio la peggiore, poi le «quante» più lunghe. */
export function ultimeCostruite(dati, dich, quante = 6) {
  const ms = Object.entries(dati).filter(([k]) => /^missioni\/e\d+\.json$/.test(k)).map(([, x]) => x).sort((a, b) => a.episodio - b.episodio), v = variabiliIniziali(dich.values());
  const testi = Object.assign({}, ...Object.entries(dati).filter(([k]) => k.startsWith('testi/it/')).map(([, x]) => x)), out = [];
  for (const [i, m] of ms.entries()) {
    let peggio = null;
    for (const seme of [1, 2, 3, 4]) {
      const g = STRATEGIE.casuale(creaCaso(`ultime:${m.id}:${seme}`), dich); let s = M.iniziaMissione(m, v, dich);
      while (!M.missioneFinita(m, s)) {
        s = M.schiera(m, s, g.schiera(m, s));
        for (let c = M.chiamateAperte(m, s)[0]; c; c = M.chiamateAperte(m, s)[0]) { const ok = M.opzioniValide(c, s, m); s = M.rispondi(m, s, c.id, (ok.find((o) => o.effetti_dopo) ?? ok.at(-1)).id, dich); }
        const cedono = cheCedono(bisogni(m, s, s.disposizione, dich)), lungo = [...cedono.map((k) => testi[`settore.${k}`]), ...morsiDellOndata(m, s.scelte, s.ondata).map((x) => testi[x.dopo.rapporto])].join(', ').length;
        if (cedono.length && lungo > (peggio?.lungo ?? 0)) peggio = { lungo, ep: `${m.id}-ultima`, cedono: cedono.join(' '), sal: JSON.stringify({ save_version: 2, game_version: GAME_VERSION, seme: 1, caso: 1, variabili: v, missioni_concluse: ms.slice(0, i).map((x) => x.id), episodi: {}, genere: 'm', in_corso: s, rapporto_aperto: null }) };
        s = M.chiudiOndata(m, s, dich);
      }
    }
    if (peggio) out.push(peggio);
  }
  return out.sort((a, b) => b.lungo - a.lungo).slice(0, quante);
}

// PO-171 (D-290): il copione 3D copre ogni chiamata, variante e imprevisto con tutte le risposte, con parole e settori che esistono.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Missione } from '../src/logica/tipi.ts';
import { COSE } from '../src/resa/mappa3d/comparse.ts';
import { battutaDi, copioneDi, coseDi } from '../src/resa/mappa3d/copione.ts';

interface Chiamata { id: string; settore?: string; opzioni: { id: string }[] }
const json = (p: string) => JSON.parse(readFileSync(p, 'utf8')) as unknown;
function chiamate(o: unknown, xs: Chiamata[] = []): Chiamata[] {
  if (Array.isArray(o)) o.forEach((x) => chiamate(x, xs));
  else if (o && typeof o === 'object') { const c = o as Chiamata; if (typeof c.id === 'string' && Array.isArray(c.opzioni)) xs.push(c); Object.values(o).forEach((x) => chiamate(x, xs)); }
  return xs;
}
const CLUB = ['', 'n', 'osp', 'casa', 'kiln', 'sky'], ARG: Record<string, RegExp> = { fumo: /^(rosso|arancio|grigio|blu|viola|verde|giallo|nero)$/, animali: /^(chiari|scuri)$/ };
const MEZZI = new Set(['furgone', 'grigio', 'pullman', 'pulmini', 'auto', 'camion', 'carro', 'pompieri', 'navetta', 'tram', 'scura', 'treno']);
const episodi = Array.from({ length: 36 }, (_, i) => `e${String(i + 1).padStart(2, '0')}`);

describe('copione 3D', () => {
  it.each(episodi.slice(1))('%s: tutte le chiamate, tutte le risposte, solo parole del vocabolario', (ep) => {
    const m = json(`data/missioni/${ep}.json`) as Missione, settori = new Set(m.mappa.settori.map((s) => s.id)), guai: string[] = [], usate = new Set<string>();
    const tutte = chiamate(m).concat(existsSync(`data/imprevisti/${ep}.json`) ? chiamate(json(`data/imprevisti/${ep}.json`)) : []);
    for (const c of tutte) {
      const b = battutaDi(ep, c.id); if (!b) { guai.push(`manca ${c.id}`); continue; }
      usate.add(copioneDi(ep)[c.id] ? c.id : c.id.replace(/_v$/, ''));
      for (const o of c.opzioni) if (!(o.id in b.dopo)) guai.push(`manca ${c.id}/${o.id}`);
      for (const [dove, parole] of [['prima', b.prima], ...Object.entries(b.dopo)] as [string, string][]) for (const x of parole.replace(/^[=+]/, '').split(/\s+/).filter(Boolean)) {
        const [cosa = '', altrove] = x.split('@'), [nome = '', a = ''] = cosa.split(':');
        if (!COSE[nome]) guai.push(`${c.id}/${dove}: parola «${nome}»`);
        if (altrove ? !settori.has(altrove) : !c.settore) guai.push(`${c.id}/${dove}: settore di «${x}»`);
        const tipo = m.mappa.settori.find((y) => y.id === (altrove ?? c.settore))?.tipo;
        if (MEZZI.has(nome) && (tipo === 'curva' || tipo === 'tribuna')) guai.push(`${c.id}/${dove}: «${x}» sugli spalti`);
        if (a && !/^\d+$/.test(a) && !(ARG[nome]?.test(a) ?? CLUB.includes(a))) guai.push(`${c.id}/${dove}: «${x}»`);
      }
    }
    for (const id of Object.keys(copioneDi(ep))) if (!usate.has(id)) guai.push(`di troppo: ${id}`);
    for (const [id, b] of Object.entries(copioneDi(ep))) { const veri = new Set(tutte.filter((c) => c.id === id || c.id === `${id}_v`).flatMap((c) => c.opzioni.map((o) => o.id))); for (const o of Object.keys(b.dopo)) if (o && !veri.has(o)) guai.push(`di troppo: ${id}/${o}`); }
    expect(guai).toEqual([]);
  });
  it('le scelte lasciano traccia nella loro ondata e la stessa partita dà la stessa scena', () => {
    const m = json('data/missioni/e02.json') as Missione, scelte = [{ ondata: 1, chiamata: 'ritardo', opzione: 'scorta_subito' }] as never;
    const cose = coseDi(m, { ondata: 1, scelte }); expect(cose.stazione).toContain('polizia'); expect(coseDi(m, { ondata: 1, scelte })).toEqual(cose);
    expect(coseDi(m, { ondata: 2, scelte })).toEqual({});
  });
});

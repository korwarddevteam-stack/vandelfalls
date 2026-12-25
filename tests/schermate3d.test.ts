// PO-173 (D-292): guida giocabile e sfondi 3D delle schermate fuori dagli episodi.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Missione } from '../src/logica/tipi.ts';
import { COSE } from '../src/resa/mappa3d/comparse.ts';
import { aperturaDi, staccoDi } from '../src/resa/mappa3d/regia.ts';
import { RIPRESE } from '../src/resa/mappa3d/luoghi.ts';
import { NOMI_FIGURE } from '../src/resa/mappa3d/figure3d.ts';
import { figuraFonte } from '../src/resa/ritratti.tsx';
import { chiDi } from '../src/resa/vignette-chiamata.tsx';
import { quadriFinale, SFONDI, sfondoDi, GIRO_HOME, type Sfondo } from '../src/resa/mappa3d/sfondi.ts';
import { SCENE_UNITA } from '../src/resa/mappa3d/unita-guida.ts';
import { avantiGuida, contiGuida, GUIDA_INIZIO, indietroGuida, PASSI_GUIDA } from '../src/resa/mappa3d/Wizard.tsx';

const testi: Record<string, string> = Object.assign({}, ...readdirSync('data/testi/it').map((f) => JSON.parse(readFileSync(`data/testi/it/${f}`, 'utf8')) as object));
describe('guida giocabile', () => {
  it('«Avanti» porta sempre in fondo, anche senza fare le prove', () => {
    let s = GUIDA_INIZIO; for (let i = 1; i < PASSI_GUIDA; i++) { const prima = s.passo; s = avantiGuida(s); expect(s.passo).toBe(prima + 1); }
    expect(avantiGuida(s).passo).toBe(PASSI_GUIDA - 1); expect(s.fatte).toEqual(['gira', 'settore', 'schiera', 'chiamata']); expect(s.risposta).toBe('apri');
  });
  it('tornando indietro la prova si rifà', () => {
    let s = GUIDA_INIZIO; for (let i = 1; i < PASSI_GUIDA; i++) s = avantiGuida(s);
    s = indietroGuida(s); expect(s.risposta).toBeNull(); expect(s.fatte).not.toContain('chiamata'); expect(s.fatte).toContain('schiera');
    for (let i = 0; i < 20; i++) s = indietroGuida(s); expect(s).toEqual(GUIDA_INIZIO);
  });
  it('le due risposte muovono tensione e fiducia in versi opposti', () => {
    const p = contiGuida(GUIDA_INIZIO), su = contiGuida({ ...GUIDA_INIZIO, risposta: 'apri' }), giu = contiGuida({ ...GUIDA_INIZIO, risposta: 'aspetta' });
    expect(su.tensione).toBeLessThan(p.tensione); expect(su.fiducia).toBeGreaterThan(p.fiducia); expect(giu.tensione).toBeGreaterThan(p.tensione); expect(giu.fiducia).toBeLessThan(p.fiducia);
  });
  it('ogni testo «guida3d» usato esiste, e nessuno avanza', () => {
    const codice = readFileSync('src/resa/mappa3d/Wizard.tsx', 'utf8'), chiavi = Object.keys(testi).filter((k) => k.startsWith('guida3d.'));
    const usate = new Set<string>(); const c = (k: string) => { usate.add(k); expect(testi[k], k).toBeTruthy(); };
    for (const [, k] of codice.matchAll(/'(guida3d\.[a-z.]+)'/g)) c(k!);
    for (const p of ['gira', 'settore', 'schiera', 'chiamata']) { c(`guida3d.${p}.t`); c(`guida3d.${p}`); }
    for (const p of ['gira', 'settore', 'schiera', 'chiamata.apri', 'chiamata.aspetta']) c(`guida3d.${p}.ok`);
    for (const p of ['apri', 'aspetta']) c(`guida3d.chiamata.${p}`);
    c('guida3d.unita.t'); for (const x of SCENE_UNITA) c(`guida3d.unita.${x.id}`);
    expect(chiavi.filter((k) => !usate.has(k))).toEqual([]);
  });
});
describe('sfondi 3D', () => {
  it('ogni schermata ha un\'inquadratura che esiste', () => {
    for (const s of SFONDI) for (let i = 0; i < GIRO_HOME.length; i++) expect(RIPRESE, s).toHaveProperty(sfondoDi(s as Sfondo, 'm', i).ripresa);
  });
  it('il finale racconta ogni filo coi testi che ci sono, e finisce al bar', () => {
    const fili = Object.keys(testi).map((k) => /^finale\.(fabbro|testimone|busta|talpa|fascicolo|carte)\.(\w+)$/.exec(k)).filter((x) => !!x).map((x) => ({ tavola: x[1]!, valore: x[2]! }));
    expect(fili.length).toBeGreaterThan(6);
    for (const c of ['confermato', 'prorogato', 'sostituito', null]) { const q = quadriFinale(fili, c); expect(q.at(-1)!.ripresa).toBe('bar'); for (const x of q) { expect(RIPRESE).toHaveProperty(x.ripresa); expect(testi[x.titolo!], x.titolo).toBeTruthy(); expect(testi[x.testo!], x.testo).toBeTruthy(); } }
  });
});

describe('figure 3D al posto delle icone (D-295)', () => {
  it('ogni unità e ogni fonte dei dati ha una figura che il motore disegna', () => {
    const dati = readdirSync('data', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.json')).map((f) => readFileSync(`data/${f}`, 'utf8')).join('\n');
    const fonti = new Set([...dati.matchAll(/"fonte": *"([^"]+)"/g)].map((m) => m[1]!)); expect(fonti.size).toBeGreaterThan(30);
    for (const f of fonti) expect(NOMI_FIGURE, f).toContain(figuraFonte(f, chiDi(f)));
    for (const r of ['squadre', 'steward', 'mediatore', 'transenne', 'vice', 'radio']) expect(NOMI_FIGURE).toContain(r);
  });
  it('la stessa fonte ha sempre la stessa faccia', () => { expect(figuraFonte('comando', chiDi('comando'))).toBe(figuraFonte('comando', chiDi('comando'))); });
});

it('ogni episodio dal 2 al 36 si apre con due quadri, sul posto della sua serata (PO-174)', () => {
  for (let n = 2; n <= 36; n++) {
    const id = `e${String(n).padStart(2, '0')}`, m = JSON.parse(readFileSync(`data/missioni/${id}.json`, 'utf8')) as Missione, q = aperturaDi(m);
    expect(q, id).toHaveLength(2); expect(['sala', ...m.mappa.settori.map((s) => s.id)], id).toContain(q[1]!.ripresa);
    for (const x of [q[1]!, ...m.ondate.flatMap((_, k) => staccoDi(m, k + 1))]) for (const [dove, xs] of Object.entries(x.cose ?? {})) { expect(dove, id).toBe(x.ripresa); for (const y of xs) expect(COSE[y.split(':')[0]!], `${id} ${y}`).toBeTypeOf('function'); }
    for (const x of q) { const s = testi[x.testo!]; expect(s, `${id} ${x.testo}`).toBeTruthy(); expect(s!.length, `${id} lunga`).toBeLessThanOrEqual(100); }
  }
});

// PO-178, pacchetto B: quello che una risposta cambia si vede passare, e alla fine ogni cosa è esattamente al suo posto.
import { existsSync, readFileSync } from 'node:fs';
import { Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import type { Missione } from '../src/logica/tipi.ts';
import { facciaVice } from '../src/resa/ritratti.tsx';
import { CHIAMATE_METEO, meteoDi, SERATE_METEO } from '../src/resa/mappa3d/meteo.ts';
import { abbina, Passaggi } from '../src/resa/mappa3d/passaggi.ts';
import { piantaDi } from '../src/resa/mappa3d/pianta.ts';
import { stradaLibera } from '../src/resa/mappa3d/traffico.ts';

const json = (p: string) => JSON.parse(readFileSync(p, 'utf8')) as unknown, missione = (ep: string) => json(`data/missioni/${ep}.json`) as Missione;
const cosa = (x: number, z: number) => { const o = new Object3D(); o.position.set(x, 0, z); return o; };

describe('passaggi', () => {
  it('chi entra finisce al suo posto, chi esce sparisce una volta sola', () => {
    const p = new Passaggi(), a = cosa(3, 4), b = cosa(1, 1); let fini = 0;
    p.entra(a, 'mezzo'); p.esce(b, 'cosa', () => { fini++; }); expect(a.position.x).not.toBe(3);
    for (let i = 0; i < 60; i++) p.muovi(0.05);
    expect([a.position.x, a.position.z, a.scale.x, fini, p.vivi]).toEqual([3, 4, 1, 1, false]);
  });
  it('interrotto a metà, tutto torna subito al suo posto', () => {
    const p = new Passaggi(), a = cosa(3, 4); p.entra(a, 'mezzo'); p.muovi(0.3); p.finisci(); expect([a.position.x, a.position.z, a.scale.x, p.vivi]).toEqual([3, 4, 1, false]);
  });
  it('la gente si abbina per colore e vicinanza, una volta sola', () => {
    const q = (x: number, tinta = 'a') => ({ x, z: 0, tinta }), r = abbina([q(0), q(10), q(0, 'b')], [q(1), q(1.5), q(50), q(0, 'c')]);
    expect(r).toEqual({ da: [0, 1, null, null], via: [2] });
  });
});

describe('meteo', () => {
  it('ogni chiamata col tempo esiste davvero nel suo episodio', () => {
    for (const k of Object.keys(CHIAMATE_METEO)) { const [ep, id] = k.split('.') as [string, string]; expect([`data/missioni/${ep}.json`, `data/imprevisti/${ep}.json`].some((f) => existsSync(f) && readFileSync(f, 'utf8').includes(`"${id}"`)), k).toBe(true); }
  });
  it('comincia con la chiamata, resta alla risposta, smette con quella dopo', () => {
    const s = (...xs: string[]) => ({ ondata: 2, scelte: xs.map((chiamata) => ({ ondata: 2, chiamata, opzione: 'x' })) }) as Parameters<typeof meteoDi>[2];
    expect([meteoDi('e02', 2, s(), 'imp_acquazzone'), meteoDi('e02', 2, s('imp_acquazzone')), meteoDi('e02', 2, s('imp_acquazzone'), 'altra'), meteoDi('e02', 3, s('imp_acquazzone'))]).toEqual(['pioggia', 'pioggia', 'sereno', 'sereno']);
  });
  it('nelle serate col loro tempo nessun testo parla di sole, caldo o sereno', () => {
    for (const ep of Object.keys(SERATE_METEO)) for (const f of [`data/testi/it/${ep}.json`, `data/testi/it/imp_${ep}.json`]) for (const [k, v] of Object.entries(json(f) as Record<string, unknown>)) if (typeof v === 'string') expect(v, k).not.toMatch(/\bil sole\b|(?<!\b(?:al|tè) )\bcaldo\b|sereno|trenta.*gradi|siccità/i);
  });
});

describe('traffico', () => {
  it('la strada chiude per un corteo, un fatto o una squadra, e solo se è proprio lì', () => {
    const p = piantaDi(missione('e01')), q = { cortei: [], accesi: [], cose: {}, presenze: null };
    expect(stradaLibera(p, q)).toBe(true); expect(stradaLibera(p, { ...q, cose: { piazzale: ['fila'] } })).toBe(true);
    for (const x of [{ cortei: ['strada_larkspire'] }, { accesi: ['strada_cinderwick'] }, { cose: { strada_larkspire: ['auto'] } }, { presenze: { squadre: { strada_cinderwick: 1 } } }]) expect(stradaLibera(p, { ...q, ...x })).toBe(false);
  });
});

it('la faccia del vice segue fiducia e tensione', () => {
  expect([facciaVice([{ aggiungi: 'fiducia', valore: 1 }, { tensione: 'x', valore: 1 }]), facciaVice([{ tensione: 'x', valore: 1 }]), facciaVice([])]).toEqual(['vice-bene', 'vice-male', 'vice']);
});

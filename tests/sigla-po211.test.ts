// PO-211 (D-347): la sigla suona una volta all'apertura e mai durante le partite.
import { existsSync, statSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { creaSigla, siglaQui } from '../src/resa/sigla.ts';

const g = globalThis as Record<string, unknown>;
afterEach(() => { delete g.__NO_C211S01; delete g.__NO_C211S02; });

function prova(carica = async () => new ArrayBuffer(8)) {
  const fatti: string[] = [], nodo = () => ({ gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime: (v: number, t: number) => fatti.push(`sfuma a ${v} in ${t}`) }, connect: (x: unknown) => x });
  const c = { currentTime: 0, decodeAudioData: async () => ({}), createGain: nodo, createBufferSource: () => ({ ...nodo(), start: () => fatti.push('parte'), stop: (t: number) => fatti.push(`ferma a ${t}`) }) };
  const s = creaSigla(carica); return { s, fatti, parti: () => s.parti(c as never, nodo() as never) };
}
const PARTITA = ['guida', 'sala', 'briefing', 'gioco', 'rapporto', 'verbale', 'fischio', 'epilogo', 'serata'];

describe('sigla dell\'apertura', () => {
  it('parte una volta sola, anche con più tocchi', async () => { const x = prova(); await Promise.all([x.parti(), x.parti()]); await x.parti(); expect(x.fatti).toEqual(['parte']); expect(x.s.stato()).toBe('suona'); });
  it('entrando in partita sfuma e si ferma, e tornando alla home non riparte', async () => {
    const x = prova(); await x.parti(); x.s.schermata('genere'); expect(x.s.stato()).toBe('suona');
    x.s.schermata('gioco'); expect(x.fatti).toEqual(['parte', 'sfuma a 0 in 0.6', 'ferma a 0.6']); x.s.schermata('titolo'); await x.parti(); expect(x.fatti).toHaveLength(3);
  });
  it('se il primo tocco apre la partita, non parte proprio', async () => { const x = prova(), p = x.parti(); x.s.schermata('gioco'); await p; expect(x.fatti).toEqual([]); });
  it('in nessuna schermata di partita', () => { for (const s of PARTITA) expect(siglaQui(s), s).toBe(false); });
  it('senza file il gioco va avanti', async () => { const x = prova(async () => { throw new Error('rete'); }); await x.parti(); expect(x.s.stato()).toBe('finita'); });
  it('il file c\'è e pesa meno di 600 KB', () => { expect(existsSync('src/resa/sigla/sigla.mp3')).toBe(true); expect(statSync('src/resa/sigla/sigla.mp3').size).toBeLessThan(600_000); });
  it('rosso C211S01: nessuna sigla', async () => { g.__NO_C211S01 = true; const x = prova(); await x.parti(); expect(x.fatti).toEqual([]); });
  it('rosso C211S02: va avanti in partita', async () => { g.__NO_C211S02 = true; const x = prova(); await x.parti(); x.s.schermata('gioco'); expect(x.fatti).toEqual(['parte']); });
});

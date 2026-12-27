// PO-175 (D-300): che cosa si sente in ogni scena. Il rosso è il gioco muto o la sirena a sproposito.
// PO-197 (D-322): nessun sottofondo. Si contano le sorgenti che non finiscono mai; il rosso è un brusio in giro continuo come quello di prima.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { effettoDi, pioggiaDi, type Istante } from '../src/resa/mappa3d/sonoro.ts';
import { avviaPioggia, componi, type Effetto } from '../src/resa/suoni.ts';

const base: Istante = { schermata: 'gioco', chiamata: '', urgente: false, ripresa: 'tutto', umore: 'calmo' };
describe('suoni delle scene', () => {
  it('piove solo quando piove, e al chiuso meno', () => {
    for (const r of ['tutto', 'curva_cinderwick', 'sala', 'strada_cinderwick']) expect(pioggiaDi(r)).toBe(0);
    expect(pioggiaDi('tutto', 'pioggia')).toBeGreaterThan(pioggiaDi('sala', 'pioggia')); expect(pioggiaDi('tutto', 'grandine')).toBeGreaterThan(pioggiaDi('tutto', 'pioggia'));
  });
  it('una chiamata nuova arriva via radio, la sirena solo se è urgente, e una volta sola', () => {
    const k = { ...base, chiamata: 'a' };
    expect(effettoDi(base, k)).toBe('radio'); expect(effettoDi(base, { ...k, urgente: true })).toBe('urgente'); expect(effettoDi(k, k)).toBeNull();
  });
  it('fischio finale e verdetto', () => {
    expect(effettoDi(base, { ...base, schermata: 'fischio' })).toBe('fischio');
    expect(effettoDi(base, { ...base, schermata: 'verbale', umore: 'fiero' })).toBe('bene'); expect(effettoDi(base, { ...base, schermata: 'verbale', umore: 'sconfitto' })).toBe('male');
  });
});

/** Un contesto audio finto che ricorda le sorgenti: quelle senza fine sono i giri continui e gli oscillatori mai fermati. */
function ascolta(fai: (c: BaseAudioContext, a: AudioNode) => unknown) {
  const sorgenti: { giro: boolean; loop?: boolean; buffer?: { duration: number }; fermata: boolean; partita: boolean }[] = [], par = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const nodo = (piu = {}) => ({ connect: (x: unknown) => x, gain: par(), frequency: par(), Q: par(), ...piu });
  const sorgente = (giro: boolean) => { const s = nodo({ giro, loop: false, fermata: false, partita: false, start() { s.partita = true; }, stop() { s.fermata = true; } }) as never as (typeof sorgenti)[number]; sorgenti.push(s); return s; };
  const c = { sampleRate: 100, currentTime: 0, createGain: () => nodo(), createBiquadFilter: () => nodo(), createOscillator: () => sorgente(false), createBufferSource: () => sorgente(true), createBuffer: (_: number, n: number, hz: number) => ({ duration: n / hz, getChannelData: () => new Float32Array(n) }) };
  fai(c as never, nodo() as never);
  return { partite: sorgenti.filter((s) => s.partita).length, senzaFine: sorgenti.filter((s) => s.partita && !s.fermata && (s.giro ? s.loop : true)).length };
}

describe('nessun sottofondo (PO-197)', () => {
  const EFFETTI: Effetto[] = ['tocco', 'conferma', 'posa', 'radio', 'urgente', 'fischio', 'bene', 'male', 'volo'];
  it('ogni effetto suona e poi finisce', () => { for (const e of EFFETTI) { const s = ascolta((c, a) => componi(c, a, e, 0)); expect(s.partite, e).toBeGreaterThan(0); expect(s.senzaFine, e).toBe(0); } });
  it('di continuo c\'è solo la pioggia, che parte muta', () => {
    let g: GainNode | undefined; expect(ascolta((c, a) => { g = avviaPioggia(c, a); }).senzaFine).toBe(1); expect(g!.gain.value).toBe(0);
  });
  it('tutto src/resa non ha altri suoni continui', () => {
    const file = readdirSync('src/resa', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(`src/resa/${f}`, 'utf8')).join('\n');
    expect(file.match(/\.loop = true/g)).toHaveLength(1); expect(file).not.toMatch(/new Audio\(|<audio/);
  });
  it('rosso: un brusio o un ronzio come quelli di prima si vedono', () => {
    expect(ascolta((c) => { const s = c.createBufferSource(); s.loop = true; s.start(); }).senzaFine).toBe(1);
    expect(ascolta((c) => { c.createOscillator().start(); }).senzaFine).toBe(1);
  });
});

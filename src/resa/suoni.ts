// I suoni del gioco (PO-175): tutti generati sul momento con Web Audio, nessun file e nessuna rete. Partono al primo tocco
// (i browser lo chiedono), tacciono con la pagina nascosta e si spengono col tasto. Niente dati di gioco: solo resa.
// PO-211: l'unico pezzo registrato è la sigla dell'apertura (sigla.ts), che passa da qui per il volume e il tasto.
// PO-197: nessun sottofondo. Folla, cori, città e ronzio della sala sono stati tolti; di continuo c'è solo la pioggia, quando piove.
import { Capacitor } from '@capacitor/core';
import { creaCaso } from '../logica/caso.ts';
import { sigla } from './sigla.ts';

export type Effetto = 'tocco' | 'conferma' | 'posa' | 'radio' | 'urgente' | 'fischio' | 'bene' | 'male' | 'volo';

const CHIAVE = 'vandelfalls-suoni', VOLUME = 0.7, /** il fondo sta sotto agli effetti */ SOTTO = 0.45;

function rumore(c: BaseAudioContext, secondi: number, seme: number, spento = 0): AudioBuffer {
  const caso = creaCaso(seme), b = c.createBuffer(1, Math.round(secondi * c.sampleRate), c.sampleRate), d = b.getChannelData(0);
  let rosa = 0; for (let i = 0; i < d.length; i++) { rosa = rosa * 0.86 + (caso.numero() * 2 - 1) * 0.5; d[i] = spento ? rosa * (1 - i / d.length) ** spento : rosa; }
  if (!spento && secondi > 1) { const n = Math.round(c.sampleRate * 0.25), base = d.length - n; for (let i = 0; i < n; i++) d[base + i] = d[base + i]! * (1 - i / n) + d[i]! * (i / n); } // la coda sfuma verso l'inizio: il giro non si sente
  return b;
}
const filtro = (c: BaseAudioContext, tipo: BiquadFilterType, hz: number, q = 0.7) => { const f = c.createBiquadFilter(); f.type = tipo; f.frequency.value = hz; f.Q.value = q; return f; };
const volume = (c: BaseAudioContext, v: number) => { const g = c.createGain(); g.gain.value = v; return g; };
/** Una nota: sale in fretta, scende fino a tacere. */
function nota(c: BaseAudioContext, a: AudioNode, quando: number, hz: number, dura: number, v: number, tipo: OscillatorType = 'sine', fine = hz) {
  const o = c.createOscillator(), g = volume(c, 0); o.type = tipo; o.frequency.setValueAtTime(hz, quando); o.frequency.exponentialRampToValueAtTime(fine, quando + dura);
  g.gain.setValueAtTime(0, quando); g.gain.linearRampToValueAtTime(v, quando + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, quando + dura); o.connect(g).connect(a); o.start(quando); o.stop(quando + dura + 0.02);
}
function soffio(c: BaseAudioContext, a: AudioNode, quando: number, dura: number, v: number, hz: number, fine = hz, q = 1) {
  const s = c.createBufferSource(), f = filtro(c, 'bandpass', hz, q), g = volume(c, 0); s.buffer = rumore(c, dura, 41); f.frequency.setValueAtTime(hz, quando); f.frequency.exponentialRampToValueAtTime(fine, quando + dura);
  g.gain.setValueAtTime(0, quando); g.gain.linearRampToValueAtTime(v, quando + dura * 0.3); g.gain.linearRampToValueAtTime(0, quando + dura); s.connect(f).connect(g).connect(a); s.start(quando);
}

/** Un effetto, scritto su un contesto qualsiasi (anche fuori tempo reale: così si misura). */
export function componi(c: BaseAudioContext, a: AudioNode, quale: Effetto, t: number) {
  if (quale === 'tocco') nota(c, a, t, 620, 0.06, 0.16, 'triangle', 420);
  else if (quale === 'conferma') { nota(c, a, t, 440, 0.12, 0.2, 'triangle'); nota(c, a, t + 0.08, 660, 0.2, 0.2, 'triangle'); }
  else if (quale === 'posa') { nota(c, a, t, 170, 0.16, 0.5, 'sine', 70); soffio(c, a, t, 0.07, 0.2, 1800); }
  else if (quale === 'radio') { soffio(c, a, t, 0.16, 0.5, 2400, 1700, 2); nota(c, a, t + 0.17, 1180, 0.09, 0.1, 'square'); nota(c, a, t + 0.29, 1480, 0.12, 0.1, 'square'); soffio(c, a, t + 0.42, 0.1, 0.35, 2100, 2100, 2); }
  else if (quale === 'urgente') for (const [i, hz] of [740, 560, 740, 560].entries()) nota(c, a, t + i * 0.2, hz, 0.22, 0.13, 'sawtooth');
  else if (quale === 'volo') soffio(c, a, t, 0.7, 0.3, 300, 900, 0.8);
  else if (quale === 'fischio') for (const [da, dura] of [[0, 0.24], [0.34, 0.24], [0.7, 0.85]] as const) { // tre fischi: la pallina fa tremare la nota
    const o = c.createOscillator(), m = c.createOscillator(), mg = volume(c, 90), g = volume(c, 0); o.frequency.value = 2350; m.frequency.value = 34; m.connect(mg).connect(o.frequency); o.connect(g).connect(a);
    g.gain.setValueAtTime(0, t + da); g.gain.linearRampToValueAtTime(0.16, t + da + 0.02); g.gain.setValueAtTime(0.16, t + da + dura - 0.06); g.gain.linearRampToValueAtTime(0, t + da + dura); for (const x of [o, m]) { x.start(t + da); x.stop(t + da + dura + 0.02); }
    soffio(c, a, t + da, dura, 0.12, 2600, 2600, 3);
  }
  else for (const [i, hz] of (quale === 'bene' ? [392, 494, 587, 784] : [392, 349, 294, 220]).entries()) { nota(c, a, t + i * 0.13, hz, i === 3 ? 0.8 : 0.3, 0.17, 'triangle'); nota(c, a, t + i * 0.13, hz / 2, i === 3 ? 0.8 : 0.3, 0.12); }
}

const leggi = () => { try { return localStorage.getItem(CHIAVE) !== 'no'; } catch { return true; } };
let acceso = leggi(), ctx: AudioContext | null = null, uscita: GainNode | null = null, pioggia: GainNode | null = null, quanta = 0;

/** L'unico suono continuo del gioco: la pioggia, muta finché non piove. */
export function avviaPioggia(c: BaseAudioContext, a: AudioNode): GainNode {
  const g = volume(c, 0), s = c.createBufferSource(); s.buffer = rumore(c, 5.7, 17); s.loop = true; s.connect(filtro(c, 'highpass', 1500)).connect(volume(c, 1.3)).connect(g).connect(a); s.start();
  return g;
}
function regola() {
  if (!ctx || !pioggia || !uscita) return; const t = ctx.currentTime;
  uscita.gain.setTargetAtTime(acceso ? VOLUME : 0, t, 0.05);
  pioggia.gain.setTargetAtTime(quanta * SOTTO, t, 0.6);
}
function sveglia() {
  if (!acceso || document.hidden) return;
  try {
    if (!ctx) { ctx = new AudioContext(); uscita = volume(ctx, 0); const freno = ctx.createDynamicsCompressor(); freno.threshold.value = -9; freno.ratio.value = 6; uscita.connect(freno).connect(ctx.destination); pioggia = avviaPioggia(ctx, uscita); }
    if (ctx.state !== 'running') void ctx.resume();
    regola(); void sigla.parti(ctx, uscita!);
  } catch { ctx = null; } // senza audio il gioco resta uguale
}

export function suona(quale: Effetto) { if (acceso && ctx && uscita && !document.hidden) componi(ctx, uscita, quale, ctx.currentTime + 0.01); }
/** Quanto piove nella scena, 0-1. */
export function piove(q: number) { quanta = q; regola(); }
export const suoniAccesi = () => acceso;
export function accendiSuoni(si: boolean) { acceso = si; try { localStorage.setItem(CHIAVE, si ? 'si' : 'no'); } catch { /* vale per questa volta */ } if (si) sveglia(); else regola(); }

/** Una volta all'avvio: il primo tocco sveglia l'audio (nell'app non serve), ogni pulsante ha il suo suono. */
export function preparaSuoni() {
  const app = Capacitor.isNativePlatform(); if (acceso) sigla.prepara(); if (app) sveglia();
  addEventListener('pointerdown', sveglia, { capture: true }); addEventListener('keydown', sveglia, { capture: true });
  addEventListener('click', (e) => { const b = (e.target as Element | null)?.closest?.('button, .cartello-nome'); if (!b || (b as HTMLButtonElement).disabled) return; suona(b.matches('.settore-punto, .cartello-nome') ? 'posa' : b.matches('.pulsante:not(.secondario):not(.piccolo), .opzione') ? 'conferma' : 'tocco'); }, { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx?.suspend(); else if (ctx || app) sveglia(); });
}

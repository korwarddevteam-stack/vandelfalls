// I suoni del gioco (PO-175): tutti generati sul momento con Web Audio, nessun file e nessuna rete. Partono al primo tocco
// (i browser lo chiedono), tacciono con la pagina nascosta e si spengono col tasto. Niente dati di gioco: solo resa.
import { creaCaso } from '../logica/caso.ts';

export type Effetto = 'tocco' | 'conferma' | 'posa' | 'radio' | 'urgente' | 'fischio' | 'bene' | 'male' | 'volo';
/** Quanto si sente ogni fondo, 0-1. */
export interface Fondo { folla: number; cori: number; citta: number; sala: number; pioggia: number }

const CHIAVE = 'vandelfalls-suoni', VOLUME = 0.7, /** il fondo sta sotto agli effetti */ SOTTO = 0.45, HZ = 22050;
/** I cori della curva: un motivo inventato di otto battute da mezzo secondo (semitoni, null = pausa). */
const MOTIVO: (number | null)[] = [0, 0, 3, null, 5, 3, 0, null, 0, 0, 3, null, 2, 0, -2, null];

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

/** Il coro di una curva, otto secondi che si ripetono: voci un po' stonate fra loro, tamburo e un po' di eco. */
export async function coro(): Promise<AudioBuffer> {
  const giri = 2, L = MOTIVO.length * 0.5, c = new OfflineAudioContext(1, giri * L * HZ, HZ), eco = c.createConvolver(), dentro = volume(c, 1), caso = creaCaso(175); eco.buffer = rumore(c, 1.3, 7, 3);
  dentro.connect(volume(c, 0.5)).connect(c.destination); dentro.connect(eco).connect(volume(c, 0.35)).connect(c.destination);
  const forme = [[520, 5, 1], [950, 7, 0.6], [2300, 6, 0.14]].map(([hz, q, v]) => { const f = filtro(c, 'bandpass', hz!, q!); f.connect(volume(c, v!)).connect(dentro); return f; });
  for (let g = 0; g < giri; g++) MOTIVO.forEach((semi, i) => {
    const t = g * L + i * 0.5; if (i % 2 === 0 || i % 8 === 7) nota(c, dentro, t, 105, 0.22, 0.75, 'sine', 48);
    if (semi === null) return;
    for (let k = 0; k < 9; k++) {
      const o = c.createOscillator(), v = volume(c, 0), qui = t + caso.numero() * 0.06; o.type = 'sawtooth'; o.frequency.value = 147 * 2 ** ((semi + (k % 3 === 2 ? 12 : 0)) / 12) * (0.985 + caso.numero() * 0.03);
      v.gain.setValueAtTime(0, qui); v.gain.linearRampToValueAtTime(0.1, qui + 0.07); v.gain.setValueAtTime(0.1, qui + 0.3); v.gain.linearRampToValueAtTime(0, qui + 0.5); for (const f of forme) v.connect(f); o.connect(v); o.start(qui); o.stop(qui + 0.52);
    }
  });
  const due = await c.startRendering(), uno = c.createBuffer(1, L * HZ, HZ); uno.copyToChannel(due.getChannelData(0).subarray(L * HZ), 0); return uno; // il secondo giro porta già la coda del primo
}

const leggi = () => { try { return localStorage.getItem(CHIAVE) !== 'no'; } catch { return true; } };
let acceso = leggi(), ctx: AudioContext | null = null, uscita: GainNode | null = null, voci: Record<keyof Fondo, GainNode> | null = null, voluto: Fondo = { folla: 0, cori: 0, citta: 0, sala: 0, pioggia: 0 };

function fondi(c: AudioContext, a: AudioNode): Record<keyof Fondo, GainNode> {
  const giro = (b: AudioBuffer) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; }, g = { folla: volume(c, 0), cori: volume(c, 0), citta: volume(c, 0), sala: volume(c, 0), pioggia: volume(c, 0) };
  for (const x of Object.values(g)) x.connect(a);
  const brusio = giro(rumore(c, 5.3, 3)), onda = c.createOscillator(), quanto = volume(c, 0.35), gonfia = volume(c, 1); onda.frequency.value = 0.13; onda.connect(quanto).connect(gonfia.gain); onda.start();
  brusio.connect(filtro(c, 'bandpass', 620, 0.8)).connect(gonfia).connect(g.folla); brusio.connect(filtro(c, 'bandpass', 1300, 1.2)).connect(volume(c, 0.5)).connect(gonfia);
  giro(rumore(c, 6.1, 5)).connect(filtro(c, 'lowpass', 170)).connect(volume(c, 1.6)).connect(g.citta);
  const ronzio = c.createOscillator(); ronzio.frequency.value = 98; ronzio.connect(volume(c, 0.08)).connect(g.sala); ronzio.start(); giro(rumore(c, 4.7, 11)).connect(filtro(c, 'bandpass', 2600, 0.6)).connect(volume(c, 0.05)).connect(g.sala);
  giro(rumore(c, 5.7, 17)).connect(filtro(c, 'highpass', 1500)).connect(volume(c, 1.3)).connect(g.pioggia);
  void coro().then((b) => giro(b).connect(filtro(c, 'lowpass', 2600)).connect(g.cori)).catch(() => { /* senza coro resta il brusio */ });
  return g;
}
function regola() {
  if (!ctx || !voci || !uscita) return; const t = ctx.currentTime;
  uscita.gain.setTargetAtTime(acceso ? VOLUME : 0, t, 0.05);
  for (const k of Object.keys(voci) as (keyof Fondo)[]) voci[k].gain.setTargetAtTime(voluto[k] * SOTTO, t, 0.6);
}
function sveglia() {
  if (!acceso || document.hidden) return;
  try {
    if (!ctx) { ctx = new AudioContext(); uscita = volume(ctx, 0); const freno = ctx.createDynamicsCompressor(); freno.threshold.value = -9; freno.ratio.value = 6; uscita.connect(freno).connect(ctx.destination); voci = fondi(ctx, uscita); }
    if (ctx.state !== 'running') void ctx.resume();
    regola();
  } catch { ctx = null; } // senza audio il gioco resta uguale
}

export function suona(quale: Effetto) { if (acceso && ctx && uscita && !document.hidden) componi(ctx, uscita, quale, ctx.currentTime + 0.01); }
export function sottofondo(f: Fondo) { voluto = f; regola(); }
export const suoniAccesi = () => acceso;
export function accendiSuoni(si: boolean) { acceso = si; try { localStorage.setItem(CHIAVE, si ? 'si' : 'no'); } catch { /* vale per questa volta */ } if (si) sveglia(); else regola(); }

/** Una volta all'avvio: il primo tocco sveglia l'audio, ogni pulsante ha il suo suono. */
export function preparaSuoni() {
  addEventListener('pointerdown', sveglia, { capture: true }); addEventListener('keydown', sveglia, { capture: true });
  addEventListener('click', (e) => { const b = (e.target as Element | null)?.closest?.('button, .cartello-nome'); if (!b || (b as HTMLButtonElement).disabled) return; suona(b.matches('.settore-punto, .cartello-nome') ? 'posa' : b.matches('.pulsante:not(.secondario):not(.piccolo), .opzione') ? 'conferma' : 'tocco'); }, { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx?.suspend(); else if (ctx) sveglia(); });
}

// La sigla del gioco (PO-211, D-347): si sente una volta sola, all'apertura, e mai durante le partite. Nell'app parte da sola; nel browser
// al primo tocco, perché prima i browser non lasciano suonare. Resta sulle schermate di apertura e, appena si entra in una serata,
// sfuma in poco più di mezzo secondo e non torna finché il gioco non si riapre. La spegne lo stesso tasto degli altri suoni.
// Rossi: C211S01 = niente sigla; C211S02 = va avanti anche in partita.
import { spento } from '../interruttori.ts';

const APERTURA = new Set(['titolo', 'crediti', 'privacy', 'conferma', 'genere', 'citta']);
export const siglaQui = (schermata: string): boolean => spento('C211S02') || APERTURA.has(schermata);

export type StatoSigla = 'attesa' | 'suona' | 'finita';
const SFUMA = 0.6, /** più piano degli effetti */ LIVELLO = 0.75, /** il primo tocco può già aprire una partita: si aspetta di saperlo */ RESPIRO = 250;

/** Una sigla: `carica` porta il file. Separata dalla pagina, così si prova senza browser. */
export function creaSigla(carica: () => Promise<ArrayBuffer>, segna: (s: StatoSigla) => void = () => {}) {
  let stato: StatoSigla = 'attesa', dati: Promise<ArrayBuffer> | null = null, partenza = false, sorgente: AudioBufferSourceNode | null = null, livello: GainNode | null = null, ctx: BaseAudioContext | null = null;
  const passa = (s: StatoSigla) => { stato = s; segna(s); };
  const prepara = () => { if (!spento('C211S01')) { dati ??= carica(); dati.catch(() => {}); } };
  return {
    prepara, stato: () => stato,
    /** L'audio è sveglio: se siamo ancora all'apertura, la sigla parte. */
    async parti(c: BaseAudioContext, uscita: AudioNode) {
      if (stato !== 'attesa' || partenza || spento('C211S01')) return;
      partenza = true;
      try {
        prepara(); const [b] = await Promise.all([dati!.then((x) => c.decodeAudioData(x.slice(0))), new Promise((ok) => setTimeout(ok, RESPIRO))]);
        if ((stato as StatoSigla) !== 'attesa') return;
        ctx = c; livello = c.createGain(); livello.gain.value = LIVELLO; sorgente = c.createBufferSource(); sorgente.buffer = b;
        sorgente.onended = () => passa('finita'); sorgente.connect(livello).connect(uscita); sorgente.start(); passa('suona');
      } catch { passa('finita'); } // senza file o senza audio il gioco resta uguale
    },
    /** La schermata è cambiata: fuori dall'apertura la sigla sfuma, o non parte più. */
    schermata(s: string) {
      if (stato === 'finita' || siglaQui(s)) return;
      if (sorgente && livello && ctx) { const t = ctx.currentTime; livello.gain.setValueAtTime(LIVELLO, t); livello.gain.linearRampToValueAtTime(0, t + SFUMA); sorgente.stop(t + SFUMA); }
      passa('finita');
    },
  };
}

export const sigla = creaSigla(async () => {
  const r = await fetch(new URL('./sigla/sigla.mp3', import.meta.url)); if (!r.ok) throw new Error(`sigla: ${r.status}`);
  return r.arrayBuffer();
}, (s) => { if (typeof document !== 'undefined') document.documentElement.dataset.sigla = s; });

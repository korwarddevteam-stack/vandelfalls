// Prova 3D (PO-171, D-287): la regia dell'episodio 1. Dice, dallo stato salvato della partita, che cosa si vede nella scena:
// ogni chiamata mette in scena il suo fatto e ogni risposta lascia una traccia. Funzioni pure: si legge lo stato, non lo si
// calcola; dopo una ricarica la scena è la stessa. I fatti sono quelli dei testi già approvati (data/testi/it/e01.json).
import type { InCorso } from '../../logica/missione.ts';
import type { Disposizione } from '../../logica/tipi.ts';
import type { NomeRipresa } from './luoghi.ts';

/** Che cosa c'è in scena oltre a stadio, città e gente. */
export interface Scena3D {
  /** il corteo da Kiln */ corteo: 'cammina' | 'scortato' | 'fermo';
  /** i due pullman dello Skyfield */ pullman: null | 'arrivano' | 'lontani' | 'tornelli';
  /** «KILLJOY AD INTERIM» in curva Skyfield */ striscione: boolean;
  /** fumogeni in curva Kiln, 0-3 */ fumo: number;
  /** porta di servizio sul piazzale */ porta: null | 'forzata' | 'chiusa';
  /** due furgoni del comando in arrivo */ rinforzi: boolean;
  /** il Fabbro alla balaustra della curva Kiln */ capo: boolean;
  /** luce sulla tribuna del presidente */ tribuna: boolean;
  /** gruppi di Kiln verso la strada di Skyfield */ incrocio: null | 'gruppi' | 'chiuso' | 'contatto';
  troupe: boolean; bancarella: boolean; ambulanza: boolean; gelati: boolean; rifiuti: boolean; tram: boolean;
  /** il bandierone di Kiln e le api */ api: null | 'sciame' | 'ammainato' | 'libero';
  /** la curva Skyfield al buio */ buio: boolean;
  /** si gioca, o il gioco è fermo */ gioco: boolean;
  /** quanta gente sul piazzale, 0-3 */ piazzale: number;
}
type Cambio = Partial<Scena3D>;

const VUOTA: Scena3D = { corteo: 'cammina', pullman: null, striscione: false, fumo: 0, porta: null, rinforzi: false, capo: false, tribuna: false, incrocio: null,
  troupe: false, bancarella: false, ambulanza: false, gelati: false, rifiuti: false, tram: false, api: null, buio: false, gioco: true, piazzale: 1 };

interface Voce { ripresa?: NomeRipresa; prima: Cambio; dopo: Record<string, Cambio> }
/** Chiamata per chiamata: l'inquadratura (se non è quella del settore), il fatto, e che cosa resta dopo ogni risposta. */
export const REGIA: Record<string, Voce> = {
  corteo_partito: { prima: {}, dopo: { scorta: { corteo: 'scortato' }, ferma: { corteo: 'fermo' }, osserva: {} } },
  ufficio_insiste: { prima: { piazzale: 2 }, dopo: { asseconda: { piazzale: 3 }, ignora: { piazzale: 1 } } },
  pullman: { prima: { pullman: 'arrivano' }, dopo: { conta: { pullman: 'lontani' }, aspetta: { pullman: 'tornelli', piazzale: 2 } } },
  rinforzi: { ripresa: 'piazzale', prima: {}, dopo: { chiedi: { rinforzi: true }, rifiuta: {} } },
  striscione: { prima: { striscione: true }, dopo: { rimuovi: { striscione: false }, lascia: {}, ridi: {} } },
  fumogeni: { prima: { fumo: 2 }, dopo: { spegni: { fumo: 0 }, sospendi: { fumo: 0, gioco: false }, lascia_fumo: { fumo: 3 } } },
  porta_servizio: { prima: { porta: 'forzata', piazzale: 2 }, dopo: { presidia: { porta: 'chiusa', piazzale: 1 }, finta: {} } },
  presidente: { ripresa: 'tribuna', prima: { tribuna: true }, dopo: { vai: {}, manda_vice: { piazzale: 2 }, aspetti: {} } },
  capo_curva: { prima: { capo: true }, dopo: { mediatore: {}, nessuna: {}, ascolta: {} } },
  pareggio: { ripresa: 'campo', prima: { gioco: false }, dopo: { trattieni: {}, insieme: { piazzale: 3 } } },
  incrocio: { ripresa: 'incrocio', prima: { incrocio: 'gruppi' }, dopo: { chiudi: { incrocio: 'chiuso' }, scorrere: { incrocio: 'contatto' } } },
  lavezzari: { prima: { piazzale: 2 }, dopo: { accetta: { piazzale: 1 }, annota: {} } },
  troupe: { prima: { troupe: true }, dopo: { intervista: { piazzale: 3 }, niente: {} } },
  sciarpe: { prima: { bancarella: true }, dopo: { paga: {}, non_paga: {} } },
  imp_ambulanza: { prima: { ambulanza: true, pullman: 'arrivano' }, dopo: { apri_varco: { ambulanza: false, pullman: 'lontani' }, scendete: { ambulanza: false }, passeranno: {} } },
  imp_buio: { prima: { buio: true }, dopo: { torce: {}, speaker: {}, buio_resta: { buio: false } } },
  imp_tram: { prima: { tram: true, piazzale: 3 }, dopo: { a_piedi: { piazzale: 1 }, dividi: { tram: false, piazzale: 2 }, sostitutivo: {} } },
  imp_gelati: { prima: { gelati: true, piazzale: 2 }, dopo: { allontana_gelataio: { gelati: false, piazzale: 1 }, coni_col_biglietto: { piazzale: 1 }, finiscano_coni: { gelati: false } } },
  imp_api: { prima: { api: 'sciame' }, dopo: { apicoltore: { api: 'libero' }, ammaina: { api: 'ammainato' }, decidano_api: {} } },
  imp_rifiuti: { prima: { rifiuti: true, corteo: 'fermo' }, dopo: { camion_piazzale: { rifiuti: false, corteo: 'cammina' }, accosta: { corteo: 'cammina' }, giro_cassonetti: {} } },
};
/** Le varianti (D-241) raccontano lo stesso fatto con altre parole: «fumogeni_v» vale «fumogeni». */
const voce = (id: string): Voce | undefined => REGIA[id] ?? REGIA[id.replace(/_v$/, '')];

/** Restano anche nell'ondata dopo: lo striscione lasciato appeso, la porta chiusa, i rinforzi arrivati. */
const RESTANO = ['striscione', 'porta', 'rinforzi'] as const;

/** La scena dopo le risposte già date, più il fatto della chiamata aperta. */
export function scenaDi(ic: Pick<InCorso, 'ondata' | 'scelte'> | null, chiamata?: string): Scena3D {
  let s: Scena3D = { ...VUOTA };
  let ondata = 1;
  for (const x of ic?.scelte ?? []) {
    if (x.ondata !== ondata) { ondata = x.ondata; s = { ...VUOTA, ...Object.fromEntries(RESTANO.map((k) => [k, s[k]])) }; }
    const v = voce(x.chiamata);
    if (v) s = { ...s, ...v.prima, ...v.dopo[x.opzione] };
  }
  if (ic && ic.ondata !== ondata) s = { ...VUOTA, ...Object.fromEntries(RESTANO.map((k) => [k, s[k]])) };
  return { ...s, ...(chiamata ? voce(chiamata)?.prima : {}) };
}

/** Da dove si guarda la chiamata: l'inquadratura scritta nella regia, altrimenti il settore, altrimenti tutto. */
export const ripresaDi = (chiamata: string, settore?: string): NomeRipresa => voce(chiamata)?.ripresa ?? ((settore ?? 'tutto') as NomeRipresa);

export type Momento = 1 | 2 | 3;
export interface Quadro { ripresa: NomeRipresa; titolo?: string; testo?: string; /** cortina di fumo davanti */ cortina?: boolean; /** scena com'era a quella scelta */ scelta?: number }
export interface Vista3D {
  momento: Momento; scena: Scena3D; ripresa: NomeRipresa; cortina?: boolean;
  /** film: niente cartelli dei settori, la scena occupa tutto lo schermo */ film?: boolean;
  presenze?: Disposizione | null;
}

/** Film d'apertura: cinque quadri, didascalie in data/testi/it/regia-e01.json. */
export const APERTURA: Quadro[] = [
  { ripresa: 'citta', testo: 'home.premessa', cortina: true },
  { ripresa: 'fonderie', titolo: 'regia.kiln.titolo', testo: 'regia.kiln' },
  { ripresa: 'collina', titolo: 'regia.skyfield.titolo', testo: 'regia.skyfield' },
  { ripresa: 'stadio', titolo: 'e01.titolo', testo: 'regia.derby' },
];
/** Stacco all'inizio di ogni ondata: il momento della giornata, coi testi già approvati («e01.ondataN», «.i»). */
export const staccoDi = (n: number): Quadro[] => [{ ripresa: n === 1 ? 'citta' : n === 2 ? 'stadio' : 'incrocio', titolo: `e01.ondata${n}`, testo: `e01.ondata${n}.i` }];

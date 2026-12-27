// Scena 3D (PO-171, D-287): la regia dell'episodio 1. Dice, dallo stato salvato della partita, che cosa si vede nella scena:
// ogni chiamata mette in scena il suo fatto e ogni risposta lascia una traccia. Funzioni pure: si legge lo stato, non lo si
// calcola; dopo una ricarica la scena è la stessa. I fatti sono quelli dei testi già approvati (data/testi/it/e01.json).
import type { InCorso } from '../../logica/missione.ts';
import type { Missione } from '../../logica/tipi.ts';
import type { ChiInSala } from './sala3d.ts';
import type { Umore } from './personaggi.ts';
import { follaDellOndata, type Folla } from '../folla.ts';
import type { Cose } from './comparse.ts';
import { battutaDi } from './copione.ts';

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

interface Voce { ripresa?: string; prima: Cambio; dopo: Record<string, Cambio> }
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

/** Da dove si guarda la chiamata: l'inquadratura scritta nella regia, altrimenti il settore. Senza settore: «fatto» = dove il
 *  copione mette il fatto (Mappa3D), nell'episodio 1 la mappa intera. */
export const ripresaDi = (ep: string, chiamata: string, settore?: string): string => (ep === 'e01' ? voce(chiamata)?.ripresa : undefined) ?? settore ?? (ep === 'e01' ? 'tutto' : 'fatto');

/** La luce: 1 tramonto, 2 notte coi fari accesi, 3 notte a partita finita. */
export type Momento = 1 | 2 | 3;
export function luceDi(m: Missione, ondata: number, folla: Folla): Momento {
  const n = folla.spalti === 'pieni' ? 2 : folla.spalti === 'deflusso' ? 3 : folla.spalti === 'arrivo' ? 1 : ondata === 1 ? 1 : ondata >= m.ondate.length ? 3 : 2;
  return n === 1 && m.mappa.ora === 'notte' ? 2 : n;
}
export interface Quadro { ripresa: string; titolo?: string; testo?: string; /** seconda riga, più piccola */ sotto?: string; /** cortina di fumo davanti */ cortina?: boolean; /** scena com'era a quella scelta */ scelta?: number; /** che cosa si vede in quel posto */ cose?: Cose }
export interface Vista3D {
  ondata: number; ripresa: string; /** PO-199: la città intera, ma coi soli cartelli dei posti accesi */ soloAccesi?: boolean; cortina?: boolean; /** gente e mezzi messi dal quadro */ cose?: Cose | undefined;
  /** le scelte che la scena racconta */ storia: Pick<InCorso, 'ondata' | 'scelte'> | null; /** la chiamata a cui si sta rispondendo */ aperta?: { id: string; settore?: string | undefined } | undefined;
  /** chi c'è in sala operativa e come sta */ chi?: ChiInSala; umore?: Umore; umoreVice?: Umore; /** in sala si chiacchiera */ parla?: boolean;
  /** luci che si spengono, 0-1 */ spento?: number; /** la scena si gira col dito anche senza cartelli */ gira?: boolean; /** ci si arriva di taglio, senza volo */ taglio?: boolean; /** ritocchi alla scena (guida) */ scena?: Partial<Scena3D>;
  /** rapporto di fine ondata: solo i nomi dei settori con la loro situazione, niente comandi */ esito?: boolean;
  /** piovono coriandoli sullo stadio (schermata iniziale, serata riuscita, finale) */ festa?: boolean;
  /** film: niente cartelli dei settori, la scena occupa tutto lo schermo */ film?: boolean;
}

/** Film d'apertura. Episodio 1: quattro quadri, didascalie in data/testi/it/regia_e01.json; gli altri: due (aperturaDi). */
export const APERTURA: Quadro[] = [
  { ripresa: 'citta', testo: 'home.premessa', cortina: true },
  { ripresa: 'fonderie', titolo: 'regia.kiln.titolo', testo: 'regia.kiln' },
  { ripresa: 'collina', titolo: 'regia.skyfield.titolo', testo: 'regia.skyfield' },
  { ripresa: 'stadio', titolo: 'e01.titolo', testo: 'regia.derby' },
];
/** Gli altri episodi (PO-174): il titolo sulla città, poi il posto della serata. Didascalie in data/testi/it/aperture3d.json. */
/** Per ogni episodio: il posto e che cosa ci si vede (parole di comparse.ts). */
export const POSTO_APERTURA: Record<string, string> = {
  e02: 'stazione fila:osp:22', e03: 'quartiere gente:n:8', e04: 'mercato gente:n:20 gente:kiln:12 bandiera:kiln', e05: 'tornelli steward:6 fila:n:16', e06: 'piazza_concerto folla:n:40',
  e07: 'viale_stazione gente:osp:16', e08: 'curva_cinderwick', e09: 'tangenziale grigio auto:3', e10: 'curva_larkspire', e11: 'quartiere fila:kiln:22',
  e12: 'piazza_comune fila:n:18', e13: 'piazza_concerto folla:n:44', e14: 'biglietteria fila:n:26', e15: 'stazione gente:osp:16 gente:kiln:10', e16: 'magazzino tizio:kiln',
  e17: 'piazza_municipio folla:n:50', e18: 'retro_tribuna tizio', e19: 'magazzino scura', e20: 'strada_cinderwick', e21: 'ex_fonderia gente:kiln:12',
  e22: 'piazza_municipio fila:kiln:26', e23: 'casello pullman:osp:3', e24: 'sala', e25: 'zona_rossa auto:4', e26: 'tribuna_autorita',
  e27: 'curva_cinderwick', e28: 'banchine polizia:6', e29: 'banchine scura polizia:4', e30: 'piazza_municipio folla:kiln:40 bandiera:kiln', e31: 'tribuna_autorita',
  e32: 'strada_larkspire fila:sky:24', e33: 'tornelli polizia:6 fila:n:14', e34: 'tribuna_autorita', e35: 'perimetro_banca gente:n:16 auto:3', e36: 'cantiere_stadio_nuovo',
};
export const aperturaDi = (m: Missione): Quadro[] => {
  if (m.id === 'e01') return APERTURA;
  const [ripresa = 'stadio', ...cose] = (POSTO_APERTURA[m.id] ?? 'stadio').split(' ');
  return [{ ripresa: 'citta', titolo: `${m.id}.titolo`, testo: `apertura.${m.id}.1`, cortina: true }, { ripresa, testo: `apertura.${m.id}.2`, ...(cose.length ? { cose: { [ripresa]: cose } } : {}) }];
};
/** Chi può già essere lì quando l'ondata comincia. */
const ATTESA = /\b(gente|folla|fila|festa|banda|pullman|pulmini)\b/;
/** Le ondate il cui testo parla di gente o mezzi che nessun fatto mette in quel posto. */
const STACCHI: Record<string, string> = {
  'e04.3': 'fila:kiln:20', 'e06.4': 'folla:n:40', 'e08.4': 'fila:kiln:24', 'e09.4': 'fila:osp:20', 'e12.4': 'folla:kiln:30', 'e13.4': 'auto:4 gente:n:14',
  'e16.4': 'grigio', 'e19.2': 'polizia:8 furgone', 'e19.4': 'fila:kiln:20', 'e23.4': 'pullman:osp:2', 'e32.4': 'fila:kiln:26',
};
/** Stacco all'inizio di ogni ondata: il momento della giornata, coi testi già approvati («eNN.ondataN», «.i»). Si guarda il posto
 *  del primo fatto dell'ondata; a partita in corso, lo stadio. */
export function staccoDi(m: Missione, n: number): Quadro[] {
  const primo = m.ondate[n - 1]?.eventi[0], settore = primo && primo.tipo !== 'curva' ? primo.settore : 'stadio';
  const ripresa = m.id === 'e01' ? (n === 1 ? 'citta' : n === 2 ? 'campo' : 'incrocio') : settore === 'stadio' && follaDellOndata(m, n).spalti === 'pieni' ? 'campo' : settore; // PO-200: si gioca, e si vede
  // Il posto non resta vuoto (PO-174): la gente e i mezzi del primo fatto dell'ondata in quel posto, senza il fatto stesso
  const fatto = m.id === 'e01' ? undefined : m.ondate[n - 1]?.chiamate?.find((c) => c.settore === ripresa && ATTESA.test(battutaDi(m.id, c.id)?.prima ?? ''));
  const cose = STACCHI[`${m.id}.${n}`]?.split(' ') ?? (fatto ? battutaDi(m.id, fatto.id)!.prima.split(/\s+/).filter((x) => ATTESA.test(x) && !x.includes('@')) : []);
  return [{ ripresa, titolo: `${m.id}.ondata${n}`, testo: `${m.id}.ondata${n}.i`, ...(cose.length ? { cose: { [ripresa]: cose } } : {}) }];
}

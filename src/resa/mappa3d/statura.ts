// 3D (PO-201): una scala sola per tutte le persone in scena. Chi conta nella storia si riconosce dal segnale sopra la testa, non
// perché è più grande degli altri: vicino agli spettatori un uomo alto il doppio sembrava un gigante.
// Conta l'ingombro che si vede: berretto e contorno nero ingrossano chi sta in primo piano, gli spettatori non li hanno. Per questo
// chi è in divisa, chi gioca e chi conta nella storia è un filo più basso della media del pubblico (guardiano: tests/statura-po201).
/** Quanto si gonfia la sagoma per il contorno d'inchiostro, in parti dell'altezza. */
export const TRATTO = 0.014;
export const STATURA = { /** la più bassa e la più alta fra gli adulti */ min: 1.9, max: 2.3, gente: 2, divisa: 1.95, calciatore: 1.95, bimbo: 1.3,
  /** spettatori: da spalti a spalti + vario */ spalti: 2.05, vario: 0.25, /** cortei */ corteo: 1.9, passo: 0.2 } as const;

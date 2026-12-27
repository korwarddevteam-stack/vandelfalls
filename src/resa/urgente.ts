// D-129 (PO-112): la regola di «Urgente!» prima del PO-193, tenuta solo per il rosso C193C01 (Ondata.tsx) e per il confronto nei test: un
// evento in corso sul settore della chiamata, nella sua ondata, con pressione almeno 4, anche se il posto è già coperto.
import { spento } from '../interruttori.ts';
import { valuta } from '../logica/condizioni.ts';
import type { Chiamata, Missione, Variabili } from '../logica/tipi.ts';

export const URGENTE_DA = 4;
export function urgente(m: Missione, c: Chiamata, variabili?: Variabili): boolean {
  const ondata = m.ondate.find((o) => o.chiamate?.some((x) => x.id === c.id));
  const vale = (e: { se?: Parameters<typeof valuta>[0] }) => !e.se || spento('C50S01') || (!!variabili && valuta(e.se, variabili)); // C21-09
  return !!c.settore && (ondata?.eventi ?? []).some((e) => e.settore === c.settore && e.pressione >= URGENTE_DA && vale(e));
}

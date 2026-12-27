// Icone dell'interfaccia: solo lucide-react (ISC, vedi CREDITI.md). Nessun simbolo di polizie, club o
// luoghi reali (REGOLE_PLAY §3). Gli id vengono dai dati: un id sconosciuto ha l'icona generica.
import { Ambulance, Building2, CarFront, Construction, Crown, Dog, FileText, Flag, Globe, HardHat, Handshake, House, MapPin, MessageSquare, Phone, Radio, Route, Ship, Store, Ticket, TrainFront, UserRound, Users, Warehouse, type LucideIcon } from 'lucide-react';

const RISORSE: Record<string, LucideIcon> = { squadre: Users, steward: HardHat, mediatore: Handshake, transenne: Construction, soccorso: Ambulance, cinofili: Dog, municipale: CarFront };

// Fonte → icona per parola contenuta nell'id (centrale_radio, voci_in_rete, …).
const FONTI: [RegExp, LucideIcon][] = [
  [/radio/, Radio], [/rete|social/, Globe], [/telefon/, Phone], [/informatore/, UserRound], [/ufficio|verbale|rapporto/, FileText],
];

export const iconaRisorsa = (id: string): LucideIcon => RISORSE[id] ?? UserRound;
/** PO-198: che posto è, per tipo di settore. */
const LUOGHI: Record<string, LucideIcon> = { curva: Flag, strada: Route, piazzale: Users, piazza: Building2, tornelli: Ticket, stazione: TrainFront, quartiere: House, magazzino: Warehouse, tribuna: Crown, porto: Ship, cantiere: Construction, mercato: Store };
export const iconaLuogo = (tipo: string): LucideIcon => LUOGHI[tipo] ?? MapPin;
export const iconaFonte = (id: string): LucideIcon => FONTI.find(([re]) => re.test(id))?.[1] ?? MessageSquare;

export function Icona(p: { di: LucideIcon; etichetta?: string }) {
  const I = p.di;
  return <I className="icona" aria-hidden={p.etichetta ? undefined : true} aria-label={p.etichetta} strokeWidth={2} />;
}

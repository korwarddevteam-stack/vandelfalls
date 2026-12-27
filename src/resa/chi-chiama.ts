// Chi chiama alla radio, dalla fonte: pochi tipi (radio della centrale o del comando, telefono, rete e giornali, il vice, gli uffici e
// i club). Decide l'icona e la figura accanto al messaggio. Persone e luoghi inventati.
import { FileText, Globe, Phone, Radio, type LucideIcon } from 'lucide-react';

type Chi = 'radio' | 'telefono' | 'rete' | 'vice' | 'ufficio';
const RADIO = ['centrale_radio', 'comando', 'viabilita', 'struttura_vertice'];
const RETE = ['voci_in_rete', 'stampa_locale', 'cronista', 'messaggio_anonimo'];
const UFFICI = ['ufficio_', 'club_', 'ferrovie', 'biglietteria', 'sindacato_steward', 'organizzatori_', 'segreteria_comune', 'cerimoniale', 'servizio_ordine', 'gemellati'];
export const chiDi = (fonte: string): Chi => (fonte === 'vice' ? 'vice' : RADIO.includes(fonte) ? 'radio' : RETE.includes(fonte) ? 'rete'
  : UFFICI.some((u) => fonte.startsWith(u)) ? 'ufficio' : 'telefono');

const ICONE_CHI: Record<Exclude<Chi, 'vice'>, LucideIcon> = { radio: Radio, telefono: Phone, rete: Globe, ufficio: FileText };
/** C22-09: l'icona di chi chiama per la fonte (null per il vice). */
export const iconaChi = (fonte: string): LucideIcon | null => { const chi = chiDi(fonte); return chi === 'vice' ? null : ICONE_CHI[chi]; };

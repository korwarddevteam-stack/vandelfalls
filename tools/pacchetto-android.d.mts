export function fileDelPacchetto(elenco: string): Record<string, string>;
export function fileDellaBuild(cartella: string): Record<string, string>;
export function controllaPacchetto(pacchetto: Record<string, string>, build: Record<string, string>): string[];
export function controllaSorgente(capacitor: string, ci: string): string[];

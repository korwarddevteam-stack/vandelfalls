// PO-213: il mezzo fermo si vede come un autobus (ruote, niente binari, mezzi3d.ts): i testi non lo chiamano tram.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const TRAM = /\btram\b/i, CARTELLA = 'data/testi/it/';
const conTram = (testi: Record<string, string>) => Object.entries(testi).filter(([, v]) => TRAM.test(v)).map(([k]) => k);
it('nessun testo del gioco dice «tram» dove si vede un autobus', () => {
  const trovati = readdirSync(CARTELLA).filter((f) => f.endsWith('.json')).flatMap((f) => conTram(JSON.parse(readFileSync(CARTELLA + f, 'utf8')) as Record<string, string>));
  expect(trovati).toEqual([]);
  expect(conTram({ prima: '«Capo, il tram si è fermato davanti al piazzale.»' })).toEqual(['prima']); // il guardiano vede la frase di prima
});

// PO-207 (D-341): l'app Android passa al gioco il tasto indietro. Il comportamento si prova in tools/partita-3d.mjs e, sull'emulatore, in tools/prova-app.mjs.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const attivita = readFileSync('android/app/src/main/java/com/korward/vandelfalls/MainActivity.java', 'utf8'), pagina = readFileSync('src/resa/indietro.ts', 'utf8');
const collegata = (java: string, ts: string) => /addCallback\(this, new OnBackPressedCallback\(true\)/.test(java) && java.includes('window.__indietro()') && java.includes('moveTaskToBack(true)') && ts.includes('.__indietro = ');

it('il tasto indietro di Android arriva al gioco', () => expect(collegata(attivita, pagina)).toBe(true));
it('rosso: l\'attività vuota di prima, o la pagina che non risponde, si vedono', () => {
  expect(collegata('public class MainActivity extends BridgeActivity {}', pagina)).toBe(false);
  expect(collegata(attivita, pagina.replace('.__indietro = ', '.__altro = '))).toBe(false);
});

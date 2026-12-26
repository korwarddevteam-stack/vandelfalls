// PO-195: l'app Android porta lo stesso gioco in 3D del sito (tools/pacchetto-android.mjs).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { controllaPacchetto, controllaSorgente, fileDelPacchetto } from '../tools/pacchetto-android.mjs';

const capacitor = readFileSync('capacitor.config.json', 'utf8'), ci = readFileSync('.github/workflows/catene.yml', 'utf8');
const build = { 'index.html': '0000aaaa', 'assets/Mappa3D-x1.js': '0000bbbb' };

describe('app Android in 3D (PO-195)', () => {
  it('configurazione e CI costruiscono l\'app dalla build del sito', () => { expect(controllaSorgente(capacitor, ci)).toEqual([]); });
  it('rosso: la configurazione di prima (dist, vite build) si vede', () => {
    expect(controllaSorgente(capacitor.replace('dist-3d', 'dist'), ci)).toHaveLength(1);
    expect(controllaSorgente(capacitor, ci.replaceAll('npm run android', 'npx vite build'))).toHaveLength(2);
    expect(controllaSorgente(capacitor, ci.replaceAll('tools/pacchetto-android.mjs', ''))).toHaveLength(2);
  });
  it('legge APK e AAB', () => {
    const riga = (p: string) => `    1604  Defl:N      801  50% 1981-01-01 01:01 0000aaaa  ${p}\n`;
    expect(fileDelPacchetto(riga('assets/public/index.html') + riga('classes.dex'))).toEqual({ 'index.html': '0000aaaa' });
    expect(fileDelPacchetto(riga('base/assets/public/index.html'))).toEqual({ 'index.html': '0000aaaa' });
  });
  it('rosso: mappa piatta, file diverso, file mancante e file in più si vedono', () => {
    expect(controllaPacchetto({ ...build, 'cordova.js': '00000000' }, build)).toEqual([]);
    expect(controllaPacchetto({ 'index.html': '0000aaaa' }, { 'index.html': '0000aaaa' })).toHaveLength(1);
    expect(controllaPacchetto({ ...build, 'index.html': '0000cccc' }, build)).toHaveLength(1);
    expect(controllaPacchetto({ 'assets/Mappa3D-x1.js': '0000bbbb' }, build)).toHaveLength(1);
    expect(controllaPacchetto({ ...build, 'vecchio.js': '00000000' }, build)).toHaveLength(1);
  });
});

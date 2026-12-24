// PO-175 (D-300): che cosa si sente in ogni scena. Il rosso è il gioco muto o la sirena a sproposito.
import { describe, expect, it } from 'vitest';
import { effettoDi, fondoDi, type Istante } from '../src/resa/mappa3d/sonoro.ts';

const base: Istante = { schermata: 'gioco', chiamata: '', urgente: false, ripresa: 'tutto', umore: 'calmo' };
describe('suoni delle scene', () => {
  it('lo stadio pieno si sente in curva più che da lontano, e attutito dalla sala', () => {
    const f = (r: string) => fondoDi(r, { spalti: 'pieni', cortei: [] }).folla;
    expect(f('curva_cinderwick')).toBeGreaterThan(f('tutto')); expect(f('tutto')).toBeGreaterThan(f('sala')); expect(f('sala')).toBeGreaterThan(0);
  });
  it('a stadio vuoto e senza cortei non canta nessuno', () => expect(fondoDi('tutto', { spalti: 'vuoti', cortei: [] })).toMatchObject({ folla: 0, cori: 0 }));
  it('una chiamata nuova arriva via radio, la sirena solo se è urgente, e una volta sola', () => {
    const k = { ...base, chiamata: 'a' };
    expect(effettoDi(base, k)).toBe('radio'); expect(effettoDi(base, { ...k, urgente: true })).toBe('urgente'); expect(effettoDi(k, k)).toBeNull();
  });
  it('fischio finale e verdetto', () => {
    expect(effettoDi(base, { ...base, schermata: 'fischio' })).toBe('fischio');
    expect(effettoDi(base, { ...base, schermata: 'verbale', umore: 'fiero' })).toBe('bene'); expect(effettoDi(base, { ...base, schermata: 'verbale', umore: 'sconfitto' })).toBe('male');
  });
});

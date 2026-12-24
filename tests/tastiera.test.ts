// PO-178: i tasti del computer. Il rosso è Invio che preme un pulsante che cancella qualcosa, o Ctrl+C preso per una risposta.
import { describe, expect, it, vi } from 'vitest';
vi.mock('../src/resa/TastoSchermo.tsx', () => ({ cambiaSchermo: () => undefined }));
const { AVANTI, comandoDi, confermaConInvio } = await import('../src/resa/tastiera.ts');

describe('tastiera', () => {
  it('lettere e numeri scelgono la stessa risposta', () => {
    for (const [a, b, quale] of [['a', '1', 0], ['B', '2', 1], ['d', '4', 3]] as const) { expect(comandoDi({ key: a })).toEqual({ tipo: 'risposta', quale }); expect(comandoDi({ key: b })).toEqual({ tipo: 'risposta', quale }); }
  });
  it('le scorciatoie del browser e il tasto tenuto premuto non contano', () => {
    for (const x of [{ key: 'c', ctrlKey: true }, { key: 'a', metaKey: true }, { key: 'Enter', repeat: true }, { key: 'z' }, { key: 'Tab' }]) expect(comandoDi(x)).toBeNull();
  });
  it('scelta con Invio, un secondo Invio non conferma; con la lettera o la freccia sì (PO-148)', () => {
    expect([confermaConInvio('Enter', true), confermaConInvio('Enter', false), confermaConInvio('ArrowRight', true)]).toEqual([false, true, true]);
  });
  it('Invio non preme mai quello che cancella o ricomincia', () => {
    for (const x of ['conferma-passo', 'riparti', 'rigioca', 'si-importa', 'azzera', 'condividi']) expect(AVANTI).not.toContain(x);
  });
});

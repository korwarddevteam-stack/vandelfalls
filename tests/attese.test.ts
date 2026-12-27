// Il braccio fermo per attesa scaduta si rifà, al massimo 2 volte; un errore vero no (tools/attese.mjs).
import { describe, expect, it } from 'vitest';
import { rifaiSeFermo } from '../tools/attese.mjs';

const compito = (errori: string[]) => { let n = 0; return { giri: () => n, fai: async () => { const e = errori[n++]; if (e) throw new Error(e); return 'fatto'; } }; };
const FERMO = 'page.reload: Timeout 60000ms exceeded.';

describe('rifaiSeFermo', () => {
  it('rifà il compito fermo e poi finisce', async () => { const c = compito([FERMO, FERMO]); expect(await rifaiSeFermo(c.fai)).toBe('fatto'); expect(c.giri()).toBe(3); });
  it('alla terza attesa scaduta è rosso', async () => { const c = compito([FERMO, FERMO, FERMO]); await expect(rifaiSeFermo(c.fai)).rejects.toThrow('Timeout'); });
  it('un errore vero passa subito', async () => { const c = compito(['dich is not defined']); await expect(rifaiSeFermo(c.fai)).rejects.toThrow('dich'); expect(c.giri()).toBe(1); });
});

// PO-212: i fotogrammi 3D non si accumulano in una scheda grafica lenta (all'uscita dall'app Android restava ferma e chiudeva il gioco).
import { afterEach, describe, expect, it } from 'vitest';
import { CODA, CodaGrafica } from '../src/resa/mappa3d/codagrafica.ts';

/** Una scheda grafica finta: finisce un fotogramma alla volta, ognuno in `durata` millisecondi. Il gioco prova a disegnare ogni 33. */
function prova(durata: number, secondi = 20, mai = false) {
  let ora = 0, libera = 0, piena = 0, vivi = 0;
  const gl = {
    SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, SIGNALED: 3,
    fenceSync: () => { libera = Math.max(libera, ora) + durata; vivi++; return { fine: libera }; },
    getSyncParameter: (s: unknown) => (!mai && (s as { fine: number }).fine <= ora ? 3 : 0), deleteSync: () => { vivi--; },
  };
  const coda = new CodaGrafica(gl as unknown as WebGL2RenderingContext); let fatti = 0;
  for (; ora < secondi * 1000; ora += 33) { if (coda.libera(ora)) { coda.segna(ora); fatti++; } piena = Math.max(piena, libera - ora); }
  return { fatti, giri: Math.ceil((secondi * 1000) / 33), arretrato: piena, vivi };
}
afterEach(() => { delete (globalThis as Record<string, unknown>).__NO_C212G01; });

describe('PO-212: il disegno 3D non si accumula nella scheda grafica', () => {
  it('su un telefono normale non si perde nemmeno un fotogramma', () => { for (const d of [4, 12, 25, 33]) { const r = prova(d); expect(r.fatti, `${d} ms`).toBe(r.giri); } });
  it('su una scheda lentissima l\'arretrato resta sotto i 5 secondi di Android; rosso C212G01: cresce senza fine', () => {
    for (const d of [300, 800, 1500]) expect(prova(d).arretrato, `${d} ms`).toBeLessThanOrEqual(CODA.massimo * d);
    (globalThis as Record<string, unknown>).__NO_C212G01 = true; expect(prova(300).arretrato).toBeGreaterThan(20_000);
  });
  it('se la scheda non risponde mai il gioco non resta fermo per sempre, e i segni si buttano', () => { const r = prova(10, 60, true); expect(r.fatti).toBeGreaterThan(8); expect(r.vivi).toBeLessThanOrEqual(8); });
  it('PO-215: persa e tornata la scheda, i segni di prima si dimenticano e si ridisegna subito', () => {
    const gl = { SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, SIGNALED: 3, fenceSync: () => ({}), getSyncParameter: () => null, deleteSync: () => {} }, coda = new CodaGrafica(gl as unknown as WebGL2RenderingContext);
    coda.segna(0); coda.segna(33); expect(coda.libera(66)).toBe(false); coda.svuota(); expect(coda.libera(67)).toBe(true);
  });
  it('nemmeno col rosso i segni si accumulano', () => { (globalThis as Record<string, unknown>).__NO_C212G01 = true; expect(prova(10, 60, true).vivi).toBeLessThanOrEqual(8); });
});

// PO-212: quanti fotogrammi 3D la scheda grafica ha ancora da finire. Su un dispositivo molto lento si accumulavano: l'interfaccia di Android
// aspetta la stessa scheda, e all'uscita col tasto indietro restava ferma più di 5 secondi (Android allora chiude l'app).
// Rosso C212G01: si disegna sempre, come prima.
import { spento } from '../../interruttori.ts';

/** Fotogrammi in coda al massimo; da quanti millisecondi un fotogramma è «lento»; riposo massimo; dopo quanto non si aspetta più. */
export const CODA = { massimo: 2, lento: 250, riposo: 1000, perso: 4000 };
type Scheda = Pick<WebGL2RenderingContext, 'fenceSync' | 'getSyncParameter' | 'deleteSync' | 'SYNC_GPU_COMMANDS_COMPLETE' | 'SYNC_STATUS' | 'SIGNALED'>;

export class CodaGrafica {
  readonly #gl: Scheda; #attese: { segno: WebGLSync; quando: number }[] = []; #ultimo = 0; #finito = 0;
  constructor(gl: Scheda) { this.#gl = gl; }
  /** Si può disegnare un altro fotogramma? Su un telefono normale sì; se la scheda è indietro prima finisce, poi le si lascia altrettanto respiro. */
  libera(ora: number): boolean {
    const gl = this.#gl;
    while (this.#attese.length) {
      const { segno, quando } = this.#attese[0]!, fatto = gl.getSyncParameter(segno, gl.SYNC_STATUS) === gl.SIGNALED;
      if (!fatto && ora - quando < CODA.perso) break;
      gl.deleteSync(segno); this.#attese.shift(); this.#ultimo = ora - quando; this.#finito = ora;
    }
    if (spento('C212G01')) return true;
    if (this.#ultimo < CODA.lento) return this.#attese.length < CODA.massimo;
    return !this.#attese.length && ora - this.#finito >= Math.min(this.#ultimo, CODA.riposo);
  }
  /** Un fotogramma è appena partito verso la scheda grafica. */
  segna(ora: number) { const segno = this.#gl.fenceSync(this.#gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (segno) this.#attese.push({ segno, quando: ora }); if (this.#attese.length > 8) this.#gl.deleteSync(this.#attese.shift()!.segno); }
  /** PO-215: la scheda grafica ha perso tutto ed è tornata: i segni di prima non arriveranno mai, inutile aspettarli. */
  svuota() { this.#attese = []; this.#ultimo = 0; }
  /** Quanto ci ha messo l'ultimo fotogramma finito, in millisecondi, e quanti sono in coda (per le prove). */
  get conti() { return { ultimo: Math.round(this.#ultimo), coda: this.#attese.length }; }
}

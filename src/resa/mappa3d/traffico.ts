// Il traffico (PO-178, pacchetto B): auto e un autobus sulla strada che passa davanti allo stadio, solo quando lì non succede niente:
// niente cortei, niente fatti, niente unità schierate. Solo resa.
import { AdditiveBlending, CatmullRomCurve3, Group, InstancedMesh, Mesh, MeshBasicMaterial, PlaneGeometry, type Color, type Material } from 'three';
import { macchia } from './arredo3d.ts';
import { INCROCIO, VIE } from './luoghi.ts';
import { col, posa } from './materiali.ts';
import { mezzo } from './mezzi3d.ts';
import type { Pianta } from './pianta.ts';

/** I posti che stanno sulla strada davanti: se uno è impegnato la strada è chiusa. */
export const sullaStrada = (pianta: Pianta): string[] => Object.values(pianta.posti).filter((p) => p.buca?.startsWith('davanti')).map((p) => p.id);
export function stradaLibera(pianta: Pianta, q: { cortei: string[]; accesi: string[]; cose: Record<string, string[]>; presenze: Record<string, Record<string, number>> | null }): boolean {
  const li = new Set(sullaStrada(pianta)), impegnati = [...q.cortei, ...q.accesi, ...Object.entries(q.cose).filter(([, x]) => x.length).map(([id]) => id), ...Object.values(q.presenze ?? {}).flatMap((x) => Object.entries(x).filter(([, n]) => n > 0).map(([id]) => id))];
  return !impegnati.some((id) => li.has(id));
}

const AUTO = 11, PASSO = 9; // metri al secondo della scena
export class Traffico {
  readonly gruppo = new Group(); readonly #via: CatmullRomCurve3; readonly #lunga: number; readonly #auto: InstancedMesh[]; readonly #fari: InstancedMesh; readonly #tram: Group; #aperto = false;
  constructor() {
    const sx = VIE.strada_cinderwick!.points, dx = [...VIE.strada_larkspire!.points].reverse(); // dal quartiere allo stadio, poi il passaggio davanti al piazzale, poi l'altra strada
    this.#via = new CatmullRomCurve3([...sx.slice(0, 4), ...INCROCIO.points.slice(1, 3), ...dx.slice(1)]); this.#via.arcLengthDivisions = 400; this.#lunga = this.#via.getLength();
    const forma = mezzo({ l: 4.6, h: 1.9, w: 2.3, corpo: col('--bianco'), fascia: col('--bianco'), muso: 1.1 }), tinte: Color[] = ['mattone-1', 'gelati', 'camion', '--bianco', 'tetto-villa', '--giallo'].map(col);
    this.#auto = (forma.children as Mesh[]).map((m, k) => { const x = new InstancedMesh(m.geometry, m.material as Material, AUTO); if (!k) for (let i = 0; i < AUTO; i++) x.setColorAt(i, tinte[(i * 5) % tinte.length]!); x.frustumCulled = false; return x; });
    this.#fari = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: macchia(), color: col('lampione'), transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false }), AUTO); this.#fari.frustumCulled = false;
    this.#tram = mezzo({ l: 15, h: 4, w: 3.1, corpo: col('tram'), fascia: col('--bianco'), finestrini: true }); this.gruppo.add(...this.#auto, this.#fari, this.#tram); this.gruppo.visible = false;
  }
  apri(si: boolean, notte: boolean) { this.#aperto = si; this.gruppo.visible = si; this.#fari.visible = notte; }
  muovi(t: number) {
    if (!this.#aperto) return;
    const L = this.#lunga, dove = (s: number, verso: 1 | -1) => { const u = (((s % L) + L) % L) / L, k = verso > 0 ? u : 1 - u, p = this.#via.getPointAt(k), q = this.#via.getTangentAt(k); return { x: p.x - q.z * 2.3 * verso, z: p.z + q.x * 2.3 * verso, giro: Math.atan2(-q.z * verso, q.x * verso), bordo: Math.min(1, Math.min(k, 1 - k) * 25) }; };
    for (let i = 0; i < AUTO; i++) {
      const verso = i % 2 ? 1 : -1, d = dove(i * (L / AUTO) * 1.37 + (i % 3) * 5 + t * PASSO, verso), m = posa(d.x, 0.2, d.z, d.bordo, d.bordo, d.bordo, d.giro); for (const x of this.#auto) x.setMatrixAt(i, m);
      this.#fari.setMatrixAt(i, posa(d.x + Math.cos(d.giro) * 5, 0.34, d.z - Math.sin(d.giro) * 5, 7 * d.bordo, 1, 4 * d.bordo, d.giro));
    }
    for (const x of [...this.#auto, this.#fari]) x.instanceMatrix.needsUpdate = true;
    const d = dove(L * 0.12 + t * PASSO, 1); this.#tram.position.set(d.x, 0.2, d.z); this.#tram.rotation.y = d.giro; this.#tram.scale.setScalar(Math.max(0.001, d.bordo));
  }
}

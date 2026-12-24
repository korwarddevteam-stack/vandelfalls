// 3D (PO-173): l'arredo della città. Lampioni con la loro pozza di luce, macchine in sosta, giardino davanti al piazzale,
// panchine, strisce pedonali. Una maglia per i solidi, una per le pozze, una per gli aloni: tre chiamate di disegno in tutto.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, Group, InstancedMesh, MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial,
  RepeatWrapping, type CatmullRomCurve3,
} from 'three';
import { creaCaso } from '../../logica/caso.ts';
import { CHIOMA, CONO, CUBO, TUBO } from './forme.ts';
import { INCROCIO, terreno, VIE } from './luoghi.ts';
import { col, Costruttore, posa } from './materiali.ts';

/** Una maschera, non un colore: per ogni punto quanto passa (velo, 0-1) e quanto è chiaro (luce, 0-1). */
function maschera(lato: number, punto: (x: number, y: number) => { luce: number; velo: number }): CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = lato; const f = c.getContext('2d')!, dati = f.createImageData(lato, lato);
  for (let i = 0; i < lato * lato; i++) { const { luce, velo } = punto(i % lato, Math.floor(i / lato)); dati.data.fill(Math.round(luce * 255), i * 4, i * 4 + 3); dati.data[i * 4 + 3] = Math.round(velo * 255); }
  f.putImageData(dati, 0, 0); return new CanvasTexture(c);
}

/** Macchia tonda che sfuma: pozze di luce e aloni. */
export const macchia = (): CanvasTexture => maschera(64, (x, y) => { const d = Math.hypot(x - 31.5, y - 31.5) / 32; return { luce: 1, velo: d < 0.35 ? 1 - (d / 0.35) * 0.5 : Math.max(0, 0.5 * (1 - (d - 0.35) / 0.65)) }; });

/** Selciato: lastre appena diverse una dall'altra, da moltiplicare per il colore del suolo. */
export function selciato(ripeti: number): CanvasTexture {
  const caso = creaCaso(31), lastre = Array.from({ length: 72 }, () => 0.9 + caso.numero() * 0.1); // 8 file da 9, una mezza fuori
  const t = maschera(256, (x, y) => { const fila = Math.floor(y / 32), u = x - (fila % 2) * 16 + 32, k = Math.floor(u / 32), fuga = u % 32 < 1 || u % 32 >= 31 || y % 32 < 1 || y % 32 >= 31; return { luce: fuga ? 0.82 : lastre[fila * 9 + k]!, velo: 1 }; });
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(ripeti, ripeti); t.anisotropy = 4;
  return t;
}

export interface Arredo { gruppo: Group; pozze: MeshBasicMaterial; aloni: PointsMaterial; bulbi: MeshBasicMaterial }

/** «libero»: dice se in un punto si può mettere qualcosa senza coprire strade, posti della missione e visuali. */
export function costruisciArredo(vie: CatmullRomCurve3[], posti: { x: number; z: number }[], libero: (x: number, z: number, m: number) => boolean): Arredo {
  const gruppo = new Group(), c = new Costruttore(), caso = creaCaso(73), r = () => caso.numero(), lumi: [number, number, number][] = [];
  const ferro = col('ferro'), scuro = col('inchiostro'), legno = col('legno'), bianco = col('--bianco');
  const lampione = (x: number, z: number, versoX: number, versoZ: number) => {
    const y = terreno(x, z), bx = x + versoX * 1.5, bz = z + versoZ * 1.5;
    c.aggiungi(TUBO, ferro, posa(x, y, z, 0.3, 7.4, 0.3), 0.07).aggiungi(CUBO, ferro, posa((x + bx) / 2, y + 7.3, (z + bz) / 2, 1.9, 0.18, 0.18, Math.atan2(-versoZ, versoX)), 0.05).aggiungi(CUBO, scuro, posa(bx, y + 7, bz, 0.95, 0.35, 0.95), 0.05);
    lumi.push([bx, y + 6.95, bz]);
  };
  for (const via of vie) {
    const n = Math.max(2, Math.round(via.getLength() / 15));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, p = via.getPointAt(u), t = via.getTangentAt(u), lato = i % 2 ? 1 : -1, x = p.x + t.z * 6.3 * lato, z = p.z - t.x * 6.3 * lato;
      if (vie.every((v) => v === via || v.getSpacedPoints(20).every((q) => Math.hypot(q.x - x, q.z - z) > 6))) lampione(x, z, -t.z * lato, t.x * lato);
    }
  }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.26, x = Math.cos(a) * 45.5, z = 6 + Math.sin(a) * 39.5; if (libero(x * 1.2, z * 1.2, -5)) lampione(x, z, -Math.cos(a), -Math.sin(a)); }

  for (const q of posti) for (const s of [-1, 1]) if (vie.every((v) => v.getSpacedPoints(20).every((k) => Math.hypot(k.x - q.x - s * 13.4, k.z - q.z - 3) > 5.5))) lampione(q.x + s * 13.4, q.z + 3, -s, 0);

  // Macchine in sosta: colori diversi, tutte dello stesso modello inventato
  const vernici = [col('--ciano'), bianco, col('mattone-3'), col('casa-3'), col('ferro'), col('tram')];
  const macchina = (x: number, z: number, giro: number) => {
    const y = terreno(x, z), v = vernici[Math.floor(r() * vernici.length)]!, co = Math.cos(giro), si = -Math.sin(giro), q = (d: number, k: number) => [x + d * co, y + k, z + d * si] as const;
    const pezzo = (d: number, k: number, l: number, h: number, w: number, t: Color, tr: number) => { const [a, b, e] = q(d, k); c.aggiungi(CUBO, t, posa(a, b, e, l, h, w, giro), tr); };
    pezzo(0, 0.45, 4.4, 0.95, 2, v, 0.12); pezzo(-0.25, 1.4, 2.4, 0.8, 1.8, scuro, 0.08); pezzo(-0.25, 2.2, 2.2, 0.16, 1.75, v, 0.05);
    for (const d of [-1.35, 1.35]) pezzo(d, 0, 0.85, 0.85, 2.15, scuro, 0);
    pezzo(2.2, 0.75, 0.08, 0.3, 1.6, col('finestra'), 0); pezzo(-2.2, 0.75, 0.08, 0.3, 1.6, col('--magenta'), 0);
  };
  for (const [ox, oz, g, n] of [[-24, 76, 0, 5], [24, 76, 0, 5], [-50, 75, 0.35, 6], [50, 75, -0.35, 6], [-64, 92, 0.1, 5], [64, 92, -0.1, 5], [-70, -10, 1.57, 4], [70, -6, 1.57, 4]] as const) for (let i = 0; i < n; i++) {
    const d = (i - (n - 1) / 2) * 3.3, x = ox + d * Math.cos(g), z = oz - d * Math.sin(g); if (r() < 0.8 && libero(x, z, 1)) macchina(x, z, g + Math.PI / 2);
  }

  // Verde fra le strade: prato, siepi basse, qualche cespuglio
  for (const [x, z, w, d] of [[-38, 82, 20, 9], [38, 82, 20, 9], [-22, 66, 9, 5], [22, 66, 9, 5]] as const) if (libero(x, z, 2)) {
    c.aggiungi(CUBO, col('marciapiede'), posa(x, 0, z, w, 0.3, d), 0.08).aggiungi(CUBO, col('erba'), posa(x, 0.3, z, w - 0.8, 0.14, d - 0.8), 0);
    for (let i = 0; i < 5; i++) c.aggiungi(CHIOMA, r() < 0.5 ? col('erba-scura') : col('erba'), posa(x + (r() - 0.5) * (w - 3), 0.2, z + (r() - 0.5) * (d - 2), 1.8, 1.5, 1.8, r() * 3), 0.1);
  }
  // Giardino davanti al piazzale: siepi, aiuole, fontana spenta, panchine
  if (libero(0, 80, 6)) {
    const verde = col('erba'), siepe = col('erba-scura');
    c.aggiungi(TUBO, col('marciapiede'), posa(0, 0, 80, 26, 0.24, 15), 0.1).aggiungi(TUBO, verde, posa(0, 0.24, 80, 24, 0.12, 13), 0).aggiungi(TUBO, col('piazzale'), posa(0, 0.36, 80, 10, 0.08, 7), 0);
    c.aggiungi(TUBO, col('cemento'), posa(0, 0.4, 80, 5, 0.9, 5), 0.14).aggiungi(TUBO, col('--ciano'), posa(0, 1.2, 80, 4.2, 0.12, 4.2), 0).aggiungi(TUBO, col('cemento-scuro'), posa(0, 0.4, 80, 1, 2.6, 1), 0.1).aggiungi(TUBO, col('cemento'), posa(0, 3, 80, 2.4, 0.4, 2.4), 0.1);
    for (const s of [-1, 1]) {
      c.aggiungi(CUBO, siepe, posa(s * 8.4, 0.3, 80, 1.1, 1.1, 5), 0.12).aggiungi(CONO, siepe, posa(s * 7.4, 0.3, 84.2, 2, 4.4, 2), 0.14).aggiungi(CONO, siepe, posa(s * 7.4, 0.3, 75.8, 2, 4.4, 2), 0.14);
      c.aggiungi(CUBO, legno, posa(s * 4.6, 0.9, 80, 0.8, 0.16, 2.6), 0.06).aggiungi(CUBO, legno, posa(s * 5, 1.1, 80, 0.14, 0.8, 2.6), 0.06);
    }
  }
  // Strisce pedonali fra le due strade e il piazzale
  for (const [via, u] of [[VIE.strada_cinderwick!, 0.86], [VIE.strada_larkspire!, 0.86], [INCROCIO, 0.5]] as const) {
    const p = via.getPointAt(u), t = via.getTangentAt(u), g = Math.atan2(-t.z, t.x);
    for (let i = -3; i <= 3; i++) c.aggiungi(CUBO, col('linea'), posa(p.x + t.z * i * 1.15, 0.14, p.z - t.x * i * 1.15, 3, 0.08, 0.6, g), 0);
  }
  gruppo.add(c.fine());

  const tex = macchia(), calda = col('lampione');
  const pozze = new MeshBasicMaterial({ map: tex, color: calda, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false }), bulbi = new MeshBasicMaterial({ color: calda });
  const giu = new InstancedMesh(new CircleGeometry(1, 20).rotateX(-Math.PI / 2), pozze, lumi.length), vetri = new InstancedMesh(new PlaneGeometry(0.8, 0.8).rotateX(Math.PI / 2), bulbi, lumi.length);
  lumi.forEach(([x, y, z], i) => { giu.setMatrixAt(i, posa(x, y - 6.6, z, 8.5, 1, 8.5)); vetri.setMatrixAt(i, posa(x, y - 0.02, z)); });
  giu.renderOrder = 2; giu.frustumCulled = vetri.frustumCulled = false;
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(lumi.flat()), 3));
  const aloni = new PointsMaterial({ map: tex, color: calda, size: 7, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false });
  const luci = new Points(g, aloni); luci.frustumCulled = false; luci.renderOrder = 5;
  gruppo.add(giu, vetri, luci);
  return { gruppo, pozze, aloni, bulbi };
}

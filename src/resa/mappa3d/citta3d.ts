// Scena 3D (PO-171): la città attorno allo stadio, costruita una volta con seme fisso (caso.ts): terreno, strade, case,
// fonderie di Kiln e collina di Skyfield (D-032). Una maglia per tutto, più il contorno.
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, PlaneGeometry, type CatmullRomCurve3 } from 'three';
import { creaCaso } from '../../logica/caso.ts';
import { costruisciArredo, selciato, type Arredo } from './arredo3d.ts';
import { CHIOMA, CIMA, CONO, CUBO, DENTE, TETTO, TUBO } from './forme.ts';
import { col, Costruttore, fumetto, posa } from './materiali.ts';
import { INCROCIO, STRISCE, terreno, VIE } from './luoghi.ts';
import type { Pianta } from './pianta.ts';

export { CONO, CUBO, TETTO, TUBO };

/** Striscia piatta lungo una curva (strade e linee). */
export function nastro(c: CatmullRomCurve3, largo: number, y: number, colore: Color, da = 0, a = 1): Mesh {
  const N = 40, p: number[] = [];
  const lato = (u: number) => { const q = c.getPointAt(u), t = c.getTangentAt(u); return [q.x - t.z * largo / 2, q.z + t.x * largo / 2, q.x + t.z * largo / 2, q.z - t.x * largo / 2] as const; };
  for (let i = 0; i < N; i++) {
    const [ax, az, bx, bz] = lato(da + ((a - da) * i) / N), [cx, cz, dx, dz] = lato(da + ((a - da) * (i + 1)) / N);
    p.push(ax, y, az, cx, y, cz, bx, y, bz, bx, y, bz, cx, y, cz, dx, y, dz);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals();
  const m = new Mesh(g, fumetto({ color: colore, side: DoubleSide })); m.receiveShadow = true;
  return m;
}

/** PO-210: la riga di mezzeria si ferma prima delle strisce pedonali. */
export const sulleStrisce = (via: CatmullRomCurve3, da: number, a: number) => STRISCE.some(([v, u]) => { const p = v.getPointAt(u); return [da, (da + a) / 2, a].some((k) => { const q = via.getPointAt(k); return Math.hypot(q.x - p.x, q.z - p.z) < 2.6; }); });

export interface Citta { gruppo: Group; ciminiere: [number, number, number][]; finestre: MeshBasicMaterial; arredo: Arredo }

export function costruisciCitta(pianta: Pianta): Citta {
  const caso = creaCaso(171), r = () => caso.numero(), fra = (a: number, b: number) => a + r() * (b - a);
  const scegli = <T>(xs: T[]) => xs[Math.floor(r() * xs.length)]!;
  const gruppo = new Group(), c = new Costruttore(), lontano = new Costruttore(), luci: [number, number, number, number, number, number][] = [];

  // Terreno: piatto in città, la collina a destra; il colore passa dall'erba al selciato
  const piano = new PlaneGeometry(420, 420, 84, 84).rotateX(-Math.PI / 2), pos = piano.getAttribute('position') as BufferAttribute;
  const tinte = new Float32Array(pos.count * 3), suolo = col('suolo'), erba = col('erba'), scura = col('erba-scura');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = terreno(x, z); pos.setY(i, h);
    const k = h > 0.4 || Math.hypot(x, z) > 150 ? (r() < 0.5 ? erba : scura) : suolo;
    tinte.set([k.r, k.g, k.b], i * 3);
  }
  piano.setAttribute('color', new BufferAttribute(tinte, 3)); piano.computeVertexNormals();
  const terra = new Mesh(piano, fumetto({ vertexColors: true, map: selciato(70) })); terra.receiveShadow = true; gruppo.add(terra);
  // Campagna tutt'attorno: con poco posto libero la camera si allontana e guarda anche oltre il bordo della città
  const campagna = new Mesh(new PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), fumetto({ color: scura })); campagna.position.y = -0.4; gruppo.add(campagna);

  // Piazzale e strade
  const largo = new Mesh(new CylinderGeometry(1, 1, 0.12, 56).scale(47, 1, 41).translate(0, 0, 6), fumetto({ color: col('piazzale'), map: selciato(9) }));
  largo.receiveShadow = true; gruppo.add(largo);
  for (const via of [...Object.values(VIE), INCROCIO]) {
    const vera = via !== INCROCIO;
    gruppo.add(nastro(via, vera ? 13 : 9, 0.1, col('marciapiede')), nastro(via, vera ? 9.4 : 6.6, 0.16, col('asfalto')));
    for (let u = 0.02; u < 0.97; u += vera ? 0.05 : 0.09) { const fine = u + (vera ? 0.024 : 0.045); if (!sulleStrisce(via, u, fine)) gruppo.add(nastro(via, 0.35, 0.2, col('linea'), u, fine)); }
  }

  const imposta = col('inchiostro'), tende = [col('--magenta'), col('--ciano'), col('--giallo'), col('mattone-3')];
  /** Finestre su una faccia: fila per fila, accese o spente; «giro» gira la faccia. */
  const facciata = (x: number, y: number, z: number, w: number, h: number, fuori: number, giro: number, accese: number) => {
    const ux = Math.cos(giro), uz = -Math.sin(giro), nx = Math.sin(giro), nz = Math.cos(giro), n = Math.max(1, Math.floor((w - 1) / 1.9)), passo = w / n;
    for (let fy = 2.6; fy < h - 1; fy += 2.3) for (let i = 0; i < n; i++) { const d = (i + 0.5) * passo - w / 2; luci.push([x + ux * d + nx * (fuori + 0.07), y + fy, z + uz * d + nz * (fuori + 0.07), giro, 1, r() < accese ? 1 : 0]); }
  };
  const casa = (x: number, z: number, w: number, h: number, d: number, muro: Color, tetto: Color, y = 0) => {
    c.aggiungi(CUBO, muro, posa(x, y, z, w, h, d)).aggiungi(CUBO, muro.clone().multiplyScalar(0.72), posa(x, y, z, w + 0.24, 0.9, d + 0.24), 0.06);
    if (r() < 0.6) {
      const alto = fra(1.6, 3); c.aggiungi(TETTO, tetto, posa(x, y + h, z, w, alto, d + 0.8, 0));
      if (r() < 0.6) c.aggiungi(CUBO, col('mattone-2'), posa(x + w * 0.24, y + h + alto * 0.2, z - d * 0.2, 0.9, alto * 0.95, 0.9), 0.12);
    } else {
      c.aggiungi(CUBO, tetto, posa(x, y + h, z, w + 0.7, 0.6, d + 0.7)); if (h > 7) c.aggiungi(CUBO, muro, posa(x + w * 0.2, y + h + 0.6, z, 1.6, 1.6, 1.6));
      if (r() < 0.5) c.aggiungi(TUBO, col('ferro'), posa(x - w * 0.25, y + h + 0.6, z, 0.12, 2.6, 0.12), 0.04).aggiungi(CUBO, col('ferro'), posa(x - w * 0.25, y + h + 2.6, z, 1.5, 0.1, 0.1), 0.03);
    }
    if (h > 7) c.aggiungi(CUBO, muro.clone().multiplyScalar(1.12), posa(x, y + h * 0.55, z, w + 0.3, 0.3, d + 0.3), 0.05); // marcapiano
    c.aggiungi(CUBO, imposta, posa(x + w * 0.22, y, z + d / 2, 1.2, 1.9, 0.14), 0.05); // portone
    if (r() < 0.3) c.aggiungi(DENTE, scegli(tende), posa(x - w * 0.18, y + 2.6, z + d / 2 + 0.7, 1.4, -0.7, w * 0.45, -Math.PI / 2), 0.05).aggiungi(CUBO, col('finestra'), posa(x - w * 0.18, y + 0.6, z + d / 2, w * 0.4, 1.5, 0.12), 0.06); // bottega
    facciata(x, y, z, w, h, d / 2, 0, 0.5); facciata(x, y, z, d, h, w / 2, Math.PI / 2, 0.32); facciata(x, y, z, d, h, w / 2, -Math.PI / 2, 0.32); facciata(x, y, z, w, h, d / 2, Math.PI, 0.3);
  };
  const albero = (x: number, z: number, s = 1) => {
    const y = terreno(x, z);
    c.aggiungi(TUBO, col('legno'), posa(x, y, z, 0.5 * s, 1.6 * s, 0.5 * s), 0.1).aggiungi(CHIOMA, r() < 0.5 ? col('erba') : col('erba-scura'), posa(x, y + 1.2 * s, z, 3 * s, 3 * s, 3 * s, r() * 3), 0.16).aggiungi(CHIOMA, r() < 0.5 ? col('erba') : col('erba-scura'), posa(x + 0.7 * s, y + 2.6 * s, z + 0.3 * s, 2.1 * s, 2 * s, 2.1 * s, r() * 3), 0.14);
  };

  // Fonderie di Kiln: capannoni di mattoni, tetti a dente di sega, ciminiere
  const ciminiere: Citta['ciminiere'] = [];
  const mattoni = [col('mattone-1'), col('mattone-2'), col('mattone-3')], ferro = col('ferro');
  const fonderia = (x: number, z: number, n: number, alta: number) => {
    for (let i = 0; i < n; i++) {
      c.aggiungi(CUBO, mattoni[i % 3]!, posa(x + i * 7, 0, z, 7, 6, 15)).aggiungi(DENTE, ferro, posa(x + i * 7, 6, z, 7, 3.2, 15));
      for (let k = -5; k <= 5; k += 3.3) luci.push([x + i * 7 + 1.2, 3, z + 7.56, 0, 1.7, 1]);
    }
    for (const [dx, h] of [[-3, alta], [n * 7 - 1, alta * 0.78]] as const) {
      c.aggiungi(CIMA, mattoni[1]!, posa(x + dx, 0, z - 9, 4, h, 4)).aggiungi(TUBO, col('linea'), posa(x + dx, h - 4, z - 9, 3, 1.4, 3)).aggiungi(TUBO, ferro, posa(x + dx, h, z - 9, 3.2, 0.9, 3.2));
      ciminiere.push([x + dx, h + 1.5, z - 9]);
    }
  };
  fonderia(-108, 48, 4, 31); fonderia(-88, 24, 3, 26); fonderia(-84, -34, 3, 30); fonderia(-62, -62, 2, 24);
  for (const [x, z] of [[-70, 44], [-66, 34], [-74, 12]] as const) c.aggiungi(TUBO, ferro, posa(x, 0, z, 6, 5, 6)).aggiungi(TUBO, mattoni[2]!, posa(x, 5, z, 6.4, 0.7, 6.4)); // serbatoi

  // Skyfield: ville chiare coi tetti azzurri sulla collina, cipressi
  const muri = [col('villa-1'), col('villa-2'), col('villa-3')], azzurro = col('tetto-villa');
  for (let i = 0; i < 46; i++) {
    const [cx, cz] = i % 5 < 3 ? [100, 24] : [96, -62], a = i * 2.4, q = 9 + (i % 9) * 4, x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q * 0.9, y = terreno(x, z);
    if (x < 58 || (z > 50 && x < 100) || Math.hypot(x - 84, z - 76) < 13) continue;
    if (i % 3 === 2) { c.aggiungi(CONO, scura, posa(x, y - 0.4, z, 2.6, 8, 2.6), 0.2); continue; }
    const w = fra(6, 8.5), h = fra(4.5, 7), d = fra(5.5, 7.5);
    c.aggiungi(CUBO, scegli(muri), posa(x, y - 3, z, w, h + 3, d)).aggiungi(TETTO, azzurro, posa(x, y + h, z, w, 2.6, d + 1));
    for (const fx of [-w / 4, w / 4]) luci.push([x + fx, y + h * 0.6, z + d / 2 + 0.06, 0, 1.2, 1]);
    for (const fz of [-d / 4, d / 4]) for (const l of [-1, 1]) luci.push([x + l * (w / 2 + 0.06), y + h * 0.6, z + fz, l * Math.PI / 2, 1.1, (i + l) % 3 ? 1 : 0]);
    c.aggiungi(CUBO, col('cemento'), posa(x, y - 3, z, w + 1.6, 3.5, d + 1.6), 0.1).aggiungi(CUBO, col('mattone-3'), posa(x - w * 0.28, y + h + 0.6, z - 0.6, 0.9, 2.6, 0.9), 0.1).aggiungi(CUBO, col('tetto-villa'), posa(x + w * 0.1, y + 0.4, z + d / 2, 1.2, 2, 0.16), 0.06);
    if (i % 4 === 0) c.aggiungi(CUBO, col('linea'), posa(x + w * 0.2, terreno(x, z + d) + 0.3, z + d / 2 + 4.6, 5.4, 0.35, 3.4), 0.1).aggiungi(CUBO, col('--ciano'), posa(x + w * 0.2, terreno(x, z + d) + 0.6, z + d / 2 + 4.6, 4.6, 0.1, 2.6), 0); // piscina
  }

  // Isolati della città: più alti dietro lo stadio, bassi davanti perché non coprano niente
  const case5 = [1, 2, 3, 4, 5].map((n) => col(`casa-${n}`)), tetti = [1, 2, 3].map((n) => col(`tetto-${n}`));
  const radure = Object.values(pianta.posti).filter((p) => p.buca && p.id !== 'piazzale' && !/^strada_/.test(p.id));
  const vie = [...Object.values(VIE), INCROCIO, ...Object.values(pianta.vie)].flatMap((k) => k.getSpacedPoints(30));
  // Fra la camera e il posto inquadrato niente case: la visuale resta sgombra
  const visuali = Object.values(pianta.posti).filter((p) => (p.buca || p.tipo === 'retro') && p.id !== 'piazzale').map((p) => ({ p, az: pianta.riprese[p.id]!.az }));
  const davantiA = (x: number, z: number, m: number) => visuali.some(({ p, az }) => { const dx = x - p.x, dz = z - p.z, lungo = dx * Math.sin(az) + dz * Math.cos(az); return lungo > 0 && lungo < 48 && Math.abs(dx * Math.cos(az) - dz * Math.sin(az)) < 13 + m; });
  const basso = (x: number, z: number, m: number) => (x / (49 + m)) ** 2 + ((z - 6) / (43 + m)) ** 2 > 1 && vie.every((p) => Math.hypot(p.x - x, p.z - z) > 8.5 + m) && radure.every((p) => Math.hypot(p.x - x, p.z - 2 - z) > 14 + m)
    && terreno(x, z) < 0.3 && !(x < -56 && z > 8 && z < 62) && !(x < -52 && x > -92 && z < -20 && z > -78);
  const libero = (x: number, z: number, m: number) => !davantiA(x, z, m) && basso(x, z, m);
  for (let gx = -144; gx <= 144; gx += 15) for (let gz = -136; gz <= 118; gz += 15) {
    for (let k = 0; k < 2; k++) {
      const x = gx + fra(-3, 3) + k * 7, z = gz + fra(-4, 4);
      if (!libero(x, z, 5)) { if (libero(x, z, 1.5)) albero(x, z, fra(0.8, 1.2)); continue; }
      const davanti = z > 44, h = davanti ? fra(3, 5) : fra(5, 9) + Math.max(0, -z - 45) * fra(0.05, 0.2);
      casa(x, z, fra(5.5, 7), h, fra(6, 9), scegli(case5), scegli(tetti));
    }
    const ax = gx + 7, az = gz + 7.5; if (r() < 0.5 && libero(ax, az, 1.5)) albero(ax, az);
  }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, x = Math.cos(a) * 44, z = 6 + Math.sin(a) * 38; if (Math.abs(x) > 9 && vie.every((p) => Math.hypot(p.x - x, p.z - z) > 8)) albero(x, z, 0.9); }
  gruppo.add(c.fine());

  // Profilo della città lontana, che la foschia scurisce: qualche finestra accesa
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * Math.PI * 2, q = 172 + ((i * 37) % 30), h = 10 + ((i * 53) % 34), x = Math.cos(a) * q, z = Math.sin(a) * q, g = -Math.PI / 2 - a;
    lontano.aggiungi(CUBO, i % 2 ? col('casa-5') : col('tetto-2'), posa(x, -1, z, 13, h, 13, -a), 0); if (h > 26) lontano.aggiungi(CUBO, col('tetto-2'), posa(x, h - 1, z, 7, 5, 7, -a), 0);
    for (let fy = 5; fy < h - 3; fy += 4.4) for (const d of [-4, 0, 4]) if (r() < 0.34) luci.push([x - Math.cos(a) * 6.6 - Math.sin(a) * d, fy, z - Math.sin(a) * 6.6 + Math.cos(a) * d, g, 1.5, 1]);
  }
  gruppo.add(lontano.fine(false));

  // Finestre: ognuna col suo telaio scuro; accese la sera (il colore lo cambia la luce del momento)
  const finestre = new MeshBasicMaterial({ color: col('finestra') }), telai = new InstancedMesh(new PlaneGeometry(1.14, 1.42), new MeshBasicMaterial({ color: col('inchiostro') }), luci.length);
  const vetri = new InstancedMesh(new PlaneGeometry(0.84, 1.12), finestre, luci.length), acceso = new Color(1, 1, 1), spento = col('vetro-spento');
  luci.forEach(([x, y, z, g, s, si], i) => { telai.setMatrixAt(i, posa(x, y, z, s, s, 1, g)); vetri.setMatrixAt(i, posa(x + Math.sin(g) * 0.04, y, z + Math.cos(g) * 0.04, s, s, 1, g)); vetri.setColorAt(i, si ? acceso : spento); });
  const arredo = costruisciArredo([...Object.values(VIE), INCROCIO, ...Object.values(pianta.vie).filter((k) => !Object.values(VIE).includes(k))], radure, basso);
  gruppo.add(telai, vetri, arredo.gruppo);
  return { gruppo, ciminiere, finestre, arredo };
}

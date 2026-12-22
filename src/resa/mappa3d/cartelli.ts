// Prova 3D (PO-171): dove stanno i cartelli dei settori sopra la scena. Ogni cartello parte sopra il suo luogo e si sposta il
// meno possibile finché non ne tocca un altro. La misura è sempre quella piena (tre pastiglie), così mettere o togliere
// un'unità non sposta niente. Funzione pura.
export interface Cartello { id: string; x: number; y: number }
export interface Area { x: number; y: number; w: number; h: number }

/** x, y: punto del luogo (px). Restituisce l'angolo in alto a sinistra di ogni cartello, largo w e alto h, dentro l'area. */
export function disponiCartelli(xs: Cartello[], area: Area, w: number, h: number, aria = 4, /** pulsante già sulla scena: i cartelli gli stanno sopra o di fianco */ fisso?: Area): Record<string, { left: number; top: number }> {
  const box = xs.map((c) => ({ id: c.id, l: c.x - w / 2, t: c.y - h - 12 }));
  const dentro = (b: { l: number; t: number }) => { b.l = Math.max(area.x + aria, Math.min(area.x + area.w - w - aria, b.l)); b.t = Math.max(area.y + aria, Math.min(area.y + area.h - h - aria, b.t)); };
  box.forEach(dentro);
  for (let giro = 0; giro < 240; giro++) {
    let urti = 0;
    if (fisso) for (const b of box) { const dx = b.l < fisso.x ? b.l + w - fisso.x : fisso.x + fisso.w - b.l, su = b.t + h + aria - fisso.y; if (dx > 0 && su > 0 && b.t < fisso.y + fisso.h) { urti++; if (dx < su) b.l += b.l < fisso.x ? -dx : dx; else b.t -= su; dentro(b); } }
    for (let i = 0; i < box.length; i++) for (let j = i + 1; j < box.length; j++) {
      const a = box[i]!, b = box[j]!, dx = w + aria - Math.abs(a.l - b.l), dy = h + aria - Math.abs(a.t - b.t);
      if (dx <= 0.5 || dy <= 0.5) continue;
      urti++;
      if (giro > 40 || dy <= dx * 1.6) { const s = (a.t === b.t ? i < j : a.t < b.t) ? -1 : 1; a.t += (s * dy) / 2; b.t -= (s * dy) / 2; }
      else { const s = a.l < b.l ? -1 : 1; a.l += (s * dx) / 2; b.l -= (s * dx) / 2; }
      dentro(a); dentro(b);
    }
    if (!urti) break;
  }
  return Object.fromEntries(box.map((b) => [b.id, { left: Math.round(b.l), top: Math.round(b.t) }]));
}

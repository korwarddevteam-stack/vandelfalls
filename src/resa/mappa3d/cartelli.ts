// Scena 3D (PO-171): dove stanno i cartelli dei settori sopra la scena. Ogni cartello parte sopra il suo luogo e si sposta il
// meno possibile finché non ne tocca un altro. La misura è sempre quella piena (tre pastiglie), così mettere o togliere
// un'unità non sposta niente. Funzione pura.
export interface Cartello { id: string; x: number; y: number }
export interface Area { x: number; y: number; w: number; h: number }

/** x, y: punto del luogo (px). Restituisce l'angolo in alto a sinistra di ogni cartello, largo w e alto h, dentro l'area. */
export function disponiCartelli(xs: Cartello[], area: Area, w: number, h: number, aria = 4, /** pulsante già sulla scena: i cartelli gli stanno sopra o di fianco */ fisso?: Area): Record<string, { left: number; top: number }> {
  const box = xs.map((c) => ({ id: c.id, l: c.x - w / 2, t: c.y - h - 12 }));
  const dentro = (b: { l: number; t: number }) => { b.l = Math.max(area.x + aria, Math.min(area.x + area.w - w - aria, b.l)); b.t = Math.max(area.y + aria, Math.min(area.y + area.h - h - aria, b.t)); };
  box.forEach(dentro);
  let urti = 0;
  for (let giro = 0; giro < 240; giro++) {
    urti = 0;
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
  if (urti) { // poco spazio: posti fissi in righe e colonne, ogni cartello il più vicino possibile al suo luogo
    const su = area.y + aria, colonne = Math.max(1, Math.floor(area.w / (w + 1)));
    const griglia = (fondo: number) => { const righe = Math.max(1, Math.floor((fondo - su) / (h + 1)) + 1); return Array.from({ length: righe * colonne }, (_, i) => ({ l: area.x + aria + (colonne < 2 ? 0 : ((i % colonne) * (area.w - w - 2 * aria)) / (colonne - 1)), t: su + (righe < 2 ? 0 : (Math.floor(i / colonne) * (fondo - su)) / (righe - 1)) })).filter((q) => !fisso || q.t + h <= fisso.y || q.t >= fisso.y + fisso.h || q.l + w <= fisso.x || q.l >= fisso.x + fisso.w); };
    const sotto = area.y + area.h - h - aria, liberi = [Math.min(sotto, (fisso?.y ?? Infinity) - h - aria), sotto].map(griglia).find((x) => x.length >= xs.length) ?? [];
    if (liberi.length) for (const c of [...xs].sort((a, b) => a.y - b.y)) {
      const d = (q: { l: number; t: number }) => Math.hypot(q.l + w / 2 - c.x, (q.t + h - c.y) * 1.5), q = liberi.reduce((a, b) => (d(b) < d(a) ? b : a));
      liberi.splice(liberi.indexOf(q), 1); Object.assign(box.find((b) => b.id === c.id)!, q);
    }
  }
  return Object.fromEntries(box.map((b) => [b.id, { left: Math.round(b.l), top: Math.round(b.t) }]));
}

/** PO-215: qualche nome è coperto da un altro cartello (nome più la prima unità sotto)? `nomi`: quanto è largo ogni nome, centrato nel suo cartello. */
export function nomiCoperti(posti: Record<string, { left: number; top: number }>, nomi: Record<string, number>, m: { largo: number; aria: number; nome: number; unita: number }): boolean {
  const box = Object.entries(posti).map(([id, q]) => ({ l: q.left + (m.largo - (nomi[id] ?? m.largo)) / 2, w: nomi[id] ?? m.largo, c: q.left + m.largo / 2, t: q.top + m.aria }));
  const copre = (a: { l: number; w: number; t: number; h: number }, b: (typeof box)[number]) => a.l < b.l + b.w - 1 && b.l < a.l + a.w - 1 && a.t < b.t + m.nome - 1 && b.t < a.t + a.h - 1;
  return box.some((a, i) => box.some((b, j) => i !== j && (copre({ ...a, h: m.nome }, b) || copre({ l: a.c - m.unita / 2, w: m.unita, t: a.t + m.nome, h: m.unita }, b))));
}

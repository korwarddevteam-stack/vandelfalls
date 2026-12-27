// I colori della scena 3D si leggono dai token CSS (token.css), mai scritti nel codice. Il minificatore CSS può scriverli come
// «#fff» o con un nome: il canvas li riporta a «#rrggbb».
let tavolozza: CanvasRenderingContext2D | null = null;
export const token = (nome: string) => {
  tavolozza ??= document.createElement('canvas').getContext('2d');
  const grezzo = getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  if (!tavolozza) return grezzo;
  tavolozza.fillStyle = grezzo;
  return String(tavolozza.fillStyle);
};

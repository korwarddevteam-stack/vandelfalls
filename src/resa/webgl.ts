/** WebGL 2 c'è? Il motore 3D disegna solo con quello. Se manca, il gioco non parte e lo dice (Solo3D.tsx). */
export function webglDisponibile(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // era solo una prova: il posto lo lascia alla scena
    return !!gl;
  } catch { return false; }
}

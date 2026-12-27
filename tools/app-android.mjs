// PO-195: prepara l'app Android con lo stesso gioco in 3D del sito. Un comando solo, uguale per la CI e per il computer del PO
// (Windows compreso: «VALMORA_3D=1 npx vite build» lì non funziona nel terminale di base).
// Uso: npm run android     (build 3D in dist-3d, poi «cap sync android», che la copia nel progetto Android)
import { execSync } from 'node:child_process';

const esegui = (cmd, env = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } });
esegui('npx vite build', { VALMORA_3D: '1' });
esegui('npx cap sync android');

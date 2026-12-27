// PO-195: prepara l'app Android con lo stesso gioco del sito. Un comando solo, uguale per la CI e per il computer del PO.
// Uso: npm run android     (build in dist, poi «cap sync android», che la copia nel progetto Android)
import { execSync } from 'node:child_process';

for (const cmd of ['npx vite build', 'npx cap sync android']) execSync(cmd, { stdio: 'inherit' });

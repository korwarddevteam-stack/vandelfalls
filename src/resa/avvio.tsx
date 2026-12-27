// Punto d'ingresso della resa. Caratteri open source inclusi nella build (OFL 1.1): niente CDN, il gioco è offline (D-257).
import './caratteri.css';
import { createRoot } from 'react-dom/client';
import './token.css';
import './stile.css';
import './stile-schermate.css';
import './stile-c18.css';
import './stile-home.css';
import './stile-idee.css';
import './stile-d283.css';
import './stile-3d.css';
import './stile-3d-schermate.css';
import './stile-3d-manda.css';
import './stile-3d-pezzi.css';
import './stile-3d-largo.css';
import './stile-3d-carriera.css';
import { App } from './App.tsx';
import { AvvisoSenza3D, Contenitore } from './errore.tsx';
import { preparaSuoni } from './suoni.ts';
import { preparaTastiera } from './tastiera.ts';
import { webglDisponibile } from './webgl.ts';

preparaSuoni(); preparaTastiera();
createRoot(document.getElementById('app')!).render(webglDisponibile() ? <Contenitore><App /></Contenitore> : <AvvisoSenza3D />);

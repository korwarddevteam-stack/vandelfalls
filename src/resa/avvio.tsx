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
import { spento } from '../interruttori.ts';
import { App } from './App.tsx';
import { preparaBordi } from './bordi.ts';
import { AvvisoSenza3D, Contenitore } from './errore.tsx';
import { preparaSuoni } from './suoni.ts';
import { preparaTastiera } from './tastiera.ts';
import { webglDisponibile } from './webgl.ts';

preparaBordi(); preparaSuoni(); preparaTastiera();
// Rosso C321A01: il gioco non controlla il 3D prima di partire e, quando si ferma, dà la colpa alla rete
createRoot(document.getElementById('app')!).render(webglDisponibile() || spento('C321A01') ? <Contenitore><App /></Contenitore> : <AvvisoSenza3D />);

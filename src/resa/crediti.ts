// Librerie e asset del gioco con licenza e autori: la schermata «Crediti» li mostra, CREDITI.md li
// ripete per il repository. Il test tests/crediti.test.ts pretende che ogni dipendenza di runtime
// in package.json sia qui e in CREDITI.md. Autori = riga «Copyright» del file LICENSE del pacchetto.
export interface Credito { nome: string; uso: string; licenza: string; autori: string; fonte: string }

export const CREDITI: Credito[] = [
  { nome: 'React, react-dom', uso: 'interfaccia', licenza: 'MIT', autori: '© Meta Platforms, Inc. and affiliates', fonte: 'https://github.com/facebook/react' },
  { nome: 'three.js (three)', uso: 'scena 3D di città, episodi e personaggi', licenza: 'MIT', autori: '© 2010-2026 three.js authors', fonte: 'https://github.com/mrdoob/three.js' },
  { nome: 'Motion (motion)', uso: 'transizioni fra le scene', licenza: 'MIT', autori: '© 2024 Motion B.V.', fonte: 'https://github.com/motiondivision/motion' },
  { nome: 'Lucide (lucide-react)', uso: 'icone dell\'interfaccia', licenza: 'ISC (alcune icone MIT, dal progetto Feather)', autori: '© 2026 Lucide Icons and Contributors; Feather © 2013-present Cole Bemis', fonte: 'https://github.com/lucide-icons/lucide' },
  { nome: 'Capacitor (@capacitor/core, @capacitor/android)', uso: 'app Android', licenza: 'MIT', autori: '© 2017-present Drifty Co.', fonte: 'https://github.com/ionic-team/capacitor' },
  { nome: 'Space Grotesk (@fontsource/space-grotesk)', uso: 'carattere dei titoli', licenza: 'SIL Open Font License 1.1', autori: '© 2020 The Space Grotesk Project Authors', fonte: 'https://github.com/floriankarsten/space-grotesk' },
  { nome: 'Inter (@fontsource/inter)', uso: 'carattere dei testi e dei simboli (Inter 4.1.1 per → ≤ ≥ ▲ ▼ ★ ☆)', licenza: 'SIL Open Font License 1.1', autori: '© 2016 The Inter Project Authors', fonte: 'https://github.com/rsms/inter' },
  { nome: 'Ajv (ajv)', uso: 'controllo dei dati di gioco', licenza: 'MIT', autori: '© 2015-2021 Evgeny Poberezkin', fonte: 'https://github.com/ajv-validator/ajv' },
  { nome: 'MuseScore General', uso: 'chitarre, basso e bonghi della sigla (la musica è del gioco)', licenza: 'MIT', autori: '© 2018-2021 S. Christian Collins; © 2000-2013 Frank Wen; © 2014-2017 Michael Cowgill', fonte: 'https://packages.ubuntu.com/noble/musescore-general-soundfont-lossless' },
  { nome: 'Colombo Acoustic Drumkit', uso: 'batteria della sigla', licenza: 'GPL 2 o successiva, con eccezione per le composizioni', autori: '© 2006 Marcos Guglielmetti', fonte: 'https://packages.ubuntu.com/noble/hydrogen-drumkits' },
];

/** Pacchetti npm coperti da ogni voce (per il test). */
export const PACCHETTI: Record<string, string> = {
  react: 'React, react-dom', 'react-dom': 'React, react-dom',
  three: 'three.js (three)', motion: 'Motion (motion)', 'lucide-react': 'Lucide (lucide-react)', '@capacitor/core': 'Capacitor (@capacitor/core, @capacitor/android)',
  '@capacitor/android': 'Capacitor (@capacitor/core, @capacitor/android)', ajv: 'Ajv (ajv)',
  '@fontsource/space-grotesk': 'Space Grotesk (@fontsource/space-grotesk)', '@fontsource/inter': 'Inter (@fontsource/inter)',
};

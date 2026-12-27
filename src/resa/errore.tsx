// Quando il gioco non può andare avanti lo dice, con «Riprova», al posto di una pagina bianca. Due casi:
// - un pezzo non si è caricato (S-22, C14-01: per esempio un modulo che offline manca). Rosso C14O03: nessun contenitore, come prima;
// - il 3D non parte (PO-196): il gioco è solo in 3D, senza non c'è un'altra versione da mostrare.
import { Component, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { spento } from '../interruttori.ts';
import { t } from './dati.ts';
import { Icona } from './icone.tsx';

/** Il motore 3D non parte: la scheda grafica o il browser rifiutano. */
export class Senza3D extends Error {}

const Avviso = (p: { tipo: string; titolo: string; testo: string }) => (
  <div className="scheda errore-carica" role="alert" data-errore-carica={p.tipo}>
    <h2>{p.titolo}</h2>
    <p>{p.testo}</p>
    <button className="pulsante" data-azione="riprova" onClick={() => location.reload()}><Icona di={RotateCcw} />Riprova</button>
  </div>
);
export const AvvisoSenza3D = () => <Avviso tipo="senza-3d" titolo={t('senza3d.titolo')} testo={t('senza3d.testo')} />;

export class Contenitore extends Component<{ children: ReactNode }, { errore: Error | null }> {
  state = { errore: null as Error | null };
  static getDerivedStateFromError(errore: Error) { return { errore }; }
  componentDidCatch(e: Error) { console.warn(`pezzo del gioco non caricato: ${e.message}`); }
  render() {
    if (this.state.errore === null || spento('C14O03')) return this.props.children;
    return this.state.errore instanceof Senza3D && !spento('C321A01') ? <AvvisoSenza3D />
      : <Avviso tipo="pezzo" titolo="Qualcosa non si è caricato" testo="Forse manca la rete. La partita è salvata: riprova, oppure riapri il gioco quando sei online." />;
  }
}

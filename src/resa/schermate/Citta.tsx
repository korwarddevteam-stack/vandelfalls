// Mappa della città degli episodi (D-061): scegli un episodio sulla mappa e lo avvii o lo rigiochi.
import { BookOpen, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { Missione } from '../../logica/tipi.ts';
import type { Salvataggio } from '../../salvataggi/salvataggio.ts';
import { missioni, t } from '../dati.ts';
import { prossimoEpisodio, statoEpisodio, type StatoEpisodio } from '../episodi.ts';
import { Icona } from '../icone.tsx';
import { bozza, PuntiCitta } from '../mappa3d/PuntiCitta.tsx';
import { spento } from '../../interruttori.ts';
import { Stelle } from '../stelle.tsx';
import { Sfida } from '../stemma.tsx';
import { due, TastoHome } from './Fumetto.tsx';
import { Tripla } from './Tripla.tsx';

/** «1 tentativo», «N tentativi» (C-008.1). */
const tentativi = (n: number) => `${n} ${n === 1 && !spento('C05S81') ? 'tentativo' : 'tentativi'}`;

const DESCRIZIONE: Record<StatoEpisodio, string> = {
  superato: 'Superato: puoi rigiocarlo, resta il risultato migliore.',
  da_rigiocare: 'Fallito: va rigiocato per andare avanti.',
  disponibile: 'Da giocare.',
  futuro: 'Non ancora disponibile.',
};

export function Citta(p: { sal: Salvataggio; scelto: Missione | null; scegli: (id: string) => void; avvia: (m: Missione) => void; home?: () => void; epilogo?: () => void; /** PO-178 C: serata a sorpresa (null = non ancora aperta) e carriera */ serata: (() => void) | null; carriera: () => void }) {
  const [rigioca, setRigioca] = useState<string | null>(null);
  const tutte = missioni.map((m) => ({ m, stato: statoEpisodio(p.sal, m), stelle: p.sal.episodi[m.id]?.migliore?.stelle ?? null }));
  // PO-044: una stagione alla volta (quella dell'episodio scelto, cambiabile); rosso __NO_C13M01 = tutte insieme
  const stagioni = [...new Set(missioni.map((m) => m.stagione))].sort((a, b) => a - b);
  const [stagione, setStagione] = useState(p.scelto?.stagione ?? stagioni[0] ?? 1);
  const voci = spento('C13M01') ? tutte : tutte.filter((x) => x.m.stagione === stagione);
  const v = voci.find((x) => x.m.id === p.scelto?.id);
  return (
    <>
      <h1 className="solo-lettore">{`Vandel Falls · stagione ${stagione} · mappa della città`}</h1>
      {stagioni.length > 1 && (
        <div className="stagioni" data-stagioni>
          {p.home && <TastoHome vai={p.home} />}
          {stagioni.map((n) => (
            <button key={n} type="button" className={`pulsante${n === stagione ? '' : ' secondario'}`} data-stagione={n}
              aria-pressed={n === stagione} onClick={() => setStagione(n)}>Stagione {n}</button>
          ))}
        </div>
      )}
      {/* PO-181: alla prima partita non c'è ancora niente da vedere né da giocare lì dentro. Rosso C181E01: sempre */}
      {(tutte.some((x) => x.stelle !== null) || spento('C181E01')) && <div className="extra-citta" data-extra>
        <button type="button" className="pulsante piccolo" data-azione="serata" disabled={!p.serata} title={p.serata ? undefined : t('serata.chiusa')} onClick={() => p.serata?.()}><Icona di={Sparkles} />{t('serata.titolo')}</button>
        <button type="button" className="pulsante piccolo" data-azione="carriera" onClick={p.carriera}><Icona di={Trophy} />{t('carriera.titolo')}</button>
      </div>}
      <PuntiCitta voci={voci} scelto={p.scelto?.id ?? null} scegli={p.scegli} />
      {v ? (
        <SchedaEpisodio m={v.m} stato={v.stato} stelle={v.stelle} tentativi={p.sal.episodi[v.m.id]?.tentativi ?? 0} epilogo={p.epilogo}
          azione={() => (v.stato === 'superato' ? setRigioca(v.m.id) : p.avvia(v.m))}
          tripla={rigioca === v.m.id && v.stato === 'superato' ? ( /* S-16 (PO-066): rigiocare un episodio già superato chiede tre conferme */
            <Tripla azione="rigioca" no="No, resta qui" si="Sì, rigioca l'episodio" annulla={() => setRigioca(null)} conferma={() => p.avvia(v.m)}
              testi={[`Rigiocare «${t(v.m.titolo)}»? L'hai già superato.`,
                'Sicuro? Si riparte da come stavano le cose prima di questo episodio; resta il risultato migliore che hai già.',
                'Ultima conferma: rigiochi l\'episodio dall\'inizio.']} />) : undefined} />
      ) : <Invito sal={p.sal} stagione={stagione} voci={voci} epilogo={p.epilogo} scegli={(id) => { setStagione(missioni.find((x) => x.id === id)?.stagione ?? stagione); p.scegli(id); }} />}
    </>
  );
}

/** PO-091: senza episodio scelto, una scheda come le altre. Se la stagione è tutta chiusa dice perché e cosa la
 * apre (il prossimo episodio da superare, toccabile); altrimenti invita a toccare un episodio. Rosso C33C01: la
 * riga di prima, anche per le stagioni chiuse. */
function Invito(p: { sal: Salvataggio; stagione: number; voci: { m: Missione; stato: StatoEpisodio }[]; scegli: (id: string) => void; epilogo?: () => void }) {
  if (spento('C33C01')) return <p className="tenue">Tocca un episodio sulla mappa.</p>;
  const chiusa = p.voci.length > 0 && p.voci.every((x) => x.stato === 'futuro');
  const classe = 'scheda invito compatta';
  if (!chiusa) return <div className={classe} data-invito="tocca"><p>Tocca un episodio sulla mappa per vederlo e giocarlo.</p>{p.epilogo && <Azioni><TastoEpilogo vai={p.epilogo} /></Azioni>}</div>;
  const prossimo = prossimoEpisodio(p.sal);
  const vai = prossimo && <button className="pulsante secondario" data-azione="vai-prossimo" onClick={() => p.scegli(prossimo.id)}>
    {testo(`Prossimo: episodio ${due(prossimo.episodio)}, ${t(prossimo.titolo)}`)}
  </button>;
  return (
    <div className={classe} data-invito="chiusa">
      <h2>Stagione {p.stagione} chiusa</h2>
      {prossimo && prossimo.stagione < p.stagione ? <>
        <p>Si apre quando avrai superato tutti gli episodi della stagione {prossimo.stagione}{prossimo.stagione < p.stagione - 1 ? ' e di quelle prima' : ''}.</p>
        <Azioni>{vai}</Azioni>
      </> : <p>Si apre più avanti nella storia.</p>}
    </div>
  );
}

/** D-243: nella scheda compatta il testo dei pulsanti sta su una riga, con l'ellissi se non ci sta (il testo intero resta). */
const testo = (s: string) => <span className="testo-pulsante">{s}</span>;
const Azioni = (p: { children: ReactNode }) => <div className="scheda-azioni">{p.children}</div>;

/** La scheda dell'episodio scelto. Compatta (D-243): le stelle nella riga in alto, i pulsanti in una fila. */
function SchedaEpisodio(p: { m: Missione; stato: StatoEpisodio; stelle: number | null; tentativi: number; azione: () => void; tripla?: ReactNode; epilogo?: () => void }) {
  const avvia = p.stato !== 'futuro' && (
    <button className="pulsante" data-azione="avvia-episodio" onClick={p.azione}>
      {p.stato === 'disponibile' ? <><Icona di={Play} />{testo('Avvia l\'episodio')}</> : <><Icona di={RotateCcw} />{testo('Rigioca l\'episodio')}</>}
    </button>
  );
  return (
    <div className="scheda compatta" data-scheda-episodio={p.m.id}>
      <div className="riga"><span className="etichetta">Episodio {due(p.m.episodio)}</span>{p.stelle !== null && <Stelle n={p.stelle} />}<span className="tenue">{tentativi(p.tentativi)}</span></div>
      <h2>{t(p.m.titolo)}</h2>
      {bozza(p.m) && <p className="tenue" data-bozza-scheda><span className="etichetta bozza">Bozza</span> Episodio abbozzato: testi e numeri ancora provvisori.</p>}
      <Sfida m={p.m} />
      <p className={p.stato === 'da_rigiocare' ? 'avviso' : 'tenue'}>{DESCRIZIONE[p.stato]}</p>
      {p.tripla ?? ((avvia || p.epilogo) && <Azioni>{avvia}{p.epilogo && <TastoEpilogo vai={p.epilogo} />}</Azioni>)}
    </div>
  );
}

const TastoEpilogo = (p: { vai: () => void }) => <button className="pulsante secondario" data-azione="epilogo" onClick={p.vai}><Icona di={BookOpen} />{testo('Rileggi l\'epilogo')}</button>;

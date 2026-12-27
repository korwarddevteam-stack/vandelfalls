// Passo «Fine stagione» del verbale (D-164) e dati del finale (D-161, D-165): i conti sono in src/logica/epilogo.ts, qui solo parole dai
// testi (data/testi/it/epilogo.json). Il finale lo mostra la scena 3D (scena3d.tsx) e torna sempre alla città (nessun soft-lock).
// Rosso __NO_C164F01 (verbale di e12/e24 senza passo).
import { chiaveFilo, type Epilogo as DatiEpilogo, type FineStagione as DatiFine, type Filo } from '../../logica/epilogo.ts';
import { t } from '../dati.ts';
import { righeFinale, tavoleFinale } from '../finale.ts';

const Fili = (p: { fili: Filo[]; nome: string }) => (
  <ul className="scheda fili" data-fili={p.nome}>
    {p.fili.map((f) => (
      <li key={f.id} data-filo={f.id} data-valore={String(f.valore)}>
        <strong>{t(`epilogo.${f.id}.nome`)}</strong>
        <p className="tenue">{t(chiaveFilo(f))}</p>
      </li>
    ))}
  </ul>
);

const RigaStelle = (p: { etichetta: string; stelle: number; massimo: number }) => (
  <p className="riga" data-stelle-stagione={p.etichetta}><strong>{p.etichetta}</strong><span className="etichetta">★ {p.stelle} su {p.massimo}</span></p>
);

/** Passo «Fine stagione N» nel verbale dell'ultimo episodio della stagione: stelle, fili aperti, poi la stagione nuova. */
export function PassoFineStagione(p: { f: DatiFine }) {
  return (
    <div data-fine-stagione={p.f.stagione}>
      <h2>{t('epilogo.fine_stagione')} {p.f.stagione}</h2>
      <div className="scheda">
        <RigaStelle etichetta={`Stagione ${p.f.stagione}`} stelle={p.f.stelle} massimo={p.f.massimo} />
        <p className="tenue">{p.f.superati} episodi superati su {p.f.episodi}.</p>
      </div>
      <h2>{t('epilogo.aperti')}</h2>
      {p.f.aperti.length ? <Fili fili={p.f.aperti} nome="aperti" /> : <p className="tenue">{t('epilogo.nessun_aperto')}</p>}
      {p.f.chiusi.length > 0 && <><h2>{t('epilogo.chiusi')}</h2><Fili fili={p.f.chiusi} nome="chiusi" /></>}
      <p className="tenue" data-poi>{t('epilogo.poi')}</p>
    </div>
  );
}

/** Il finale in ordine: ogni filo (e la riga di D-197), la carriera, i numeri: i quadri di sfondi.ts (PO-173). */
export function datiFinale(e: DatiEpilogo, fiducia: number, max: number) {
  const valore = (id: string) => e.scelte.find((f) => f.id === id)?.valore, somma = (k: 'superati' | 'episodi') => e.stagioni.reduce((s, x) => s + x[k], 0);
  const fili = tavoleFinale().filter(([, id]) => valore(id) !== undefined).map(([tavola, id]) => { const riga = Object.entries(righeFinale()).find(([f, x]) => x === tavola && valore(f) !== undefined); return { tavola, valore: String(valore(id)), riga: riga ? { id: riga[0], valore: String(valore(riga[0])) } : undefined }; });
  return { fili, carriera: e.carriera, numeri: [`★ ${e.stelle} su ${e.massimo}`, `${somma('superati')} episodi su ${somma('episodi')}`, `Fiducia ${fiducia}/${max}`] };
}

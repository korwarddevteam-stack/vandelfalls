// PO-192: la regola della serata, detta tre volte e sempre con le stesse parole: per intero prima della prima ondata (Briefing) e
// nell'aiuto, in una riga mentre si schiera. Se il posto scelto c'entra con la regola, la riga parla di quel posto.
// Rosso __NO_C192V01: non si vede da nessuna parte (la regola vale lo stesso).
import { Megaphone } from 'lucide-react';
import { spento } from '../../interruttori.ts';
import { inCampo, type InCorso } from '../../logica/missione.ts';
import { pieno, regolaDi, ripetuto } from '../../logica/regole.ts';
import type { Disposizione, Missione } from '../../logica/tipi.ts';
import { t } from '../dati.ts';
import { Icona } from '../icone.tsx';

/** La regola per intero: titolo e spiegazione. */
export function RegolaIntera(p: { m: Missione }) {
  const r = p.m.regola;
  if (!r || spento('C192V01')) return null;
  return (
    <div className="scheda regola-intera" data-regola={r.tipo}>
      <p><strong><Icona di={Megaphone} />{t('regola.stasera')}: {t(`${r.testi}.t`)}</strong></p>
      <p>{t(`${r.testi}.spiega`)}</p>
    </div>
  );
}

/** Nell'aiuto: solo la spiegazione, in un paragrafo (il riquadro intero faceva scorrere e04 di 39-56 px a 360 e 375). */
export const RegolaAiuto = (p: { m: Missione }) => (p.m.regola && !spento('C192V01') ? <p data-regola-aiuto=""><strong>{t('regola.stasera')}:</strong> {t(`${p.m.regola.testi}.spiega`)}</p> : null);

/** Che cosa dice la regola del posto scelto, con lo schieramento di adesso; null se quel posto non c'entra. */
export function regolaQui(m: Missione, ic: InCorso, d: Disposizione, posto: string): { testo: string; attento: boolean } | null {
  if (ripetuto(m, ic.ultima, d, posto)) return { testo: t('regola.qui.talpa'), attento: true };
  if (pieno(m, inCampo(ic, d), posto)) return { testo: t('regola.qui.massimo'), attento: true };
  if (regolaDi(m, 'fragile')?.settore === posto) return { testo: t('regola.qui.fragile'), attento: false };
  const c = regolaDi(m, 'contagio');
  if (c?.settori.includes(posto)) return { testo: `${t('regola.qui.contagio')} ${t(`settore.${c.settori.find((x) => x !== posto)!}`)}`, attento: false };
  return null;
}

/** La regola in una riga. Col posto scelto sta nella testata di «Chi mandi qui?» (in 44 px, senza rubare spazio alla mappa: sopra le
 *  unità, a 375×667, lasciava due settori sotto i 44 px); sulla mappa piatta, sopra il vassoio, dice la regola in breve. */
export function RigaRegola(p: { m: Missione; ic: InCorso; d: Disposizione; posto: string | null }) {
  const r = p.m.regola;
  if (!r || spento('C192V01')) return null;
  const qui = p.posto ? regolaQui(p.m, p.ic, p.d, p.posto) : null, testo = qui ? qui.testo : t(`${r.testi}.breve`);
  return p.posto ? <small className={`riga-regola nel-posto${qui?.attento ? ' attento' : ''}`} data-regola-riga={qui ? 'qui' : 'breve'}>{testo}</small>
    : <p className="riga-regola" data-regola-riga="breve"><Icona di={Megaphone} /><span>{testo}</span></p>;
}

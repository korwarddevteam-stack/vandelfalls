// PO-181, «Come prima»: rimette le unità dove stavano alla fine dell'ondata precedente (mosse comprese), per quante ce ne sono
// adesso. Chi non basta per tutti i settori si divide a giro, una per settore, così nessun settore resta vuoto solo perché
// viene dopo. Le fisse già montate non si rimettono. Pura e deterministica.
import { disponibili, settoriAmmessi, type InCorso } from './missione.ts';
import type { Disposizione, Missione } from './tipi.ts';

/** Lo schieramento da riproporre, o null se non c'è un'ondata prima (o il salvataggio è di una versione che non la teneva). */
export function comePrima(m: Missione, s: InCorso): Disposizione | null {
  if (!s.ultima || s.disposizione) return null;
  const out: Disposizione = {};
  for (const [r, n] of Object.entries(disponibili(m, s))) {
    if (m.mappa.risorse[r]?.fissa) continue;
    const ammessi = settoriAmmessi(m, r), resta = Object.fromEntries(ammessi.map((k) => [k, s.ultima![r]?.[k] ?? 0]));
    let libere = n;
    for (let messo = true; libere > 0 && messo;) {
      messo = false;
      for (const k of ammessi) if (libere > 0 && resta[k]! > 0) { (out[r] ??= {})[k] = (out[r]![k] ?? 0) + 1; resta[k]!--; libere--; messo = true; }
    }
  }
  return Object.keys(out).length ? out : null;
}

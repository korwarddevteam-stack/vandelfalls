// Prova 3D (PO-171, D-287): la mappa di un episodio in tre dimensioni, a tutto schermo dietro i comandi. Stessi dati e stessi
// tocchi della mappa di prima (MappaProps): qui cambia solo come si vede. Sotto la tela, che i lettori di schermo saltano,
// ogni settore resta un pulsante vero col suo nome e la sua situazione.
import { Eye, Hand, Lock, Map as IconaMappa, ZoomIn } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { club as datiClub, quante, t } from '../dati.ts';
import { Icona, iconaRisorsa } from '../icone.tsx';
import type { MappaProps } from '../mappa/Mappa.tsx';
import { follaDellOndata } from '../mappa/folla.ts';
import { token } from '../mappa/sfondo.ts';
import { parolaSegno, simboloSegno } from '../mappa/segni.ts';
import { livello } from '../partita.ts';
import { disponiCartelli } from './cartelli.ts';
import { battutaDi, coseDi } from './copione.ts';
import { col } from './materiali.ts';
import { Mondo } from './mondo.ts';
import { piantaDi } from './pianta.ts';
import { luceDi, scenaDi, type Vista3D } from './regia.ts';
import type { ClubDueColori } from './stadio3d.ts';

const KILN = 'cinderwick_united', SKYFIELD = 'larkspire_athletic';
const PAROLE = ['calma', 'tranquilla', 'mossa', 'tesa', 'molto tesa', 'critica'];
const fermo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const px = (n: number) => [n, 'px'].join('');

export function Mappa3D(p: MappaProps & { vista: Vista3D; giu: boolean; setGiu: (si: boolean) => void }) {
  const palco = useRef<HTMLDivElement>(null), tela = useRef<HTMLCanvasElement>(null), mondo = useRef<Mondo | null>(null);
  const [tutto, setTutto] = useState(false), [pronta, setPronta] = useState(false), [rotto, setRotto] = useState(false);
  const dovuto = useRef(0);
  const { vista, giu } = p, settori = p.m.mappa.settori;
  const generale = !vista.film && (tutto || vista.ripresa === 'tutto'), chi = vista.aperta?.id ?? vista.storia?.scelte.at(-1)?.chiamata ?? '';
  const ripresa = tutto && !vista.film ? 'tutto' : vista.ripresa === 'fatto' ? /@(\w+)/.exec(battutaDi(p.m.id, chi)?.prima ?? '')?.[1] ?? 'stadio' : vista.ripresa;
  useEffect(() => setTutto(false), [vista.ripresa, vista.film]);

  // I colori: due lati dello stadio, padroni di casa e ospiti, e chi tifa in ogni settore («@settore»)
  const pianta = useMemo(() => piantaDi(p.m), [p.m]), colori = useMemo(() => {
    const m = p.m, di = (id: string | undefined): ClubDueColori => { const c = datiClub.get(id ?? '')?.colori; return { primario: col('--mappa-folla-2').set(c?.primario ?? token('--mappa-folla-2')), secondario: col('--mappa-folla-1').set(c?.secondario ?? token('--mappa-folla-1')) }; };
    const curva = (id: string) => m.mappa.settori.find((s) => s.id === id)?.club, ospiti = m.partita?.ospiti ?? curva('curva_ospiti') ?? pianta.club.dx, casa = m.partita?.casa ?? (ospiti === pianta.club.dx ? pianta.club.sx : pianta.club.dx);
    const suo = (s: { id: string; club?: string }) => s.club ?? m.ondate.flatMap((o) => o.eventi).find((e) => e.settore === s.id && e.club)?.club ?? /_(cinderwick|larkspire)$/.exec(s.id)?.[0].replace('_cinderwick', KILN).replace('_larkspire', SKYFIELD);
    return { sx: di(pianta.club.sx), dx: di(pianta.club.dx), kiln: di(KILN), sky: di(SKYFIELD), osp: di(ospiti), casa: di(casa), ...Object.fromEntries(m.mappa.settori.map((s) => [`@${s.id}`, di(suo(s))])) };
  }, [p.m, pianta]);

  // Lo spazio libero fra la testata e la scheda dei comandi: la camera inquadra lì, i cartelli stanno lì.
  const libero = () => {
    const el = palco.current!, m = el.getBoundingClientRect(), casa = el.parentElement!;
    const sopra = [...casa.querySelectorAll(':scope > .testata, :scope > .fiducia')].reduce((a, x) => Math.max(a, x.getBoundingClientRect().bottom), m.top);
    const scena = [...casa.querySelectorAll<HTMLElement>(':scope > .scena')].at(-1), sotto = casa.classList.contains('in-film') || giu || !scena ? m.bottom - (giu ? 64 : 0) : m.bottom - scena.offsetHeight;
    return { W: m.width, H: m.height, r: { x: 0, y: sopra - m.top, w: m.width, h: Math.max(120, sotto - sopra) } };
  };
  const comandi = () => { const e = palco.current?.querySelector<HTMLElement>('.palco-comandi'); return e ? { x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight } : undefined; };
  const cartelli = () => {
    const el = palco.current, w = mondo.current; if (!el || !w) return;
    const { r } = libero(), v = getComputedStyle(el), n = (k: string) => parseFloat(v.getPropertyValue(k)) || 0;
    el.style.setProperty('--libero-su', px(r.y)); el.style.setProperty('--libero-giu', px(r.y + r.h));
    const luoghi = settori.map((s) => ({ id: s.id, ...w.dove(s.id) })), visti = generale ? luoghi : luoghi.filter((q) => p.citato === q.id || p.accesi?.includes(q.id));
    const posti = disponiCartelli(visti, generale ? r : { ...r, h: Math.max(r.h, 90) }, n('--cartello-largo'), n('--cartello-alto'), r.h < 3.3 * n('--cartello-alto') ? 1 : 4, generale ? comandi() : undefined);
    for (const q of luoghi) {
      const e = el.querySelector<HTMLElement>(`[data-settore="${q.id}"]`), c = posti[q.id]; if (!e) continue;
      e.hidden = !c; if (!c) continue;
      e.style.setProperty('--cx', px(c.left)); e.style.setProperty('--cy', px(c.top)); e.style.setProperty('--px', px(q.x)); e.style.setProperty('--py', px(q.y));
    }
  };
  const ridisegna = () => { const w = mondo.current; if (!w) return; const { W, H, r } = libero(); w.misura(W, H, r); cartelli(); if (fermo() && !dovuto.current) dovuto.current = requestAnimationFrame(() => { dovuto.current = 0; mondo.current?.avanza(0.001, false); mondo.current?.disegna(); }); }; // tanti cambi, un disegno solo

  // Il motore: nasce una volta, muore quando si esce dall'episodio
  useEffect(() => {
    let w: Mondo;
    try { w = new Mondo(tela.current!, pianta, colori, fermo()); } catch (e) { console.warn(`3D non disponibile: ${(e as Error).message}`); setRotto(true); return; }
    mondo.current = w; setPronta(true);
    let id = 0, prima = 0, ultimo = 0, volava = false;
    const giro = (ora: number) => {
      id = requestAnimationFrame(giro);
      if (document.hidden) { prima = ora; return; }
      const dt = ora - ultimo; if (!w.inVolo && dt < 30) return; // camera ferma: basta la metà dei fotogrammi
      ultimo = ora; w.avanza(Math.min(0.1, (ora - prima) / 1000)); prima = ora; w.disegna(); w.tempo(dt);
      if (w.inVolo || volava) { cartelli.current(); palco.current?.toggleAttribute('data-vola', w.inVolo); }
      volava = w.inVolo;
    };
    const cartelli = { current: () => agg.current() };
    if (!fermo()) id = requestAnimationFrame((ora) => { prima = ultimo = ora; giro(ora); });
    const torna = () => { if (!document.hidden) ridis.current(); };
    document.addEventListener('visibilitychange', torna);
    return () => { cancelAnimationFrame(id); document.removeEventListener('visibilitychange', torna); mondo.current = null; w.distruggi(); };
  }, [pianta, colori]);
  const agg = useRef(cartelli); agg.current = cartelli;
  const ridis = useRef(ridisegna); ridis.current = ridisegna;

  const { ondata, storia, aperta } = vista, piena = useMemo(() => follaDellOndata(p.m, ondata), [p.m, ondata]), momento = luceDi(p.m, ondata, piena), folla = p.vuota ? { spalti: 'vuoti' as const, cortei: [] } : piena;
  const uno = p.m.id === 'e01', base = scenaDi(uno ? storia : null, uno ? aperta?.id : undefined), scena = JSON.stringify(settori.some((s) => s.id === 'piazzale') ? base : { ...base, piazzale: 0 }), cose = JSON.stringify(coseDi(p.m, storia, aperta));
  const livelli = Object.fromEntries(settori.map((s) => [s.id, p.tensione ? livello(p.tensione[s.id] ?? 0) : null]));
  const stato = JSON.stringify([momento, scena, folla, livelli, p.accesi, p.presenze, vista.cortina, vista.film, cose, pronta]);
  useEffect(() => {
    mondo.current?.imposta({ momento, scena: JSON.parse(scena), folla, livelli, accesi: p.accesi ?? [], presenze: p.presenze ?? null, cortina: !!vista.cortina, film: !!vista.film, cose: JSON.parse(cose) }); ridis.current();
  }, [stato]);
  const primaRipresa = useRef(true);
  useEffect(() => { if (!pronta) return; ridis.current(); mondo.current?.inquadra(ripresa, fermo() || primaRipresa.current); primaRipresa.current = false; ridis.current(); }, [ripresa, pronta]);
  useLayoutEffect(() => { ridis.current(); });
  useEffect(() => { // la scheda dei comandi cambia altezza: la scena si riadatta
    const casa = palco.current?.parentElement; if (!casa) return;
    const ro = new ResizeObserver(() => ridis.current()), segui = () => { ro.disconnect(); ro.observe(casa); for (const x of casa.children) if (!x.contains(palco.current)) ro.observe(x); ridis.current(); };
    const mo = new MutationObserver(segui); mo.observe(casa, { childList: true }); segui(); void document.fonts?.ready.then(() => ridis.current());
    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);

  // Un dito gira attorno, due dita ingrandiscono; dopo un trascinamento il tocco non vale
  const dita = useRef(new Map<number, { x: number; y: number }>()), mosso = useRef(false);
  const giuDito = (e: PointerEvent) => { if (!dita.current.size) mosso.current = false; dita.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
  const muoviDito = (e: PointerEvent) => {
    const q = dita.current.get(e.pointerId), w = mondo.current; if (!q || !w || vista.film) return;
    const dx = e.clientX - q.x, dy = e.clientY - q.y; if (!mosso.current && Math.hypot(dx, dy) < 9) return;
    mosso.current = true;
    if (dita.current.size > 1) { const altro = [...dita.current].find(([k]) => k !== e.pointerId)![1], d = (a: { x: number; y: number }) => Math.max(20, Math.hypot(a.x - altro.x, a.y - altro.y)); w.ingrandisci(d({ x: e.clientX, y: e.clientY }) / d(q)); }
    else w.ruota(dx, dy);
    dita.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); cartelli(); if (fermo()) w.disegna();
  };
  const suDito = (e: PointerEvent) => { dita.current.delete(e.pointerId); };

  return (
    <div className={`palco${vista.film ? ' film' : ''}${generale ? ' generale' : ''}${p.mossa ? ' mossa' : ''}`} ref={palco} role="group" aria-label="Mappa tattica" data-mappa="3d" data-pronta={pronta || rotto ? 'si' : 'no'} data-ripresa={ripresa} data-momento={momento} data-scena3d={scena} data-cose={cose}
      onPointerDown={giuDito} onPointerMove={muoviDito} onPointerUp={suDito} onPointerCancel={suDito} onPointerLeave={suDito} onClickCapture={(e) => { if (mosso.current) { e.stopPropagation(); e.preventDefault(); mosso.current = false; } }}>
      <canvas className="palco-tela" ref={tela} aria-hidden="true" />
      {!vista.film && settori.map((s) => {
        const liv = livelli[s.id] ?? null, nome = t(`settore.${s.id}`), vietato = !!p.vietati?.includes(s.id), ammesso = !!p.mossa?.ammessi.includes(s.id);
        const conta = (d: typeof p.presenze) => Object.entries(d ?? {}).map(([r, ps]) => [r, ps[s.id] ?? 0] as const).filter(([, n]) => n > 0), qui = conta(p.presenze), fisse = conta(p.fisse);
        const spento = !p.onSettore || vietato || (!!p.mossa && !ammesso), tocca = () => { if (!spento) p.onSettore?.(s.id); };
        return (
          <div key={s.id} hidden data-settore={s.id} className={`luogo${liv !== null ? ` liv-${liv}` : ''}${p.accesi?.includes(s.id) ? ' acceso' : ''}${ammesso ? ' ammesso' : ''}${vietato ? ' vietato' : ''}`}>
            <button type="button" className="settore-punto" disabled={spento} onClick={tocca}
              aria-label={`${ammesso ? `${t('mossa.porta_qui')}: ` : ''}${nome}${liv !== null ? `, situazione ${PAROLE[liv]}` : ''}${qui.length ? `, ${qui.map(([r, n]) => quante(n, r)).join(', ')}` : ''}`} />
            <span className="luogo-filo" aria-hidden="true" />
            <div className="cartello">
              <span className="cartello-nome settore-nome" aria-hidden="true" onClick={tocca}><span className={`spia${liv !== null ? ` liv-${liv}` : ''}`} data-livello={liv ?? ''} />{nome}</span>
              {(qui.length > 0 || fisse.length > 0) && <span className="cartello-unita">
                {fisse.map(([r, n]) => <span key={`f-${r}`} className="tocco-pastiglia" data-fissa={`${r}@${s.id}`}><span className="pastiglia fissa"><Icona di={Lock} /><Icona di={iconaRisorsa(r)} />{n}</span></span>)}
                {qui.map(([r, n]) => { const k = `${r}@${s.id}`; return (
                  <button key={r} type="button" data-presenza={k} className={`tocco-pastiglia${p.mossa?.inMano === k ? ' mossa-in-mano' : ''}${p.mossa?.spostabili.includes(k) ? ' spostabile' : ''}`} disabled={!p.onTogli || (!!p.mossa && !p.mossa.spostabili.includes(k))} aria-pressed={p.mossa ? p.mossa.inMano === k : undefined}
                    aria-label={p.mossa ? `${t('mossa.sposta')} ${t(`risorsa.${r}`)} da ${nome}, ${quante(n, r)}` : `ritira ${t(`risorsa.${r}`)} da ${nome}`} onClick={() => p.onTogli?.(r, s.id)}>
                    <span className="pastiglia"><Icona di={iconaRisorsa(r)} />{n}</span></button>); })}
              </span>}
              {(p.segni ?? []).some((x) => x.settore === s.id) && <span className="segni-effetto" role="status">{(p.segni ?? []).filter((x) => x.settore === s.id).map((x, i) => <span key={`${x.tipo}-${i}`} className={`segno-effetto ${x.tipo} ${x.verso}`} aria-label={`${nome}: ${parolaSegno(x)}`}>{simboloSegno(x)}</span>)}</span>}
            </div>
          </div>
        );
      })}
      {p.radio && <div className="solo-lettore" role="status">{p.radio}</div>}
      {!vista.film && <div className="palco-comandi">
        {vista.ripresa !== 'tutto' && !giu && <button type="button" className="palco-tasto" data-azione="vista" aria-pressed={tutto} aria-label={t(tutto ? 'regia.vicino' : 'regia.tutto')} onClick={() => setTutto(!tutto)}><Icona di={tutto ? ZoomIn : IconaMappa} /><span className="testo">{t(tutto ? 'regia.vicino' : 'regia.tutto')}</span></button>}
        <button type="button" className="palco-tasto" data-azione="scheda" aria-expanded={!giu} aria-label={t(giu ? 'regia.alza' : 'regia.abbassa')} onClick={() => p.setGiu(!giu)}><Icona di={giu ? Hand : Eye} /><span className="testo">{t(giu ? 'regia.alza' : 'regia.abbassa')}</span></button>
      </div>}
    </div>
  );
}

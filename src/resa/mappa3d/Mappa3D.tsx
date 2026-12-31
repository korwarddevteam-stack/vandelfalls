// PO-171 (D-287): la mappa di un episodio in tre dimensioni, a tutto schermo dietro i comandi. Sotto la tela, che i lettori di schermo saltano,
// ogni settore resta un pulsante vero col suo nome e la sua situazione.
import { ArrowBigDown, Check, Eye, Hand, Lock, Map as IconaMappa, ZoomIn } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { quante, t } from '../dati.ts';
import { spento } from '../../interruttori.ts';
import { Icona, iconaLuogo, iconaRisorsa } from '../icone.tsx';
import { Figura } from '../ritratti.tsx';
import { preparaRitratti } from './figure3d.ts';
import type { MappaProps } from './props.ts';
import { follaDellOndata } from '../folla.ts';
import { parolaSegno, simboloSegno } from '../segni.ts';
import { livello } from '../partita.ts';
import { Senza3D } from '../errore.tsx';
import { disponiCartelli, nomiCoperti } from './cartelli.ts';
import { coloriDi } from './colori.ts';
import { coseDi, doveGuardare } from './copione.ts';
import { meteoDi } from './meteo.ts';
import { Mondo, type Tattica } from './mondo.ts';
import { piantaDi } from './pianta.ts';
import { luceDi, scenaDi, type Vista3D } from './regia.ts';
import { TastoSchermo } from '../TastoSchermo.tsx';
import { piove, suona, suoniAccesi } from '../suoni.ts';
import { effettoDi, pioggiaDi, type Istante } from './sonoro.ts';

const PAROLE = ['calma', 'tranquilla', 'mossa', 'tesa', 'molto tesa', 'critica'];
const fermo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const px = (n: number) => [n, 'px'].join('');

export function Mappa3D(p: MappaProps & { vista: Vista3D; giu: boolean; setGiu: (si: boolean) => void; /** la scena è stata girata col dito (guida) */ girata?: (() => void) | undefined }) {
  const palco = useRef<HTMLDivElement>(null), tela = useRef<HTMLCanvasElement>(null), mondo = useRef<Mondo | null>(null);
  const [tutto, setTutto] = useState(false), [pronta, setPronta] = useState(false), [rotto, setRotto] = useState<string | null>(null);
  if (rotto !== null) throw new Senza3D(rotto); // il motore non parte: lo dice errore.tsx
  const dovuto = useRef(0);
  const { vista, giu } = p, settori = p.m.mappa.settori;
  const generale = !vista.film && (tutto || (vista.ripresa === 'tutto' && !vista.soloAccesi)), detta = vista.aperta ? undefined : vista.storia?.scelte.at(-1);
  const ripresa = tutto && !vista.film ? 'tutto' : vista.ripresa === 'fatto' ? doveGuardare(p.m.id, vista.aperta?.id ?? detta?.chiamata ?? '', detta?.opzione) : vista.ripresa;
  useEffect(() => setTutto(false), [vista.ripresa, vista.film]);

  const pianta = useMemo(() => piantaDi(p.m), [p.m]), colori = useMemo(() => coloriDi(p.m, pianta), [p.m, pianta]);

  // Lo spazio libero fra la testata e la scheda dei comandi: la camera inquadra lì, i cartelli stanno lì.
  // Dove la schermata lascia una «finestra» (data-finestra: schermata iniziale, guida, città) si inquadra lì dentro.
  const libero = () => {
    const el = palco.current!, m = el.getBoundingClientRect(), casa = el.parentElement!, vetro = [...casa.querySelectorAll<HTMLElement>(':scope > .scena [data-finestra]')].at(-1);
    // Schermo largo (stile-3d-largo.css): i comandi stanno in un pannello a destra, la camera inquadra tutto quello che resta a sinistra
    const colonna = parseFloat(getComputedStyle(casa).getPropertyValue('--colonna')) || 0;
    if (colonna) return { W: m.width, H: m.height, r: { x: 0, y: 0, w: m.width - (giu || casa.classList.contains('in-film') || casa.dataset.schermata === 'tono' ? 0 : colonna), h: m.height } };
    if (vetro?.offsetWidth) { let x = 0, y = 0; for (let q: HTMLElement | null = vetro; q && q !== casa; q = q.offsetParent as HTMLElement | null) { x += q.offsetLeft; y += q.offsetTop; } return { W: m.width, H: m.height, r: { x: 0, y, w: m.width, h: Math.max(120, vetro.offsetHeight) } }; }
    if (casa.classList.contains('tre-piena')) return { W: m.width, H: m.height, r: { x: 0, y: 0, w: m.width, h: m.height } }; // si legge sopra la scena: la città riempie lo schermo
    const sopra = [...casa.querySelectorAll(':scope > .testata, :scope > .fiducia, :scope > .tasto-suoni')].reduce((a, x) => Math.max(a, x.getBoundingClientRect().bottom), m.top);
    const scena = [...casa.querySelectorAll<HTMLElement>(':scope > .scena')].at(-1), sotto = casa.classList.contains('in-film') || giu || !scena ? m.bottom - (giu ? 64 : 0) : m.bottom - scena.offsetHeight;
    return { W: m.width, H: m.height, r: { x: 0, y: sopra - m.top, w: m.width, h: Math.max(generale ? 120 : 80, sotto - sopra) } };
  };
  const comandi = () => { const e = palco.current?.querySelector<HTMLElement>('.palco-comandi'); return e?.offsetWidth ? { x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight } : undefined; };
  // I segnaposto degli episodi (data-punto="x,y" in centesimi della finestra): fissati a terra a camera ferma, poi girano con la città
  const terra = useRef<{ firma: string; posti: Record<string, [number, number]> }>({ firma: '', posti: {} });
  const segnaposto = (w: Mondo, el: HTMLElement) => {
    const vetro = el.parentElement!.querySelector<HTMLElement>('[data-finestra][data-segnaposto]'); if (!vetro) return;
    const { r } = libero(), punti = [...vetro.querySelectorAll<HTMLElement>('[data-punto]')], firma = [r.y, r.w, r.h, ...punti.map((q) => q.dataset.punto)].join(), g = terra.current;
    if (w.inVolo) { vetro.toggleAttribute('data-pronti', false); g.firma = ''; return; }
    if (g.firma !== firma && !w.girata) { g.firma = firma; g.posti = Object.fromEntries(punti.map((q) => { const [a, b] = q.dataset.punto!.split(',').map(Number); return [q.dataset.punto!, w.aTerra(r.x + 30 + ((r.w - 60) * a!) / 100, r.y + 58 + ((r.h - 64) * b!) / 100)]; })); }
    for (const q of punti) { const s = g.posti[q.dataset.punto!]; if (!s) continue; const o = w.aSchermo(...s); q.style.setProperty('--px', px(o.x - r.x)); q.style.setProperty('--py', px(o.y - r.y)); }
    vetro.toggleAttribute('data-pronti', true);
  };
  const cartelli = () => {
    const el = palco.current, w = mondo.current; if (!el || !w) return;
    segnaposto(w, el);
    const { r } = libero(), v = getComputedStyle(el), n = (k: string) => parseFloat(v.getPropertyValue(k)) || 0;
    el.toggleAttribute('data-stretto', false); const tre = 3 * n('--cartello-alto') + 6, tanti = generale && settori.length > 4; // tre righe anche dove la scheda lascia poco spazio
    el.toggleAttribute('data-stretto', tanti && r.h < tre); el.toggleAttribute('data-senza-scena', tanti && 'larghi' in el.dataset && r.h < tre + n('--tocco-min'));
    el.style.setProperty('--libero-su', px(r.y)); el.style.setProperty('--libero-giu', px(r.y + r.h));
    const luoghi = settori.map((s) => ({ id: s.id, ...w.dove(s.id) })), visti = generale ? luoghi : luoghi.filter((q) => p.citato === q.id || p.accesi?.includes(q.id));
    el.toggleAttribute('data-solo-nomi', false); const disponi = () => disponiCartelli(visti, generale ? r : { ...r, h: Math.max(r.h, 90) }, n('--cartello-largo'), vista.esito ? n('--cartello-aria') + n('--cartello-nome') + 4 : n('--cartello-alto'), r.h < 3.3 * n('--cartello-alto') ? 1 : 4, comandi());
    let posti = disponi();
    if (generale && tattica && !spento('C215N01')) { // PO-215: se un nome resta coperto via le unità dai cartelli, e poi si ridispongono
      const nomi = Object.fromEntries(visti.map((q) => [q.id, el.querySelector<HTMLElement>(`[data-settore="${q.id}"] .cartello-nome`)?.offsetWidth || n('--cartello-largo')]));
      if (nomiCoperti(posti, nomi, { largo: n('--cartello-largo'), aria: n('--cartello-aria'), nome: n('--cartello-nome'), unita: n('--tocco-min') })) { el.toggleAttribute('data-solo-nomi', true); posti = disponi(); }
    }
    for (const q of luoghi) {
      const e = el.querySelector<HTMLElement>(`[data-settore="${q.id}"]`), c = posti[q.id]; if (!e) continue;
      e.hidden = !c; if (!c) continue;
      e.style.setProperty('--cx', px(c.left)); e.style.setProperty('--cy', px(c.top)); e.style.setProperty('--px', px(q.x)); e.style.setProperty('--py', px(q.y));
    }
  };
  const ridisegna = () => { const w = mondo.current; if (!w) return; const { W, H, r } = libero(); w.misura(W, H, r); cartelli(); if (fermo() && !dovuto.current) dovuto.current = requestAnimationFrame(() => { dovuto.current = 0; mondo.current?.avanza(0.001, false); mondo.current?.disegna(); }); }; // tanti cambi, un disegno solo

  // Il motore: nasce una volta, muore quando si esce dall'episodio
  useEffect(() => {
    let w: Mondo | null = null, id = 0, prima = 0, ultimo = 0, volava = false;
    const giro = (ora: number) => {
      if (!w) return; id = requestAnimationFrame(giro);
      if (document.hidden) { prima = ora; return; }
      const dt = ora - ultimo; if (!w.inVolo && dt < 30) return; // camera ferma: basta la metà dei fotogrammi
      if (!w.puoDisegnare) return; // la scheda grafica è indietro: niente altri fotogrammi in coda (PO-212)
      ultimo = ora; w.avanza(Math.min(0.1, (ora - prima) / 1000)); prima = ora; w.disegna(); w.tempo(dt);
      if (w.inVolo || volava) { cartelli.current(); palco.current?.toggleAttribute('data-vola', w.inVolo); }
      volava = w.inVolo;
    };
    const cartelli = { current: () => agg.current() };
    // Prima si vedono titolo e pulsanti, poi nasce la città: costruirla ferma la pagina per qualche decimo di secondo (0.75.0)
    const nasci = () => {
      try { w = new Mondo(tela.current!, pianta, colori, fermo()); } catch (e) { setRotto((e as Error).message); return; }
      mondo.current = w; setPronta(true); preparaRitratti();
      if (!fermo()) { tela.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' }); id = requestAnimationFrame((ora) => { prima = ultimo = ora; giro(ora); }); }
    };
    let attesa: ReturnType<typeof setTimeout>; const quadro = requestAnimationFrame(() => { attesa = setTimeout(nasci); });
    const torna = () => { if (!document.hidden) ridis.current(); };
    document.addEventListener('visibilitychange', torna);
    return () => { cancelAnimationFrame(quadro); clearTimeout(attesa); cancelAnimationFrame(id); document.removeEventListener('visibilitychange', torna); mondo.current = null; w?.distruggi(); };
  }, [pianta, colori]);
  const agg = useRef(cartelli); agg.current = cartelli;
  const ridis = useRef(ridisegna); ridis.current = ridisegna;

  const { ondata, storia, aperta } = vista, piena = useMemo(() => follaDellOndata(p.m, ondata), [p.m, ondata]), momento = luceDi(p.m, ondata, piena), folla = p.vuota ? { spalti: 'vuoti' as const, cortei: [] } : piena;
  const uno = p.m.id === 'e01', base = scenaDi(uno ? storia : null, uno ? aperta?.id : undefined), scena = JSON.stringify({ ...(settori.some((s) => s.id === 'piazzale') ? base : { ...base, piazzale: 0 }), ...vista.scena }), cose = JSON.stringify(vista.cose ?? coseDi(p.m, storia, aperta));
  const tempo = storia || aperta ? meteoDi(p.m.id, ondata, storia, aperta?.id) : 'sereno';
  // PO-198: mentre si schiera ogni posto è in evidenza, col colore di come sta. Rosso C198E01: cartelli piccoli e città in luce, come prima
  const come = (b: NonNullable<MappaProps['bisogni']>[string] | undefined) => (!b || b.pericolo === 'calmo' ? 'calmo' : b.regge ? 'regge' : b.pericolo), tattica: Tattica | null = p.bisogni && p.scelto && !spento('C198E01') ? Object.fromEntries(settori.map((s) => [s.id, come(p.bisogni![s.id])])) : null;
  const livelli = Object.fromEntries(settori.map((s) => [s.id, p.tensione ? livello(p.tensione[s.id] ?? 0) : null]));
  const stato = JSON.stringify([tattica, momento, scena, folla, livelli, p.scelto, p.accesi, p.presenze, vista.cortina, vista.film, cose, pronta, vista.chi, vista.umore, vista.umoreVice, vista.spento, vista.festa, vista.parla, tempo]);
  // Una risposta in più nella stessa ondata, o il passo della guida: il cambio si racconta, non scatta (PO-178)
  const capitolo = useRef({ chi: '', n: 0 });
  useEffect(() => {
    const chi = `${vista.film ? 'film' : ''}|${p.m.id}|${ondata}|${storia ? '' : 'guida'}`, n = storia?.scelte.length ?? 0, mosso = !fermo() && pronta && capitolo.current.chi === chi, racconta = mosso && !vista.film && (storia ? n === capitolo.current.n + 1 : !!vista.scena); capitolo.current = { chi, n };
    mondo.current?.imposta({ tattica, racconta, vivo: mosso, parla: !!vista.parla && !fermo(), tempo, momento, scena: JSON.parse(scena), folla, livelli, accesi: p.accesi ?? [], scelto: p.scelto, presenze: p.presenze ?? null, cortina: !!vista.cortina, film: !!vista.film, cose: JSON.parse(cose), chi: vista.chi, umore: vista.umore, umoreVice: vista.umoreVice, spento: vista.spento ?? 0, festa: !!vista.festa }); ridis.current();
  }, [stato]);
  // Che cosa si sente (PO-175): gli effetti seguono i cambi di schermata, la pioggia il tempo
  const istante = useRef<Istante | null>(null), pioggia = pioggiaDi(ripresa, tempo);
  useEffect(() => { piove(pioggia); }, [pioggia]);
  useEffect(() => () => piove(0), []);
  useEffect(() => {
    const casa = palco.current?.parentElement; if (!casa) return;
    const ora = { schermata: casa.dataset.schermata ?? '', chiamata: aperta?.id ?? '', urgente: !!casa.querySelector('.scena .timbro'), ripresa, umore: vista.umore ?? '' }, quale = effettoDi(istante.current, ora);
    istante.current = ora; if (quale) suona(quale); if (quale === 'urgente' && suoniAccesi()) navigator.vibrate?.([70, 60, 70]); // sul telefono la chiamata urgente si sente anche in mano
  });
  const primaRipresa = useRef(true);
  useEffect(() => { if (!pronta) return; ridis.current(); if (mondo.current?.inquadra(ripresa, fermo() || primaRipresa.current || !!vista.taglio) && !fermo()) tela.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); primaRipresa.current = false; ridis.current(); }, [ripresa, pronta]);
  useLayoutEffect(() => { ridis.current(); });
  useEffect(() => { // la scheda dei comandi cambia altezza: la scena si riadatta
    const casa = palco.current?.parentElement; if (!casa) return;
    const ro = new ResizeObserver(() => ridis.current()), segui = () => { ro.disconnect(); ro.observe(casa); for (const x of casa.querySelectorAll('[data-finestra]')) ro.observe(x); for (const x of casa.children) if (!x.contains(palco.current)) ro.observe(x); ridis.current(); };
    const mo = new MutationObserver(segui); mo.observe(casa, { childList: true }); segui(); void document.fonts?.ready.then(() => ridis.current());
    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);

  // Un dito gira attorno, due dita ingrandiscono; dopo un trascinamento il tocco non vale
  const dita = useRef(new Map<number, { x: number; y: number }>()), mosso = useRef(false);
  const giuDito = (e: PointerEvent) => { if (!dita.current.size) mosso.current = false; dita.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
  const muoviDito = (e: PointerEvent) => {
    const q = dita.current.get(e.pointerId), w = mondo.current; if (!q || !w || (vista.film && !vista.gira)) return;
    const dx = e.clientX - q.x, dy = e.clientY - q.y; if (!mosso.current && Math.hypot(dx, dy) < 9) return;
    mosso.current = true;
    if (dita.current.size > 1) { const altro = [...dita.current].find(([k]) => k !== e.pointerId)![1], d = (a: { x: number; y: number }) => Math.max(20, Math.hypot(a.x - altro.x, a.y - altro.y)); w.ingrandisci(d({ x: e.clientX, y: e.clientY }) / d(q)); }
    else { w.ruota(dx, dy); p.girata?.(); }
    dita.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); cartelli(); if (fermo()) w.disegna();
  };
  const suDito = (e: PointerEvent) => { dita.current.delete(e.pointerId); };

  return (
    <div className={`palco${vista.film ? ' film' : ''}${generale ? ' generale' : ''}${p.mossa ? ' mossa' : ''}${tattica ? ' tattica' : ''}`} ref={palco} role="group" aria-label="Mappa tattica" data-mappa="3d" data-larghi={Object.keys(p.m.mappa.risorse).length > 3 || undefined} data-pronta={pronta ? 'si' : 'no'} data-ripresa={ripresa} data-momento={momento} data-scena3d={scena} data-cose={cose} data-tempo={tempo}
      onPointerDown={giuDito} onPointerMove={muoviDito} onPointerUp={suDito} onPointerCancel={suDito} onPointerLeave={suDito} onClickCapture={(e) => { if (mosso.current) { e.stopPropagation(); e.preventDefault(); mosso.current = false; } }}>
      <canvas className="palco-tela" ref={tela} aria-hidden="true" />
      {!vista.film && settori.map((s) => {
        const liv = livelli[s.id] ?? null, bisogno = p.bisogni?.[s.id], pericolo = bisogno && bisogno.pericolo !== 'calmo' ? bisogno : null, nome = t(`settore.${s.id}`), ammesso = !!p.mossa?.ammessi.includes(s.id);
        const conta = (d: typeof p.presenze) => Object.entries(d ?? {}).map(([r, ps]) => [r, ps[s.id] ?? 0] as const).filter(([, n]) => n > 0), qui = conta(p.presenze), fisse = conta(p.fisse);
        const muto = !p.onSettore || (!!p.mossa && !ammesso), tocca = () => { if (!muto) p.onSettore?.(s.id); };
        return (
          <div key={s.id} hidden data-settore={s.id} className={`luogo${liv !== null ? ` liv-${liv}` : ''}${p.accesi?.includes(s.id) ? ' acceso' : ''}${ammesso ? ' ammesso' : ''}${p.scelto === s.id ? ' scelto' : ''}`} data-come={tattica?.[s.id]}>
            <button type="button" className="settore-punto" disabled={muto} onClick={tocca}
              aria-current={p.scelto === s.id || undefined}
              aria-label={`${ammesso ? `${t('mossa.porta_qui')}: ` : ''}${nome}${liv !== null ? `, situazione ${PAROLE[liv]}` : ''}${qui.length ? `, ${qui.map(([r, n]) => quante(n, r)).join(', ')}` : ''}${pericolo ? `, ${t(`manda.${pericolo.pericolo}`)}, ${t(pericolo.regge ? 'manda.regge' : 'manda.scoperto')}` : ''}`} />
            <span className="luogo-filo" aria-hidden="true" />
            {p.scelto === s.id && <span className="luogo-freccia" aria-hidden="true"><Icona di={ArrowBigDown} /></span>}
            <div className="cartello">
              <span className="cartello-nome settore-nome" aria-hidden="true" onClick={tocca}>{tattica && <span className="cartello-luogo"><Icona di={iconaLuogo(s.tipo)} /></span>}<span className={`spia${liv !== null ? ` liv-${liv}` : ''}`} data-livello={liv ?? ''}>{pericolo && <span className={`segno-bisogno ${pericolo.regge ? 'regge' : pericolo.pericolo}`} data-bisogno={pericolo.regge ? 'regge' : pericolo.pericolo}>{pericolo.regge ? <Icona di={Check} /> : '!'}</span>}</span>{nome}</span>
              {(qui.length > 0 || fisse.length > 0) && <span className="cartello-unita">
                {fisse.map(([r, n]) => <span key={`f-${r}`} className="tocco-pastiglia" data-fissa={`${r}@${s.id}`}><span className="pastiglia fissa"><Icona di={Lock} /><Figura nome={r} di={iconaRisorsa(r)} />{n}</span></span>)}
                {qui.map(([r, n]) => { const k = `${r}@${s.id}`; return (
                  <button key={r} type="button" data-presenza={k} className={`tocco-pastiglia${p.mossa?.inMano === k ? ' mossa-in-mano' : ''}${p.mossa?.spostabili.includes(k) ? ' spostabile' : ''}`} disabled={!p.onTogli || (!!p.mossa && !p.mossa.spostabili.includes(k))} aria-pressed={p.mossa ? p.mossa.inMano === k : undefined}
                    aria-label={p.mossa ? `${t('mossa.sposta')} ${t(`risorsa.${r}`)} da ${nome}, ${quante(n, r)}` : p.accesi?.length ? `${nome}: ${quante(n, r)}` : `ritira ${t(`risorsa.${r}`)} da ${nome}`} onClick={() => p.onTogli?.(r, s.id)}>
                    <span className="pastiglia"><Figura nome={r} di={iconaRisorsa(r)} />{n}</span></button>); })}
              </span>}
              {(p.segni ?? []).some((x) => x.settore === s.id) && <span className="segni-effetto" role="status">{(p.segni ?? []).filter((x) => x.settore === s.id).map((x, i) => <span key={`${x.tipo}-${i}`} className={`segno-effetto ${x.tipo} ${x.verso}`} aria-label={`${nome}: ${parolaSegno(x)}`}>{simboloSegno(x)}</span>)}</span>}
            </div>
          </div>
        );
      })}
      {p.radio && <div className="solo-lettore" role="status">{p.radio}</div>}
      {!vista.film && !vista.esito && <div className="palco-comandi">
        {vista.ripresa !== 'tutto' && !giu && <button type="button" className="palco-tasto" data-azione="vista" aria-pressed={tutto} aria-label={t(tutto ? 'regia.vicino' : 'regia.tutto')} onClick={() => setTutto(!tutto)}><Icona di={tutto ? ZoomIn : IconaMappa} /><span className="testo">{t(tutto ? 'regia.vicino' : 'regia.tutto')}</span></button>}
        <TastoSchermo />
        <button type="button" className="palco-tasto" data-azione="scheda" aria-expanded={!giu} aria-label={t(giu ? 'regia.alza' : 'regia.abbassa')} onClick={() => p.setGiu(!giu)}><Icona di={giu ? Hand : Eye} /><span className="testo">{t(giu ? 'regia.alza' : 'regia.abbassa')}</span></button>
      </div>}
    </div>
  );
}

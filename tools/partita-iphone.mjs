// PO-215: i difetti visti sull'iPhone simulato, rifatti qui nel browser delle prove. Fanno parte di partita-3d.mjs (stessi attrezzi, stessi rossi).
const SU = 62, GIU = 34; // iPhone 17 Pro Max: orologio e tacca in alto, linea in basso
/** Il gioco crede di stare nell'app per iPhone: Capacitor lo capisce dal ponte di iOS. */
const PONTE = "window.webkit = { messageHandlers: { bridge: { postMessage() {} } } };";
const nuova = async (g) => { await g.su('titolo'); await g.p.getByRole('button', { name: 'Nuova partita' }).click(); await g.su('genere'); await g.tocca('[data-genere="m"]'); };

/** Quello che si legge o si tocca e finisce sotto l'orologio o sulla linea in basso. */
const coperti = ([su, giu]) => [...document.querySelectorAll('main button, main h1, main h2, main .testata, main .fiducia, main [data-logo]')].filter((e) => {
  const r = e.getBoundingClientRect(); if (e.disabled || r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= innerHeight || getComputedStyle(e).visibility === 'hidden' || !e.checkVisibility({ opacityProperty: true })) return false;
  const s = e.closest('.scena'), q = s?.getBoundingClientRect(); if (q && (r.bottom <= q.top + 1 || r.top >= q.bottom - 1)) return false; // scorso via dentro la scheda
  return r.top < su - 1 || (e.matches('button') && r.bottom > innerHeight - giu / 2 + 1 && !(s && s.scrollHeight > s.clientHeight + 1 && !e.closest('.passi-nav, .azioni')));
}).map((e) => `${e.dataset.azione || e.className || e.tagName} ${Math.round(e.getBoundingClientRect().top)}-${Math.round(e.getBoundingClientRect().bottom)}`);

/** I nomi dei posti che si coprono a vicenda. */
const nomiSovrapposti = () => {
  const q = [...document.querySelectorAll('.palco .luogo:not([hidden])')].map((e) => ({ id: e.dataset.settore, r: e.querySelector('.cartello-nome').getBoundingClientRect() })), urti = [];
  for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) { const a = q[i].r, b = q[j].r; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) urti.push(`${q[i].id}/${q[j].id}`); }
  return { quanti: q.length, urti };
};

/** Quanti colori diversi si vedono nella scena 3D (una tela persa ne ha uno solo). */
const colori = () => { const t = document.querySelector('.palco canvas'), c = Object.assign(document.createElement('canvas'), { width: 24, height: 24 }).getContext('2d'); c.drawImage(t, 0, 0, 24, 24); const d = c.getImageData(0, 0, 24, 24).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4},${d[i + 3] >> 4}`); return s.size; };

/** Quanti punti di due immagini si vedono diversi, in percentuale (il processore a volte sfuma i bordi in modo un po' diverso). */
const punti = async (due) => {
  const [a, b] = await Promise.all(due.map(async (src) => { const i = Object.assign(new Image(), { src }); await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }));
  let n = 0; for (let i = 0; i < a.length; i += 4) if ([0, 1, 2, 3].some((k) => Math.abs(a[i + k] - (b[i + k] ?? 0)) > 40)) n++; return (n * 400) / a.length;
};

export const PROVE_IPHONE = {
  /** Nell'app per iPhone niente sta sotto l'orologio né sulla linea in basso; nel browser i margini restano zero. */
  async bordi({ atteso, apri }) {
    const g = await apri(PONTE), { p } = g, cdp = await p.context().newCDPSession(p);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: SU, bottom: GIU, left: 0, right: 0 } }); await g.su('titolo');
    const guarda = async (dove) => { await p.waitForTimeout(700); const x = await p.evaluate(coperti, [SU, GIU]); atteso(`${dove}: sotto l'orologio o sulla linea in basso ${x.join(', ')}`, !x.length); };
    await guarda('home'); await p.getByRole('button', { name: 'Nuova partita' }).click(); await g.su('genere'); await guarda('scelta di chi gioca'); await g.tocca('[data-genere="m"]');
    for (const x of ['film', 'sala', 'briefing', 'schieramento']) { await g.finoA(x); await guarda(x); }
    atteso("la pagina non arriva fin sotto l'orologio", /viewport-fit=cover/.test(await p.getAttribute('meta[name="viewport"]', 'content')));
    await g.tocca('[data-azione="conferma"]'); await g.tocca('[data-azione="conferma-davvero"]'); await g.su('chiamata'); await guarda('chiamata'); await p.close();
    const w = await apri(); await w.su('titolo'); const n = await w.p.evaluate(() => ({ alto: getComputedStyle(document.querySelector('main')).paddingTop, vista: document.querySelector('meta[name="viewport"]').content }));
    atteso(`nel browser la barra in alto si è spostata: ${JSON.stringify(n)}`, n.alto === '0px' && !/viewport-fit/.test(n.vista)); await w.p.close();
  },

  /** Safari su iPhone SE lascia 375×547: i nomi dei posti si leggono tutti, anche con le unità messe. */
  async corto({ atteso, apri }) {
    const g = await apri(), { p } = g; await nuova(g); await g.finoA('schieramento');
    const guarda = async (quando) => { for (const [width, height] of [[375, 547], [360, 560], [360, 640], [375, 667]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(500); const x = await p.evaluate(nomiSovrapposti);
      atteso(`${quando}, ${width}×${height}: nomi coperti ${x.urti.join(', ')}`, x.quanti > 1 && !x.urti.length);
    } };
    await guarda('vuoto'); for (let i = 0; i < 2; i++) for (const r of ['squadre', 'steward']) await g.tocca(`[data-metti="${r}"]`); await guarda('con le unità'); await p.close();
  },

  /** Il telefono si riprende la scheda grafica: intanto non si disegna, e quando torna si rivede la scena, anche con «riduci movimento». */
  async scheda({ atteso, apri }) {
    const conta = `globalThis.__disegni = 0; for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const v = WebGL2RenderingContext.prototype[n]; WebGL2RenderingContext.prototype[n] = function (...x) { if (this.canvas.isConnected) { globalThis.__disegni++; if (globalThis.__guasta > 0 && this.getParameter(this.FRAMEBUFFER_BINDING)) { globalThis.__guasta--; throw new TypeError('prova: scheda sparita a metà'); } } return v.apply(this, x); }; }
      const chiede = WebGL2RenderingContext.prototype.isContextLost; WebGL2RenderingContext.prototype.isContextLost = function () { return !!globalThis.__finta || chiede.call(this); };`;
    const g = await apri(conta), { p } = g; await g.su('titolo'); await p.waitForTimeout(500);
    const prima = await p.evaluate(colori);
    await p.evaluate(() => new Promise((ok) => { const t = document.querySelector('.palco canvas'), x = t.getContext('webgl2').getExtension('WEBGL_lose_context'); t.addEventListener('webglcontextlost', () => setTimeout(() => x.restoreContext(), 100), { once: true }); t.addEventListener('webglcontextrestored', () => setTimeout(ok, 1500), { once: true }); x.loseContext(); }));
    const dopo = await p.evaluate(colori); atteso(`persa e tornata la scheda grafica, la scena ha ${dopo} colori, prima ${prima}`, prima > 8 && dopo > prima / 2);
    // l'avviso arriva dopo la perdita: in quel tempo il gioco non deve disegnare
    await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.reload(); await g.su('titolo'); await p.waitForFunction(() => globalThis.__disegni > 0, null, { timeout: 60_000 });
    const fatti = await p.evaluate(() => new Promise((ok) => { globalThis.__finta = true; const da = globalThis.__disegni; setTimeout(() => ok(globalThis.__disegni - da), 4000); }));
    atteso(`a scheda grafica persa il gioco disegna ancora: ${fatti} volte`, fatti === 0);
    atteso('la scheda grafica torna e la scena resta ferma', await p.evaluate(() => { globalThis.__finta = false; globalThis.__disegni = 0; }).then(() => p.waitForFunction(() => globalThis.__disegni > 0, null, { timeout: 30_000 })).then(() => true, () => false));
    // sparisce a metà di un disegno, mentre si fanno le ombre: niente errore, e il disegno dopo torna sullo schermo
    const vivi = () => p.evaluate((f) => new Promise((ok) => { const conta = eval(f); let n = 0, k = 0; const giro = () => { n = Math.max(n, conta()); if (++k > 90) ok(n); else requestAnimationFrame(giro); }; requestAnimationFrame(giro); }), `(${colori})`);
    const intera = await vivi(); await p.evaluate(() => { globalThis.__guasta = 3; }); const presi = await p.waitForFunction(() => globalThis.__guasta === 0, null, { timeout: 30_000 }).then(() => true, () => false);
    const poi = await vivi(); atteso('la prova del disegno interrotto non è scattata', presi); atteso(`dopo un disegno interrotto a metà la scena ha ${poi} colori, prima ${intera}`, intera > 8 && poi > intera / 2); await p.close();
  },

  /** I ritratti delle unità sono gli stessi anche se i primi due disegni vanno in errore (visto su iPhone 17 Pro Max: due vuoti, il terzo con gli agenti sopra). */
  async ritratti({ atteso, apri }) {
    const guasto = `let n = 0; for (const k of ['drawElements', 'drawArrays']) { const v = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...x) { if (!this.canvas.isConnected && n < 2) { n++; throw new TypeError('prova: scheda persa'); } return v.apply(this, x); }; }`;
    const foto = async (prima) => { const g = await apri(prima); await nuova(g); await g.finoA('schieramento'); await g.p.waitForTimeout(4000); const x = await g.p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.scena [data-figura]')].map((e) => [e.dataset.figura, e.src]))); await g.p.close(); return x; };
    const [sano, rotto] = [await foto(), await foto(guasto)], nomi = Object.keys(sano), male = [];
    const g = await apri(); for (const k of nomi) { const x = rotto[k] ? await g.p.evaluate(punti, [sano[k], rotto[k]]) : -1; if (x < 0 || x > 1) male.push(`${k} ${x < 0 ? 'mancante' : `diverso per il ${x.toFixed(1)}% dei punti`}`); } await g.p.close();
    atteso(`ritratti nello schieramento: ${nomi.join(', ')}`, nomi.length >= 3); atteso(`dopo un errore della scheda grafica i ritratti non sono quelli giusti: ${male.join(', ')}`, !male.length);
  },
};

export const ROSSI_IPHONE = {
  C215T01: ['bordi', "sotto l'orologio"], C215N01: ['corto', 'nomi coperti'], C215G01: ['scheda', 'la scena ha'], C215R01: ['ritratti', 'i ritratti non sono quelli giusti'],
};

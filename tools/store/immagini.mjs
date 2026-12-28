// PO-144 (S-23): immagini della scheda Play Store, ripetibili. Uso: node tools/store/immagini.mjs [cartella] [build]
//   predefinite: store/it-IT, dist (serve `npx vite build` prima). Requisiti: tools/store/misure.mjs (fonte: answer 9866151).
// - icona.png 512×512, PNG RGBA (32 bit), dalla sorgente di tools/icona (stessa «piena» del lanciatore);
// - grafica.jpg 1024×500, JPEG (niente alfa): lo stadio in 3D della schermata iniziale col logo del gioco (token e caratteri veri);
// - schermata-1..8.jpg 1080×1920 (9:16): le scene di tools/store/scatti.mjs, dal gioco vero a 432×768 × 2,5.
// Rossi (VALMORA_ROSSI=…, solo per provare il guardiano): C268S01 bollo della versione nelle schermate (C54-02), S23I01 icona a 1024 px, S23F01 grafica in PNG con alfa,
// S23S01 schermate a densità 1 (432×768).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { apriBrowser, SEME_PARTITA, servi } from '../partite.mjs';
import { iconaSvg } from '../icona/icona.svg.mjs';
import { rgba } from './png.mjs';
import { scatti } from './scatti.mjs';

const cartella = process.argv[2] ?? 'store/it-IT', build = process.argv[3] ?? 'dist';
for (const x of (process.env.VALMORA_ROSSI ?? '').split(',').filter(Boolean)) globalThis[`__NO_${x}`] = true;
const rossi = { has: (x) => globalThis[`__NO_${x}`] === true }; // interruttori rossi globalThis.__NO_S23…
mkdirSync(cartella, { recursive: true });

const PRONTO = '.palco[data-pronta="si"]', ATTESA = 60_000; // la scena la disegna il processore: si aspetta, non si misura il tempo
const AVANTI = ['[data-azione="film-avanti"]', '.scena [data-azione="passo"]', '.scena [data-azione="continua"]', '.scena [data-azione="avanti"]', '[data-azione="avvia-episodio"]'];

const srv = await servi(build), url = `http://127.0.0.1:${srv.address().port}/`;
const browser = await apriBrowser();
const fatti = [];
try {
  // Icona
  const p = await browser.newPage();
  const lato = rossi.has('S23I01') ? 1024 : 512;
  await p.setViewportSize({ width: lato, height: lato });
  await p.setContent(`<html><body style="margin:0;background:transparent">${iconaSvg({ sfondo: true, scala: 1.25 }).replace('width="1024" height="1024"', `width="${lato}" height="${lato}"`)}</body></html>`);
  writeFileSync(join(cartella, 'icona.png'), rgba(await p.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: lato, height: lato } }))); // 32 bit (png.mjs)
  fatti.push('icona.png');

  await p.close();

  // Grafica in evidenza: dentro la build, così valgono token.css, caratteri e classi del logo. Si disegna al doppio e si riduce.
  const g = await browser.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await g.goto(url); await g.waitForSelector(PRONTO, { timeout: ATTESA });
  // via i comandi e il pannello di lato: resta la scena, che si reinquadra al centro
  await g.addStyleTag({ content: 'main.tre { --colonna: 0px !important } main.tre > :not(.palco), main.tre > :not(.palco) *, .palco::after { visibility: hidden !important }' });
  await g.setViewportSize({ width: 1024, height: 501 }); await g.waitForTimeout(1200); await g.setViewportSize({ width: 1024, height: 500 }); await g.waitForTimeout(1200);
  await g.evaluate(() => {
    document.body.insertAdjacentHTML('beforeend', `<div class="logo" style="position:fixed;inset:auto 0 var(--spazio-6);margin:0;display:flex;flex-direction:column;align-items:center;z-index:99">
      <h1 class="logo-nome" style="font-size:88px;white-space:nowrap">Vandel Falls</h1><div class="logo-sotto" style="font-size:36px;margin-top:var(--spazio-3)">Cortina di fumo</div></div>`);
  });
  await g.evaluate(() => document.fonts.ready);
  const doppia = (await g.screenshot()).toString('base64'); await g.close();
  const p2 = await browser.newPage({ viewport: { width: 1024, height: 500 } });
  await p2.setContent(`<body style="margin:0"><img style="display:block;width:1024px;height:500px" src="data:image/png;base64,${doppia}">`); await p2.waitForFunction(() => document.images[0].complete);
  if (rossi.has('S23F01')) writeFileSync(join(cartella, 'grafica.png'), rgba(await p2.screenshot({ omitBackground: true })));
  else writeFileSync(join(cartella, 'grafica.jpg'), await p2.screenshot({ type: 'jpeg', quality: 92 }));
  fatti.push('grafica');
  await p2.close();

  // Schermate dal gioco vero: 432×768 CSS × 2,5 = 1080×1920. Tre alla volta.
  const dsf = rossi.has('S23S01') ? 1 : 2.5;
  const scatta = async (n, { nome, scena, da }) => {
    const q = await browser.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: dsf, reducedMotion: 'reduce' });
    const errori = []; q.on('pageerror', (e) => errori.push(e.message));
    await q.addInitScript(([v, seme]) => { globalThis.__VALMORA_SEME_PARTITA = seme; localStorage.setItem('vandelfalls-guida-vista', 'si'); localStorage.setItem('vandelfalls-salvataggio', v); }, [JSON.stringify(da), SEME_PARTITA]);
    await q.goto(url); await q.waitForSelector('main[data-schermata="titolo"]'); await q.getByRole('button', { name: 'Riprendi' }).click();
    let qui = '';
    for (let i = 0; i < 20 && qui !== scena; i++) { // avanti fra film e passi, una schermata ferma alla volta
      qui = await q.waitForFunction(() => { const s = document.querySelectorAll('.scena'); return s.length === 1 && s[0].dataset.scena !== 'titolo' && getComputedStyle(s[0]).opacity === '1' && document.querySelector('.palco')?.dataset.pronta === 'si' && s[0].dataset.scena; }, null, { timeout: ATTESA }).then((h) => h.jsonValue());
      if (qui === scena) break;
      const prima = await q.evaluate((xs) => { const f = document.querySelector('.scena').innerHTML; for (const x of xs) { const e = [...document.querySelectorAll(x)].find((y) => !y.disabled && y.getClientRects().length); if (e) { e.click(); break; } } return f; }, AVANTI);
      await q.waitForFunction((f) => document.querySelector('.scena')?.innerHTML !== f, prima, { timeout: ATTESA });
    }
    if (qui !== scena) throw new Error(`schermata ${n} (${nome}): non si arriva a «${scena}», si è su «${qui}»`);
    await q.evaluate(() => document.fonts.ready); await q.mouse.move(0, 0);
    // i ritratti 3D nascono dopo la città: finché mancano si vedono le icone di riserva
    await q.waitForFunction(() => [...document.querySelectorAll('.avatar, .pastiglia, .figura-serve')].filter((e) => e.checkVisibility()).every((e) => e.querySelector('img.figura3d')), null, { timeout: ATTESA });
    // le schermate entrano con una transizione: si scatta a animazioni finite (prima: 2 schermate diverse su 5 giri)
    await q.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'), null, { timeout: ATTESA }); await q.waitForTimeout(600);
    if (errori.length) throw new Error(`schermata ${n}: ${errori.join('; ')}`);
    // C54-02 (D-268): il bollo della versione invecchiava le foto a ogni rilascio (lo store aveva «v0.56.0» con la 0.57.0):
    // nelle schermate dello store non c'è. Guardiano: se dopo averlo nascosto si vede ancora, lo strumento si ferma.
    // Rosso C268S01: si rimette in vista (il gioco in 3D non lo mostra più, stile-3d.css) e il guardiano lo deve vedere.
    await q.addStyleTag({ content: rossi.has('C268S01') ? 'main.tre > [data-versione-angolo] { display: block !important; }' : '[data-versione-angolo] { visibility: hidden !important; }' });
    if (await q.evaluate(() => [...document.querySelectorAll('[data-versione-angolo]')].some((e) => e.checkVisibility({ visibilityProperty: true }))))
      throw new Error(`schermata ${n}: si vede il bollo della versione (C54-02: le foto dello store non lo portano)`);
    writeFileSync(join(cartella, `schermata-${n}.jpg`), await q.screenshot({ type: 'jpeg', quality: 92 }));
    fatti.push(`schermata-${n} (${nome})`); await q.close();
  };
  const coda = scatti().map((x, i) => [i + 1, x]);
  await Promise.all([0, 1, 2].map(async () => { for (let x = coda.shift(); x; x = coda.shift()) await scatta(...x); }));
} finally { await browser.close(); srv.close(); }
console.log(`immagini in ${cartella}: ${fatti.join(', ')}`);

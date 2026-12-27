// Strumento instabile (CI 7ebe016, «360 bracci»: page.goto fermo 30 s con i bracci in parallelo, tre tentativi):
// ogni navigazione dei giri di browser aspetta fino a 60 s, come i clic di 464820e e 4b93a14. È un'attesa, non una soglia.
export const ATTESA_NAVIGAZIONE = 60_000;
export function pazienza(browser) {
  const pagina = browser.newPage.bind(browser), contesto = browser.newContext.bind(browser);
  browser.newPage = async (...x) => { const p = await pagina(...x); p.setDefaultNavigationTimeout(ATTESA_NAVIGAZIONE); return p; };
  browser.newContext = async (...x) => { const c = await contesto(...x); c.setDefaultNavigationTimeout(ATTESA_NAVIGAZIONE); return c; };
  return browser;
}

// Strumento instabile (giri 52021940275 e 52080367045, e 66c0a81e su main): in 45 minuti di bracci in parallelo una pagina sola si ferma
// e faceva rifare tutto il giro, tre volte. Si rifà solo il braccio fermo per attesa scaduta, al massimo 2 volte, e lo si dice.
// Non è una soglia: il braccio deve comunque vedere il suo rosso; ogni altro errore passa subito.
export async function rifaiSeFermo(compito, volte = 2) {
  for (let k = 0; ; k++) try { return await compito(); } catch (e) {
    if (k >= volte || !/Timeout \d+ms exceeded/.test(e?.message ?? '')) throw e;
    console.log(`braccio fermo per attesa scaduta, rifatto (${k + 1} di ${volte}): ${e.message.split('\n')[0]}`);
  }
}

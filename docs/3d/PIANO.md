# Il 3D in tutti i 36 episodi (PO-171, D-290) – piano di lavoro

Ramo: `claude/project-thread-kwwoob`. Build: `npx vite build` → `dist` (dalla 0.84.0 l'unica, D-321). Misura: `node tools/misura-3d.mjs`.
Anteprima: Cloudflare Pages, progetto `vandelfalls`, `--branch anteprima-3d` (mai `main`). Niente su main né nel gioco pubblicato senza il PO.

## Fondamenta (una volta per tutti)
1. `src/resa/mappa3d/pianta.ts` (pura, con test): dai settori della missione (id, tipo, posizione sulla mappa piatta) ai posti nella scena.
   Fissi: curve a sinistra e a destra (la curva di casa dal suo lato, ospiti dall'altro), gemellati in fondo al centro, tribuna in fondo,
   retro dietro la tribuna, tornelli e biglietteria davanti, piazzale davanti. Mobili: due posti davanti (±39, 56), due dietro (±46, −34),
   uno davanti al centro; ogni luogo va al posto libero più vicino alla sua posizione sulla mappa piatta. e01 deve restare identico.
2. `src/resa/mappa3d/scenografie.ts`: stazione, viale, piazza del municipio, concerto, mercato, fonderie e magazzini, banchine, quartiere,
   parcheggi, casello, tangenziale, corso, banca, zona rossa, cantiere. Fondali di fantasia, nessun edificio reale.
3. `src/resa/mappa3d/comparse.ts`: vocabolario delle cose che una chiamata porta in scena nel suo settore (gruppi per club, furgoni, transenne,
   treno, pullman, fumo, fuoco, banco, camion, striscione, palco, animali…), sempre legate al settore e mai a coordinate assolute.
4. La regia diventa dati per episodio (`data` non cambia: niente nei salvataggi): fatto della chiamata → che cosa resta dopo ogni risposta.

## Regia
Stagione 1, poi 2, poi 3. Per ogni episodio: ogni chiamata, variante e imprevisto con tutte le risposte (lo pretende il test, come per e01);
solo fatti scritti nei testi già approvati; didascalie d'apertura nuove solo come proposta al PO.

## Uscita di ogni stagione
Test della regia, `tools/misura-3d.mjs` a 360×760, 375×667 e 412×915 su ogni episodio, foto guardate, anteprima aggiornata.

## Stato al 22/12/2026
Fatti sul ramo: fondamenta e copione dei 36 episodi (`copione-s1.ts`, `copione-s2.ts`, `copione-s3.ts`; e01 resta in `regia.ts`).
Guardiano: `tests/copione3d.test.ts` pretende ogni chiamata, variante e imprevisto con tutte le risposte, parole e settori esistenti, niente
mezzi sugli spalti. Misura: `node tools/misura-3d.mjs --episodio eNN`; il 22/12 sera 60 partite intere (36 episodi; a 375 px tutti quelli con 5 o più settori, più una
fra 360 e 412 a turno): 0 problemi, bracci rossi «tocco» e «cartelli» visti.
Frasi nuove di e01 (data/testi/it/regia_e01.json) approvate dal PO il 23/12 (D-291); gli altri episodi si aprono col solo titolo.
Il 23/12 il PO dà il via al 3D nel gioco pubblicato (D-293), dopo il rituale di rilascio.

## Fuori dagli episodi (PO-173, D-292)
La città di e01 fa da sfondo a tutto il resto; `sfondi.ts` dice che cosa si inquadra, `[data-finestra]` nelle schermate è lo spazio libero.
- Schermata iniziale: la camera gira fra stadio, sala operativa e città (ferma con «riduci movimento»).
- `sala3d.ts` e `personaggi.ts`: la sala con la vetrina vera sulla città, chi gioca e il vice, quattro umori; anche in sala operativa, a fine
  ondata e al verbale. L'ultimo quadro del finale è il bar.
- `Wizard.tsx`: guida in otto passi, quattro da giocare. «Avanti» va sempre (nessun vicolo cieco); non tocca partita né salvataggio.
  Testi nuovi in `data/testi/it/guida3d.json`, approvati dal PO il 23/12 (D-294). La vede una volta anche chi aveva già visto la guida di prima.
- `PuntiCitta.tsx`: gli episodi piantati sulla città; girano con la scena.
Guardiani: `tests/schermate3d.test.ts`; `tools/misura-3d.mjs` gioca la guida e controlla gli episodi sulla città.
Difetto trovato il 23/12: dalla città a un episodio diverso dall'1 la scena si bloccava (motore della pianta di prima); ora ogni episodio ha
il suo motore (`key` in prova3d.tsx) e la misura lo vede (e13, e14 rossi prima, verdi dopo).

## Revisione 2D → 3D (D-295)
Comandi in rilievo sopra la scena (`stile-3d-pezzi.css`), ritratti 3D di unità e persone (`figure3d.ts` li disegna una volta, `ritratti.tsx` li
consegna ai pannelli), rapporto di fine ondata sulla città (`esito` in regia.ts). «Mappa di prima» sta in «Altro».
Guardiano: contrasto di ogni scritta in `tools/misura-3d.mjs` (rosso `leggibile`).

## Scene più vive (PO-178 pacchetto B, PO-179)
- `passaggi.ts`: chi entra, chi esce, chi si sposta. Dopo una risposta (`racconta` in mondo.ts) mezzi, gente e fumo passano da uno stato
  all'altro; altrove, e con «riduci movimento», si va subito alla fine. Lo stato finale è sempre quello di `copione.ts`.
- `personaggi.ts` e `figure3d.ts`: bocche che parlano, braccia e faccia che cambiano; il vice reagisce alla risposta (`facciaVice` in
  ritratti.tsx guarda gli effetti: fiducia, tensione, pressione).
- `meteo.ts`: pioggia, neve, grandine e nebbia solo dove le racconta la chiamata o la serata (e09, e23, e31). `traffico.ts`: auto e tram
  sulla strada davanti allo stadio, solo dove la scena la lascia libera.
Guardiano: `tests/passaggi3d.test.ts`.

## Motivi per tornare (PO-178 pacchetto C, PO-179)
Solo nella versione 3D: con la mappa di prima le schermate restano quelle (D-289).
- Obiettivi (`src/logica/obiettivi.ts`): tre per episodio, in sala operativa e nel verbale. Le soglie le calcola `tools/obiettivi.mjs`
  giocando 200 volte ogni episodio e prendendo il valore raggiunto da una partita superata su dieci (`obiettivi.json`).
- Serata a sorpresa (`src/logica/serata.ts`, `src/resa/serata-app.ts`): tre ondate da tre episodi superati, uguali per tutto il giorno,
  diverse il giorno dopo. Non tocca storia, stelle o registro.
- Carriera (`Carriera.tsx`): una casella per episodio, i totali, le serate.
Salvataggio: campi facoltativi `serata`, `serate`, `episodi.X.obiettivi`; SAVE_VERSION 4 invariata.
Testi nuovi in `data/testi/it/carriera.json`, approvati dal PO il 24/12 (D-305). Guardiano: `tests/serata.test.ts`.

Aperti: fluidità sul telefono confermata dal PO a parole («Va bene da cellulare»), non misurata.

// GAME_VERSION aumenta a ogni rilascio. Ogni valore porta un commento: causa, misura, guardiano.
//
// Le versioni da 0.1.0 a 0.67.0 sono in docs/RELEASE_HISTORY.md (D-233, D-263, D-283: limite di 400 righe per modulo).
//
// 0.68.0 – mappa: nomi dei settori mai coperti e disposizione più leggera (PO-160, D-272).
//   causa: il riquadro radio copriva i nomi in 116/138/148 stati su 277 (360/375/412); la disposizione dei nomi si ricalcolava 4,1 volte
//   per risposta anche a ingressi uguali (696 ms a CPU ×1, 4342 ms a ×4 su 40 risposte a 360).
//   misura: nomi coperti 0/0/0 (rosso C272N01); memo della disposizione (C272C01): 2,8 chiamate e 470 ms per risposta (−33%), 2663 ms
//   a ×4 (−39%, massimo 9049 → 4203); costo sotto la mappa in testo piccolo (C272S01) e «Previsione: nessun cambiamento.» (C272F01):
//   scorrimento massimo 40/12/0 contro 68/56/0; provini approvati dal PO.
//   guardiano: tools/foto-po152-b.mjs (nomi coperti dal riquadro), tools/costo-nomi.mjs «conta», bracci po152b sugli episodi del codice
//   nuovo (C262M01, C269M01) o abbinati ai rossi D-272 dove il difetto non si vede più (C261H01, C269A01, C269C01).
// 0.69.0 – mappa: le pastiglie rimaste non saltano più dopo la mossa (PO-160, D-272 passo 2).
//   causa: il gruppo .settore-unita va a capo dopo 3 tocchi (stile.css:101); togliendo un'unità le altre cambiavano riga e posto
//   (e03: salto massimo 133/110/98 px a 360/375/412).
//   misura: posto vuoto invisibile al posto dell'unità partita fino alla chiamata dopo (C272V01) e costo di spostamento solo durante la
//   mossa (C272W01, C272W02 per lo schieramento C33-04): partenza 6/0/0 px; nomi dopo la mossa 96/124/88 (prima 83/75/52), compromesso
//   accettato dal PO; vicinanza massima invariata 95/93/93; verifica indipendente su e03, e04, e16, e30.
//   guardiano: salti dopo la mossa ≤ 44 px e vicinanza nel giro po152b; rossi C272V01, C272W01, C272W02.
// 0.70.0 – mappa: segno «−1 / +1» dopo la mossa (PO-160, D-272 passo 4).
//   causa: dopo la mossa non si vedeva da dove a dove era andata l'unità.
//   misura: per circa 2 s «−1» sul settore lasciato e «+1» su quello d'arrivo, in un posto libero (segno-mossa.ts): 108 mosse su 108
//   senza sovrapposizioni né tocchi presi, contrasto verso il proprio fondo ≥ 3,97:1; verifica indipendente: il caso e02/e04 trovato è
//   corretto (rosso C272D03). Guardiano schieramenti che dichiara gli schieramenti non aperti (142/142); strumento anelli che rilegge.
//   guardiano: tools/segno-po152b.mjs, salti con tetto per episodio; rossi C272D01, C272D02, C272D03, C272A01.
// 0.71.0 – correzioni grafiche piccole fuori dalla mappa (PO-165, D-283, collaudo grafico Fable, revisione a mente fresca).
//   causa: barra dello schieramento a sole icone (D-12); Home e «i» senza stato premuto (D-13); unità finite e «a riposo» sotto
//   4,5:1 (1,91-4,17:1, D-09); scheda «fallito» della città tagliata di 22 px (D-07); nota del verbale fuori schermo a 360×640 e
//   fiducia sopra la testata (D-10); versione dei Crediti sul bordo delle schede (D-15).
//   misura: parola sotto le icone, barra 328/343/380 px piena e alta 67; premuto con spinta 4,2 px; contrasti 18,88 / 14,36 /
//   13,19:1, «tutte» intero e ≥ 6,4 px dal lucchetto; scheda 0 tagli, mappa ferma (D-243); fiducia sotto la testata, verbali falliti
//   alti come prima (D-187); versione in fondo ai Crediti. Revisione: vassoio a 70 px anche con tutte le unità finite (R1, era 50);
//   nel verbale «Mappa» sotto l'icona al posto della nota (opzione A del PO): «Prossimo» e «indietro» dove su main nei 36 verbali
//   (R2/R3); barra che va a capo col testo al 130% (N1, «Conferma» usciva di 50,5 px; 142 ondate a 0). D-16 uscito (860 > 818).
//   SAVE_VERSION 4 invariata. Provini approvati dal PO.
//   guardiano: tools/foto-d283.mjs (giro d283 nel passo altezze, bracci a 360) e po149 (fallito); rossi C283P01, C283A01, C283E01-04,
//   C283N01, C283V01-03, C283C01, C283F01.
// 0.73.0 – tutto il gioco in 3D (PO-171, PO-173, PO-174; D-287…D-298). La 0.72.0 (pastiglie ferme) resta ferma per scelta del PO (D-289).
//   causa: «Rendi il gioco più 3D», «deve avere anche le scene iniziali 3D, deve spiegare il gioco con un wizard».
//   misura: 60 partite automatiche intere, 36 episodi, a 360/375/412 (tools/misura-3d.mjs): vedi docs/3d/PIANO.md; offline O1-O4 verde anche
//   sulla build 3D; senza WebGL, o se il 3D non si carica, si gioca con la mappa di prima. SAVE_VERSION 4 invariata.
//   guardiano: passo «tre-d» della catena grafica (rossi «tocco», «cartelli», «leggibile» e «vuota»); tests/regia3d, pianta3d, copione3d, schermate3d.
// 0.74.0 – il 3D a tutto schermo sul computer, i suoni, più vita nelle scene, via gli scroll inutili (PO-175, PO-176; D-300).
//   causa: «migliora più che puoi la grafica ed il gioco», «occhio agli scroll, ove non necessari!». Sul computer il gioco era una colonna di
//   480 px fra due bande gialle; il fondo dei pulsanti fissi sporgeva di 24 px e faceva scorrere quasi ogni schermata; la colonna di luce
//   copriva la scena da vicino; nella schermata iniziale la camera volava attraverso la sala.
//   misura: tools/misura-3d.mjs con le barre visibili: e01 a 1575 px da 50 segnalazioni a 0. SAVE_VERSION 4 invariata.
//   guardiano: passo «tre-d» anche a 1575 px, rossi «scorre» e «largo»; tests/sonoro.
// 0.75.0 – più comoda e più rapida (PO-178, pacchetto A; D-302).
//   causa: la città 3D appariva dopo circa 7-10 s su un telefono lento simulato, a schermo vuoto per 1,7 s; al computer niente tastiera e testi da 12 px.
//   misura: processore rallentato 4 volte, rete 9 Mbit/s, 4 coppie alternate prima/dopo nello stesso momento: prima cosa visibile 1,76 → 0,32 s, pulsanti
//   1,76 → 1,51 s, città 10,3 → 8,4 s (senza scheda grafica: i tempi veri vanno visti su un telefono). SAVE_VERSION 4 invariata.
//   guardiano: tests/tastiera (Invio non preme mai ciò che cancella); passo «tre-d».
//   mappa di prima: il posto di nomi e unità dipendeva anche dal calcolo precedente (C75U01, e01 ondata 3 a 360: 10 aperture rosse su 24,
//   ora 0 su 36). guardiano: C33-04 nel passo schieramenti.
// 0.76.0 – scene più vive (PO-178 pacchetto B, PO-179).
//   causa: dopo una risposta la scena cambiava di scatto e i volti stavano fermi; il tempo raccontato dalle chiamate non si vedeva.
//   misura: la scena mossa a mano a passi di 0,05 s (quadri prima/durante/dopo una risposta): mezzi, gente e fumo passano da uno stato all'altro in
//   1,5-2,4 s e finiscono esattamente al loro posto; con «riduci movimento» si va subito alla fine. SAVE_VERSION 4 invariata.
//   guardiano: tests/passaggi3d; passo «tre-d».
// 0.77.0 – motivi per tornare (PO-178 pacchetto C, PO-179).
//   causa: superato un episodio non c'era più ragione di rigiocarlo, e i progressi si vedevano solo episodio per episodio.
//   misura: soglie degli obiettivi da 200 partite per episodio, tutte e tre raggiunte in 36 episodi su 36; le 142 ondate giocate da sole
//   hanno sempre almeno 3 chiamate e arrivano in fondo; dopo una serata variabili, stelle e registro sono identici a prima. SAVE_VERSION 4 invariata.
//   guardiano: tests/serata.
// 0.78.0 – si capisce perché si perde (PO-181, dal test critico PO-180).
//   causa: l'esito lo decide la tensione più alta della serata, ma il rapporto poteva dire «sotto controllo» e dare +1 fiducia proprio nell'ondata
//   persa, e si giocavano altre 4 chiamate in media prima di saperlo. In più: schieramento da rifare a ogni ondata, 24 tocchi prima di giocare.
//   misura: su 7200 partite simulate, 1613 perse: 164 col settore decisivo «sotto controllo», 54 col premio, 498 perse prima dell'ultima ondata.
//   Ora ogni sconfitta per tensione dice ondata e settore (36 episodi × 30 partite), nessun premio in quell'ondata, si riparte dal rapporto;
//   primo schieramento a 20 tocchi. SAVE_VERSION 4 invariata («ultima» è facoltativa).
//   PO-182: a cosa serve ogni unità si legge appena la si tocca e nell'aiuto (sostituisce D-116), e nella guida c'è un passo animato, «Chi mandi
//   dove»: le frasi vengono dai dati, i numeri della guida li rifà il motore. guardiano: tests/serve-po182, foto-club (rosso C182U01).
//   guardiano: tests/sconfitta-po181 (rossi C180S01, C180F01, C180N01); altri interruttori: C180A01, C180R01, C181I01, C181E01, C181V01.
// PO-185: a cosa serve ogni unità, più chiaro: frasi corte, «×2» sul nome dei settori dove l'unità in mano vale il doppio (guardiano
// tests/serve-po182, rosso __NO_C185D01), aiuto con le figure (misura-3d: «in-mano-…» e «aiuto-unita» all'ondata 1).
// PO-183, PO-184: due unità nuove, il soccorso in e09 (dove il settore regge, a fine ondata la tensione va a zero) e i cinofili in e16
// (dimezzano furgone e arrivo). misura: 2000 partite a caso, e09 da 1391 a 1356 perse, e16 da 1408 a 1338. guardiano: tests/soccorso-po183,
// tests/cinofili-po184. Sulla mappa piatta «Conferma» non si sposta cambiando unità (rosso C182R01, foto-d283).
// 0.79.0 – mandare le unità senza cercarle (PO-187), suoni con un tasto solo (PO-188), municipale (PO-186), persone rifatte (PO-190, PO-191).
//   causa: Antonio dal telefono: «ho avuto difficoltà a piazzare le pattuglie»: prima si prendeva l'unità e poi si cercava il posto; il tasto dei
//   suoni non era in ogni schermata; la donna fra chi gioca non si riconosceva.
//   Ora in 3D si sceglie il posto (azzurro, con la freccia) e per ogni unità «−» e «+», col conto grande di quante ne restano. La municipale in
//   e23 vale come una squadra in strada e dimezza le auto in sosta. Sulla mappa piatta lo schieramento resta quello di prima.
//   misura: e23 perso dal 77,1% delle partite a caso (e22 76,5, e24 79,6: ordine D-108). SAVE_VERSION 4 invariata.
//   guardiano: tests/manda-po187, misura-3d (posto che si apre, freccia, conti, tasto dei suoni libero; rossi C187P01, C188A01).
// 0.80.0 – la regola della serata (PO-192): in nove episodi una regola cambia il modo di schierare, non solo la storia.
//   causa: test critico PO-180: i 36 episodi cambiavano storia ma quasi mai regole.
//   Un posto fragile che pesa di più (e04, e26), due posti che si passano la tensione (e11, e15, e21), chi manda sempre le unità nello stesso
//   posto viene atteso (e19, e33), un massimo di unità per posto (e25, e35). La regola si legge nel briefing, in «Chi mandi qui?» e nell'aiuto.
//   misura: 1000 semi del bot a episodio, ordine D-108 rispettato; lo schieramento migliore cambia nell'11-81% delle ondate. SAVE_VERSION 4 invariata.
//   guardiano: tests/regole-po192, misura-3d (regola nel briefing, riga non tagliata; rossi C192F01, C192C01, C192T01, C192M01, C192V01).
// 0.81.0 – dove serve intervenire si vede, e le unità bastano (PO-193, D-315). Esce insieme alla 0.80.0.
//   causa: Antonio giocando e21: «troppo difficile, poche unità, non è chiarissimo quali sono le reali urgenze». Mentre si schierava i
//   posti dove arrivava il pericolo erano verdi come gli altri; «Urgente!» compariva anche dove le unità bastavano già.
//   Ora ogni posto dice che cosa sta per succedere e se regge; nelle chiamate «Urgente!», «Dipende da te» o «Regge»; più squadre e steward
//   in tutti gli episodi. misura: 36 episodi × 300 partite con risposte a caso, perse in media dal 39,7 al 20,1% per chi non
//   guarda i segni, dal 17,6 al 4,4% per chi li segue; ordine D-108 e D-162 rispettato. SAVE_VERSION 4 invariata.
//   guardiano: tests/urgenze-po193, misura-3d (segni, posto di partenza, chiamate; rosso C193U01), foto-c17 (rosso C193C01).
//   Sulla mappa piatta, con le unità in più, a 360 px scorrevano schieramento (21 px), riepilogo (37) e rapporto (7): ora 0 (rosso C193A01).
// 0.82.0 – l'ultima mossa (PO-194, D-317): a chiamate finite, prima che l'ondata si chiuda, si vede chi sta per cedere e si sposta un'unità.
//   causa: dopo l'ultima risposta la mossa non c'era mai (2840 ondate su 2840), ed è lì che si vede il danno: con un posto scoperto una mossa
//   l'avrebbe ridotto nel 92% dei casi. Con un'unità in mano la mappa mostra già chi cede se parte. Se nessuno cede, tutto come prima.
//   misura: 36 episodi × 40 partite con schieramento e risposte a caso, perse dal 52,3 al 27,7% portando un'unità al posto che cede; per chi
//   schiera seguendo i segni dal 10,6 al 4,5%. I bot di D-108 e D-162 non la usano. SAVE_VERSION 4 invariata (segno «ondata:chiusura» in «mosse»).
//   guardiano: tests/ultima-mossa-po194, misura-3d (chi cede e i due tocchi; rosso C194M01).
// 0.83.0 – l'app Android è lo stesso gioco in 3D del sito (PO-195, D-320).
//   causa: l'APK e l'AAB si costruivano da «dist» (mappa piatta, senza i segni delle urgenze), il sito da «dist-3d», e nessuna catena lo vedeva.
//   Ora un solo comando, «npm run android», per la CI e per il computer del PO. Barre di sistema nere come il gioco, prima bianche.
//   misura: APK e AAB con 35 file su 35 uguali alla build del sito; APK giocato su un emulatore Android 16 senza rete a 360, 375 e 412 px fino
//   al primo schieramento, coi segni visibili e la partita ritrovata dopo la chiusura. La fluidità resta da vedere su un telefono vero.
//   Il sito non cambia. SAVE_VERSION 4 invariata.
//   guardiano: tests/app-3d-po195, tools/pacchetto-android e tools/prova-app (CI: apk, aab, app); l'APK di prima è rosso.
// 0.84.0 – un gioco solo, in 3D (PO-196, D-321): via la mappa piatta, il pulsante «Mappa di prima», le vignette e la seconda build.
//   causa: dalla 0.73.0 ogni modifica andava fatta e provata due volte. Dove il 3D non parte c'è un avviso (senza3d.*) e la partita resta;
//   se il motore si fermava dopo l'avvio l'avviso dava la colpa alla rete (rosso C321A01). Provando il 3D fino in fondo è uscito un difetto
//   vecchio: il secondo episodio giocato di fila si apriva senza il suo film (rosso C321F01).
//   misura: build da 4,1 a 3,2 MB, 234 regole di stile e circa 30 file di schermate in meno; misura-3d su 8 episodi, 0 problemi (e01 a 360, 375, 412 e 1575 px).
//   SAVE_VERSION 4 invariata.
//   guardiano: tools/partita-3d.mjs (e01 vinto e perso, riprese, archivio, avviso), passo «solo-3d» della catena grafica, misura-3d.
// 0.85.0 – schieramento in evidenza (PO-198, D-323, D-326), via il sottofondo (PO-197, D-328), testi brevi e intro più corta (PO-199, D-324, D-325).
//   causa: mentre si schierava i posti si confondevano con la città, sotto ogni scena c'era un vociare continuo, e prima di schierare si leggevano 11 schermate.
//   Ora la città va in ombra, ogni posto si accende col colore di come sta e le unità sono carte; restano gli effetti e la pioggia dove piove.
//   Intro da 11 a 8 schermate (9 nelle serate con una regola); risposte da 84 a 60 caratteri in media. Opzioni e costi invariati.
//   misura: sottofondo di e01 da −21,5…−35,1 dBFS a −120 (silenzio); 36 episodi a 360, 375, 412 e 1575 px fino allo schieramento, 144 misure, 0 problemi.
//   Regole invariate, SAVE_VERSION 4 invariata.
//   guardiano: misura-3d «evidenza» (rosso C198E01), tests/sonoro, tests/carte-intro (rosso C199C01).
// 0.86.0 – la partita è una partita di calcio (PO-200, D-329) e nessuno è più un gigante (PO-201, D-330).
//   causa: ventidue sagome in pantaloni lunghi scivolavano attorno a una pallina bianca che girava da sola, portieri compresi; accanto a
//   spettatori alti 2,1 c'erano agenti da 3,1, un presidente da 3,6 e il capo della curva da 4,6.
//   Ora: divise da calcio coi numeri, pallone a pentagoni, righe e porte in proporzione, terna; si passa, si contrasta, si tira, si para,
//   si batte da fermo. Nessun gol: il risultato lo dicono i testi. L'ondata della partita si apre sul campo, come in televisione.
//   misura: 25 minuti di gioco simulati, svolte del pallone senza un tocco da 3403 a 1, falcate sul posto dal 16% del tempo a 0, 0 palloni in rete.
//   Regole e testi invariati, SAVE_VERSION 4 invariata.
//   Poi (PO-202, D-331, D-332): chi sta in primo piano, contorno e berretto compresi, non ingombra più dello spettatore medio; allo stadio si
//   guarda col teleobiettivo; gli oggetti sono a misura di persona e sono quello che dice il testo (palloni, ombrelloni e mascotte erano pupazzi).
//   guardiano: tests/calcio-po200 (rossi C200P01, C200D01), tests/statura-po201, tests/oggetti-po202.
// 0.86.1 – chi chiude il gioco a episodio iniziato e lo riapre ritrova il verbale intero (PO-205, D-337).
//   causa: chiuso l'episodio non c'è più una partita in corso e App.tsx cercava l'episodio in «scelto», vuoto dopo «Riprendi»: il verbale
//   finiva sulla scena della home, coi pulsanti a metà schermo, la città sotto e senza il film finale. Non dipendeva dall'altezza dello schermo.
//   misura: e01 ripreso dall'ultimo rapporto, 6 passi: sotto i pulsanti da 135 a 485 px a 360×640 e 360×760, ora 8. Regole e testi invariati, SAVE_VERSION 4 invariata.
//   guardiano: tools/partita-3d.mjs «riaperta» (rosso C205V01).
// 0.86.2 – l'app Android si chiama com.korward.vandelfalls: il nome del pacchetto non contiene più nome e cognome del PO (PO-206, D-339).
//   causa: richiesta del PO prima della creazione dell'app sul Play Store, dopo la quale il nome non si cambia più.
//   misura: «antoniovairo» da 3 file dell'app pubblicata a 0. Gioco, regole, testi e salvataggi invariati (SAVE_VERSION 4); l'APK di prova di prima resta un'app a parte.
//   guardiano: tests/nome-d244.test.ts (rosso C206N01), tools/prova-app.mjs.
// 0.86.3 – il tasto indietro del telefono funziona anche nell'app Android (PO-207, D-341).
//   causa: l'app non passava al gioco né il tasto né il gesto dal bordo (Capacitor senza il plugin «App»): Android la chiudeva da qualunque
//   schermata. In più, sul sito, il tasto portava alla home anche con un riquadro aperto o una risposta ancora da confermare.
//   Ora chiude quello che sta sopra, rilegge il passo prima, torna alla schermata prima; dall'ondata alla home, e solo dalla home esce.
//   Niente di confermato si annulla, il salvataggio non cambia (SAVE_VERSION 4 invariata).
//   guardiano: tools/partita-3d.mjs «indietro» (rossi C207I01, C207I02, C207I03), tools/prova-app.mjs (tasto e gesto veri), tests/indietro-po207.
// 0.87.0 – le bandiere stanno in mano, la gente gira attorno alle cose e la scena regge anche vista da vicino (PO-209, PO-210, D-345).
//   causa: l'asta era piantata al centro di chi la portava e usciva dalla testa; tutte in testa al corteo. Nessuno sapeva dove stavano mezzi,
//   lampioni, bancarelle e capannelli: ci si passava dentro. Troupe senza attrezzi, spettatori senza piedi e con le braccia staccate.
//   misura (tutte le 834 chiamate dei 36 episodi, scena ferma dopo 2 secondi): persone dentro un mezzo o un oggetto da 842 a 6, coppie a meno
//   di mezzo metro da 809 a 175. Regole e testi invariati, SAVE_VERSION 4 invariata.
//   guardiano: tests/bandiere-po209 (rossi C209B01, C209B02, C210I01, C210D01, C210C01).
// 0.88.0 – la sigla di Vandel Falls suona all'apertura del gioco, mai durante le partite (PO-211, D-347).
//   causa: richiesta del PO, che ha scelto la 7A fra dieci proposte. Composta da noi, 21 secondi, un file di circa 500 KB dentro il gioco.
//   Nell'app parte da sola, nel browser al primo tocco; sfuma in 0,6 secondi appena si entra in una serata e si spegne col tasto dei suoni.
//   misura: in partita la sigla suona 0 volte. Regole, testi e salvataggi invariati, SAVE_VERSION 4 invariata.
//   guardiano: tests/sigla-po211.test.ts, tools/partita-3d.mjs «sigla» (rossi C211S01, C211S02).
// 0.88.1 – su un telefono lento il tasto indietro risponde subito, e i testi chiamano autobus il mezzo che si vede (PO-212, PO-213, D-349).
//   causa: il gioco mandava disegni 3D anche a una scheda grafica rimasta indietro; Android aspetta la stessa scheda, e oltre 5 secondi chiude
//   l'app (15 volte su 283 giri nel telefono simulato, già nella 0.86.3). I testi dicevano «tram», in scena c'è un autobus.
//   misura (telefono simulato, bracci alternati): uscita da 2729 a 157 ms di mediana, massimo da 6477 a 3151; oltre 4 secondi 13 su 84 e 0 su 80.
//   Regole e salvataggi invariati, SAVE_VERSION 4 invariata.
//   guardiano: tests/coda-grafica-po212.test.ts (rosso C212G01), tests/autobus-po213.test.ts.
// 0.88.2 – quattro difetti visti sugli iPhone simulati (PO-214, PO-215, D-351).
//   causa: (1) nell'app la pagina arriva fin sotto l'orologio e il gioco non lasciava spazio; (2) in Safari su iPhone SE la pagina è alta 547 px e i
//   cartelli dei posti, larghi e con le unità, non ci stanno; (3) persa la scheda grafica il gioco disegnava ancora (errore) e aspettava segni che non
//   arrivano più, con «riduci movimento» la scena restava vuota, e se spariva a metà delle
//   ombre i disegni dopo finivano fuori dallo schermo; (4) un ritratto andato in errore restava nella scena sotto quelli dopo.
//   misura (browser, correzione spenta e accesa): barra a 8 px dall'alto con 62 occupati, ora sotto i 62; nomi coperti 2 coppie a 375×547 e
//   360×560, ora nessuna; scena tornata con 1 colore su 107 (su 164 se interrotta a metà), ora intera; ritratti sbagliati 3 su 3, ora nessuno. Android e browser: margini a zero.
//   guardiano: tools/partita-iphone.mjs «bordi», «corto», «scheda», «ritratti» (rossi C215T01, C215N01, C215G01, C215R01).
export const GAME_VERSION = '0.88.2';

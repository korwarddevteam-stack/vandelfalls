// Scena 3D (PO-171, D-290): copione della Stagione 3, episodi 25-36. Stesse regole di copione-s1.ts: solo fatti dei testi approvati.
export const STAGIONE_3: Record<string, string> = {
  e25: `
nulla_osta: folla:n:46 cartello > aspetta_modulo: folla:n:46 tavolo; scorta_senza_modulo: folla:n:46 polizia furgone; mediatore_corteo: folla:n:36 tizio; mostra_busta: folla:n:46 polizia:3; chiama_comando: folla:n:46 polizia furgone
treno_pieno: treno:osp folla:osp:44 transenne:4 > squadra_stazione: treno:osp fila:osp:28 polizia; falli_aspettare: treno:osp folla:osp:44 transenne:4
club_garantisce: steward:4 gente:kiln:14 > lascia_al_club: gente:kiln:18; tieni_steward: steward:8
striscione_zona: striscione:kiln:9 festa:kiln:20 > togli_striscione: steward:6; fotografa: striscione:kiln:9 telefoni
permesso_mediatore: folla:osp:26 cartello > scrivi_richiesta: folla:osp:26 tavolo; mediatore_subito: gente:osp:18 tizio; steward_ospiti: folla:osp:26 steward
voce_dessi: tizio:kiln gente:n:16 transenne:4 > controlla_varchi: gente:n:12 transenne:4 polizia:6; ignora_voce: gente:n:16 transenne:4
rigore_ospiti: festa:osp:34 auto:3 > steward_sedie: festa:osp:20 auto:3 steward:8; lascia_festeggiare: =
ispettore: tizio polizia:6 > mostra_regole: tizio; spiega_ispettore: tizio polizia:6
uscite_anticipate: folla:kiln:40 bandiera:kiln > chiudi_uscite: gente:kiln:8 transenne:5@curva_cinderwick; lascia_uscire: folla:kiln:50 bandiera:kiln
treno_orario: treno:osp gente:osp:22 > trattieni_treno: treno:osp fila:osp:26 steward; treno_parte: gente:osp:18
verbale_ordinanza: tavolo transenne:4 > raccogli_firme: tavolo fila:n:10; firme_domani: transenne:4
corteo_ritorno: folla:n:42 > scorta_ritorno: folla:n:42 polizia furgone; percorso_corto: fila:n:26 transenne; niente_scorta: folla:n:42
imp_scala_mobile: folla:osp:40 banda:osp > annuncio_laterale: fila:osp:24; scala_fissa: fila:osp:26 steward:3; salgano_piedi: =
imp_furgone_transenne: camion transenne:5 > rimozione: carro polizia:2; aggira_furgone: camion fila:n:24; aspetta_autista: =
imp_tettoia: acqua gente:kiln:20 > teli: striscione:n; stringi_asciutto: gente:kiln:10; lascia_piovere: =
imp_tabellone_partenze: cartello sparsi:osp:20 > binari_voce: fila:osp:24 polizia:2; cartello_binari: cartello fila:osp:24; tabellone_riprenda: =
imp_banda_inno: banda gente:n:24 transenne:4 > banda_cortile: transenne:4; banda_sordina: banda transenne:4; finiscano_prove: =
imp_bagni_curva: fila:kiln:28 > bagni_chimici: casse casse fila:kiln:14; turni_fila: fila:kiln:14 steward:3; coda_bagni: =
imp_piccioni: animali:scuri:9 mucchio > falconiere: tizio; spazza_becchime: steward:3 animali:scuri:3; piccioni_sazi: =
imp_allarme_cappelli: torce:2 gente:n:18 > cerca_titolare: furgone tizio; cartone_sirena: gente:n:18 casse; batteria_scarica: =`,
  e26: `
pullman_sparsi: pullman:osp:3 sparsi:osp:16 > raduna_pullman: pullman:osp:3 polizia:3; lascia_parcheggiare: =
auto_autorita: scura scura gente:n:20 > corridoio: scura scura fila:n:20 steward; ingresso_laterale: gente:n:20
lista_ospiti: tizio tizio tizio > fai_entrare: ; controlla_inviti: tizio tizio steward:2; mediatore_tribuna: tizio tizio
fumogeni_finale: fumo:rosso:36 > steward_fumogeni: steward:8; lascia_fumo: = ; regia: =
cori_tribuna: tizio steward:2 > zittisci_curva: tizio; sposta_ospite: steward:2
parcheggi_ritardatari: pullman:osp:3 > apri_cancello: pullman:osp:3 polizia:2; uno_alla_volta: pullman:osp:1 steward:2
invasione: festa:sky:36 bandiera:sky > barriera_steward: festa:sky:20 steward:12; speaker: gente:sky:20 tizio:sky; niente_invasione: festa:sky:40 bandiera:sky
premiazione: tavolo gente:n:8 > premiazione_campo: festa:n:10 tavolo; premiazione_tribuna: tavolo steward:4
piazzale_maxischermo: folla:n:60 telefoni > spegni_schermo: sparsi:n:20; squadra_piazzale: folla:n:60 polizia:8; lascia_schermo: festa:n:60
carosello: auto:4 bandiera:sky festa:sky:20 > percorso_carosello: auto:4 bandiera:sky polizia:3; blocca_carosello: auto:2 transenne furgone; blocca_carosello_senza_mediatore: auto:2 transenne furgone
pullman_sconfitti: pullman:osp:2 auto:3 gente:osp:16 > libera_pullman: pullman:osp:2 polizia:4; pullman_aspettano: =
foto_coppa: tizio troupe steward:3 > fai_foto: troupe tizio polizia:1; niente_foto: tizio
imp_auto_blu: scura pullman:osp:2 > retromarcia: scura polizia:3; auto_attesa: =; si_arrangino: =
imp_microfono: tizio cartello > stacca_audio: tizio; musica_stadio: tizio festa:n:8; lascia_acceso: =
imp_bandiera_cavi: bandierone striscione > regia_telefono: bandierone; tira_piano: striscione gente:osp:8; lascia_cavi: =
imp_batteria: pullman:osp:3 > spinta_sirene: pullman:osp:3 polizia:6 furgone; cavi_pullman: pullman:osp:3 tizio; soccorso: =
imp_bancarella_sciarpe: mucchio mucchio folla:n:30 > rimonta_bancarella: banco polizia:2; svendita: banco fila:n:22; raccolgano: =
imp_cartoncini: mucchio striscione:sky > addetto_file: striscione:sky steward:2; solo_colori: bandiera:sky; capovolti: =
imp_furgone_gelati: navetta fila:n:16 > sposta_gelati: navetta@parcheggi; volume_gelati: navetta fila:n:12; musichetta: =
imp_luci_tribuna: telefoni gente:n:10 > corrente_tribuna: ; torce_telefoni: telefoni fila:n:10; impianto_stabile: =`,
  e27: `
fermata_prima: gente:kiln:28 bandiera:kiln > intercetta: gente:kiln:28 polizia furgone; mediatore_gemellati: gente:kiln:24 tizio; lascia_camminare: folla:kiln:36
settore_assegnato: gente:kiln:22 tizio:kiln > tieni_separati: gente:kiln:22 steward; apri_curva: festa:kiln:22@curva_cinderwick
treno_affollato: treno:kiln folla:kiln:40 casse > scorta_stazione: treno:kiln fila:kiln:28 polizia; chiudi_bar: treno:kiln folla:kiln:40; aspettino: =
due_capi: lite banda:kiln > sequestra_tamburo: gente:kiln:16 steward:3; steward_tra_gruppi: lite steward:8; aspetta_tamburo: =
messaggio_dessi: telefoni gente:kiln:16 > acquisisci_video: gente:kiln:16 polizia:1; lascia_video: =
rovers_provocati: festa:osp:28 bandiera > steward_rovers: steward:10; ignora_rovers: =
gol_ospiti: lite > mediatore_curva: gente:kiln:16 tizio; annuncio: gente:kiln:16; annuncio_senza_mediatore: gente:kiln:16
gemellati_escono: folla:kiln:30 > trattieni_gemellati: gente:kiln:22 steward:8; uscita_scortata: fila:kiln:22 polizia:4
rovers_festa: festa:osp:34 bandiera > uscita_separata: fila:osp:22 transenne steward; lascia_festa: =
abbraccio: folla:kiln:56 bandiera:kiln > corteo_scortato: folla:kiln:56 bandiera:kiln polizia furgone; niente_corteo: pullman:kiln:2 gente:kiln:18; corteo_libero: =
binario: folla:kiln:56 > sala_attesa: gente:kiln:22; steward_banchina: folla:kiln:44 steward:8; banchina_piena: =
lettera_gemellati: tizio:kiln tavolo > tieni_busta: tizio:kiln; consegna_comando: tizio:kiln polizia:1
imp_scala_mobile: fila:kiln:28 casse > scala_servizio: fila:kiln:14 steward:2; a_piedi: fila:kiln:28; tecnico: =
imp_bandierone: bandierone:kiln striscione:kiln > slega: gente:kiln:12; taglia: steward:3; tirate: =
imp_grondaia: acqua gente:kiln:18 > nastro: acqua transenne:4; stringi: acqua; smettera: =
imp_camion_rifiuti: camion folla:kiln:30 > libera_via: folla:kiln:30 polizia:3; marciapiede: camion fila:kiln:24; finisca_giro: =
imp_cancello_inceppato: transenne:4 folla:kiln:26 > ingresso_tribuna: fila:kiln:22 steward:3; di_sbieco: transenne:4 fila:kiln:14; custode_olio: =
imp_pallone: festa:osp:18 pallone > raccattapalle: steward:1 gente:osp:10; pallone_vecchio: gente:osp:10; se_lo_tengano: =
imp_vespe: sparsi:kiln:18 > disinfestazione: steward:2; secchio: casse gente:kiln:10; vespe_vadano: =
imp_distributore: fila:kiln:26 cartello > capostazione: tavolo fila:kiln:14; distributore_lento: fila:kiln:20; tecnico_macchinette: =`,
  e28: `
voce_magazzino: grigio telefoni > squadra_magazzino: polizia:6 furgone; ignora_anonimo: grigio
ospiti_in_auto: auto:4 gente:osp:16 > devia_auto: auto:3@piazzale polizia:3; multe_auto: auto:4 polizia:3; lascia_auto: auto:4 gente:osp:16
testimone_chiama: torce:1 casse > osserva_banchine: torce:1 casse scura; aspetta_testimone: torce:1 casse
curva_non_tranquilla: striscione:kiln:10 festa:kiln:22 > steward_curva: striscione:kiln:10 steward:10; chiedi_club: striscione:kiln:10 steward:3; lascia_striscione: =
due_fonti: casse@banchine torce:1@banchine grigio@magazzino_fonderie > pista_porto: scura@banchine polizia:4@banchine; pista_fonderie: furgone@magazzino_fonderie polizia:4@magazzino_fonderie; due_piste: polizia:3@banchine polizia:3@magazzino_fonderie
mossgarth_rumore: folla:osp:50 bandiera:osp > apri_settore: festa:osp:50 bandiera:osp; niente_settore: folla:osp:50
talpa_sospetto: scura gente:n:2 telefoni > cambia_frequenza: scura; fingi_niente: scura gente:n:2; comando_avvisa: scura gente:n:2 polizia:2
cronista_voci: troupe@piazzale tizio@piazzale > smentisci: troupe@piazzale; nessun_commento: troupe@piazzale; lascia_intendere: troupe@piazzale telefoni@piazzale
gol_mossgarth: striscione:kiln:10 festa:kiln:22 festa:osp:44@piazzale > mediatore_curva: gente:kiln:18 tizio festa:osp:44@piazzale; separa_curve: polizia:10@piazzale transenne@piazzale festa:osp:36@piazzale; niente_cordone: =
corteo_capo: folla:kiln:54 striscione:kiln > blocca_corteo: folla:kiln:44 polizia transenne furgone; devia_corteo: fila:kiln:28 tizio; lascia_corteo: folla:kiln:46@banchine
rapporto_comando: tavolo@piazzale > nomi_fonti: tavolo@piazzale; fonti_protette: tavolo@piazzale
ospiti_partono: auto:4 gente:osp:18 gente:kiln:18 > ospiti_primi: auto:4 polizia:3; ospiti_dopo: auto:4 gente:osp:18 steward
imp_doppia_fila: auto:1 navetta > sposta_auto: navetta; spinta: navetta auto:1 polizia:4; clacson: =
imp_cane: animali:scuri:1 festa:osp:20 > panino: animali:scuri:1 banco; cerchio: animali:scuri:1 folla:osp:20; si_stanchera: =
imp_tabellone: telefoni gente:kiln:16 > cronometro: gente:kiln:10; lavagna: cartello; tecnico: =
imp_lampione: transenne:4 auto:3 fila:kiln:20 > apri_corsia: auto:3 polizia:3; alternato: transenne:4 auto:2 polizia:2; comune: =
imp_nebbia_porto: nebbia auto:2 > torri_faro: nebbia camion torce:3; colonna_fari: nebbia auto:3; nebbia_alzi: =
imp_cilindro: tizio gente:kiln:12 > togli_cilindro: gente:kiln:12; scala_fila: tizio; cilindro_resta: =
imp_pecore: camion animali:chiari:9 folla:osp:26 > gregge_strada: camion animali:chiari:9@strada_cinderwick; recinto: camion animali:chiari:9 transenne; autista_pecore: =
imp_traghetto: folla:n:44 mucchio casse > varco_merci: fila:n:28 mucchio; valigie_molo: casse mucchio fila:n:20; taxi: =`,
  e29: `
foto_vecchie: folla:kiln:44 telefoni > smentita: gente:kiln:26; squadra_piazzale: folla:kiln:44 polizia; silenzio: folla:kiln:54 telefoni
ordine_porto: gente:n:20 transenne:4 > rispetta_ordine: gente:n:26 transenne:4; auto_lontana: gente:n:20 transenne:4 scura
ospiti_tranquilli: gente:osp:20 telefoni > rassicura: gente:osp:20; steward_ospiti: gente:osp:20 steward:6; niente_ospiti: =
dove_dorme: barca > passa_soffiata: barca polizia:2; tieni_soffiata: barca
furgone_porto: grigio barca > segnala_furgone: grigio barca polizia:2; lascia_furgone: grigio barca
tamburo_curva: banda:kiln telefoni > chiudi_uscite: transenne:5 steward gente:kiln:18; mediatore_curva: gente:kiln:18 tizio; lascia_uscire: folla:kiln:36@strada_cinderwick
speaker_partita: steward:3 > annuncio_generico: steward:3; niente_annuncio: 
radio_operazione: furgone:2 gente:n:24 transenne:4 > manda_squadre: furgone:3 polizia:12 transenne:4; una_squadra: furgone:2 polizia:6 gente:n:16; nessuna_squadra: furgone:2 gente:n:30
radio_porto: furgone:3 barca > una_ai_cancelli: furgone:3 polizia:6 transenne:5; nessuna_ai_cancelli: furgone:3 barca
radio_soffiata: furgone barca gente:n:20 > due_al_porto: furgone:3 polizia:12; una_al_porto: furgone:2 polizia:6; nessuna_al_porto: furgone gente:n:26
notizia_in_curva: festa:kiln:36 telefoni torce:5 > sospendi_partita: gente:kiln:30 telefoni; steward_cordone: festa:kiln:26 steward:12; partita_continua: =
ospiti_spaventati: gente:osp:30 > ospiti_via: fila:osp:26 polizia; ospiti_restano: gente:osp:30 steward
corteo_al_porto: folla:kiln:60 torce:4 bandiera:kiln > ferma_strada: folla:kiln:44 transenne polizia furgone; mediatore_corteo: folla:kiln:50 tizio; lascia_scendere: folla:kiln:50@banchine torce:4@banchine; parola_fabbro: gente:kiln:26
conferenza: troupe@piazzale tavolo@piazzale > prima_fila: troupe@piazzale tavolo@piazzale polizia:1@piazzale; in_fondo: troupe@piazzale tavolo@piazzale
piazzale_ultimi: folla:kiln:46 > luci_piazzale: gente:kiln:22 furgone; squadra_ultimi: gente:kiln:16 polizia; aspetta_alba: =
imp_tornelli_ospiti: fila:osp:28 > a_mano: fila:osp:14 steward:3; fila_unica: fila:osp:28 steward:1; si_riprendono: =
imp_tubo: acqua gente:kiln:22 > valvola: gente:kiln:12; sedili: acqua; idraulico: =
imp_ponte_basso: camion transenne:3 auto:2 > devia: camion polizia:3; senso_unico: camion auto:2 polizia:2; carro: =
imp_irrigatori: acqua folla:n:36 > sgombera: acqua polizia; allarga: acqua fila:n:26; si_spegne: =
imp_sposi: auto:1 palloncini tizio > scorta_sposi: auto:1 furgone; tovagliolo: auto:1 tavolo; trovino_chiesa: =
imp_vernice: mucchio gente:osp:14 > cartoni: casse gente:osp:14; in_piedi: gente:osp:20; siedano: =
imp_corrimano: mucchio fila:kiln:22 > scala_tribuna: fila:kiln:22 steward:3; turni_alterni: fila:kiln:14 steward:2; manutentore: =
imp_gabbiani: animali:chiari:7 mucchio gente:n:18 > sacchi_via: gente:n:12; battimani: festa:n:18 mucchio; molo_gabbiani: =`,
  e30: `
raduno_silenzio: folla:n:64 striscione:n > accompagna_silenzio: folla:n:64 striscione:n polizia; mediatore_silenzio: folla:n:60 striscione:n tizio; ferma_silenzio: folla:n:44 striscione:n transenne
muri_quartiere: gente:n:16 bimbo > presidio_quartiere: gente:n:12 polizia:4 furgone; cancella_scritte: camion steward:3
autobus_sera: navetta navetta gente:n:14 > devia_autobus: polizia:3 transenne:4; viale_aperto: =
silenzio_totale: folla:kiln:60 striscione:n:15 > rispetta_silenzio: = ; steward_silenzio: folla:kiln:60 striscione:n:15 steward:10; parla_club: folla:kiln:60 striscione:n:15 tizio
clacson: auto:4 folla:kiln:26 > corsia_auto: auto:3 polizia:3 fila:kiln:22; auto_ferme: =
giornalisti: troupe troupe gente:n:10 > niente_troupe: transenne:4 gente:n:10; troupe_libere: =
sotto_il_municipio: festa:kiln:56 striscione:n > mediatore_cori: folla:kiln:46 tizio; sanziona: folla:kiln:50 polizia:8; niente_sanzioni: =
scritte_sera: gente:n:18 cartello > squadra_scuola: polizia:5 furgone; domattina: gente:n:18
saluto_larkspire: gente:sky:22 folla:kiln:26 > devia_coda: gente:sky:22 polizia transenne; percorso_fermo: =
fiaccolata: folla:kiln:56 torce:7 > fiaccolata_scortata: folla:kiln:56 torce:7 polizia furgone; vieta_fiaccolata: folla:kiln:36 transenne furgone:2; fiaccolata_libera: =
lettera_curva: tavolo@piazzale tizio@piazzale > accetta_incontro: tavolo@piazzale; rifiuta_incontro: 
piazzale_ultimi: sparsi:kiln:22 mucchio > steward_piazzale: sparsi:kiln:8 steward:8; chiudi_bar: sparsi:kiln:14 mucchio; aspetta_piazzale: =
imp_semaforo: cartello auto:3 navetta > a_mano: auto:3 cartello; vigile_volante: auto:2 polizia:2; tecnici: =
imp_mercatino: banco banco banco folla:kiln:26 > corridoio: banco banco fila:kiln:26; stringi_banchi: banco banco banco fila:kiln:28; si_incontrino: =
imp_gatto: animali:scuri:1 gente:n:22 telefoni > pompieri: pompieri animali:scuri:1; nastro: animali:scuri:1 transenne; scendera: =
imp_camion_bottiglie: camion mucchio sparsi:kiln:18 > apri_passaggio: camion polizia:4; meta: camion mucchio gente:kiln:10; domattina: mucchio sparsi:kiln:18
imp_divano: casse camion gente:n:14 > divano_balcone: camion polizia:2; altro_marciapiede: casse fila:n:14; divano_arrenda: =
imp_farina: camion polvere mucchio > spazzatrice: camion acqua; segatura: mucchio steward:2; vento_farina: =
imp_orologio_torre: telefoni gente:n:22 > corrente_torre: gente:n:12; batacchio: tizio gente:n:12; rintocchi: =
imp_karaoke: festa:n:22 tizio palloncini > microfono_karaoke: gente:n:12 polizia:1; canzoni_lente: gente:n:20 palloncini; festeggiato: =`,
  e31: `
viale_lavori: folla:osp:46 transenne:5 bandiera:osp > scorta_viale: folla:osp:46 polizia furgone; mediatore_viale: folla:osp:40 tizio; segnala_segreteria: folla:osp:46 transenne:5
comando_vuole: tavolo > consegna_comando: polizia:1; copia_prima: tavolo
secondo_treno: treno:osp festa:osp:44 > trattieni_stazione: treno:osp folla:osp:40 transenne; scorta_stazione: treno:osp fila:osp:28 polizia; lascia_stazione: treno:osp sparsi:osp:16
costruttore_saluta: tizio steward:2 > vai_tribuna: tizio polizia:1; manda_vice: tizio polizia:1; non_andare: tizio
coreografia: striscione:sky folla:sky:46 bandiera:sky > steward_uscite: striscione:sky folla:sky:46 steward:8; riduci_coreo: folla:sky:40 bandiera:sky
rovers_tribuna: festa:osp:28 bandiera > lascia_rovers: = ; ferma_rovers: gente:osp:16; responsabile_rovers: gente:osp:16 tizio:osp
cronista_cartella: troupe tizio > dai_cronista: troupe polizia:1; niente_cronista: troupe
offerta: telefoni > ignora_offerta: ; denuncia_offerta: polizia:1; mostra_busta: tavolo; busta_al_comando: polizia:1
stazione_anticipo: gente:osp:26 casse > squadra_stazione2: gente:osp:26 polizia; lascia_bar: =
segreteria_chiede: tizio tavolo > rifiuta_segreteria: tavolo; mostra_indice: tizio tavolo; testimone_firma: tavolo
ritorno_rovers: folla:osp:48 bandiera:osp > scorta_ritorno: folla:osp:48 polizia furgone; percorso_lungo: fila:osp:28 transenne; lascia_viale: =
treni_tardi: treno:osp gente:osp:12 > trattieni_treno: treno:osp fila:osp:28; parte_treno: gente:osp:28
consegna_fascicolo: tavolo@tribuna_autorita > a_procura: scura@piazzale polizia:1@piazzale; a_stampa: troupe@piazzale; a_comando: furgone@piazzale polizia:2@piazzale; tieni_fascicolo: tavolo@tribuna_autorita
imp_tabellone_arrivi: treno:osp sparsi:osp:20 cartello > guida: treno:osp fila:osp:24; a_voce: treno:osp fila:osp:20 tizio; corrente: =
imp_telone: striscione:sky folla:sky:26 > ferma_telone: folla:sky:26; abbassa: striscione:sky gente:sky:10; vento: =
imp_spina: banco gente:osp:22 > acqua: acqua fila:osp:16; bottiglie: banco casse fila:osp:14; riparazione: =
imp_tubatura: acqua folla:osp:40 > marciapiede: acqua fila:osp:26 polizia:3; fila: acqua fila:osp:28; acquedotto: =
imp_leggio: tizio gente:n:8 > leggio_stampa: tizio cartello; due_sedie: tizio casse; a_braccio: =
imp_vernice: mucchio gente:osp:16 > settore_accanto: mucchio; giornali: gente:osp:12; asciughi: =
imp_scala_mobile: fila:osp:28 > tecnico: tizio fila:osp:14; servizio: fila:osp:26 steward:2; a_piedi: =
imp_riscaldamento: gente:n:12 > coperte: casse steward:2; te_caldo: banco:n gente:n:12; cappotti: =`,
  e32: `
due_cortei: folla:kiln:54 bandiera:kiln folla:sky:46@strada_larkspire > ferma_larkspire: folla:kiln:54 folla:sky:40@strada_larkspire transenne@strada_larkspire polizia@strada_larkspire; ferma_cinderwick: folla:kiln:44 transenne polizia folla:sky:46@strada_larkspire; mediatore_incrocio: folla:kiln:44 tizio folla:sky:46@strada_larkspire
portavoce: tizio:kiln gente:kiln:16 steward:4 > accordo_portavoce: tizio:kiln gente:kiln:16; niente_accordo: gente:kiln:16 steward:6
piazzale_anonimo: gente:n:28 banco > presidia_piazzale: gente:n:28 banco polizia furgone; ignora_piazzale: =
striscione_dessi: striscione:sky festa:sky:22 > rimuovi_larkspire: steward:8; lascialo_larkspire: = ; speaker_rispetto: gente:sky:14
fumogeni_cinderwick: fumo:arancio:38 tizio:kiln > steward_fumo: steward:8; sospendi: ; lascia_fumo: =
giornalisti_derby: troupe gente:sky:24 > allontana: troupe polizia; lasciali_piazzale: gente:sky:24
rigore_larkspire: festa:kiln:36 torce:4 > barriera: festa:kiln:22 polizia:12; cerca_portavoce: festa:kiln:26 polizia:2; niente_vetrate: =
festa_larkspire: festa:sky:36 bandiera:sky > trattieni_larkspire: gente:sky:22 steward:10; uscita_collina: folla:sky:44@strada_larkspire polizia@strada_larkspire furgone@strada_larkspire
comando_derby: steward:4@curva_cinderwick steward:4@curva_larkspire > chiudi_curve: transenne@curva_cinderwick steward:8@curva_cinderwick transenne@curva_larkspire steward:8@curva_larkspire; apri_curve: folla:n:50@piazzale
incrocio: folla:kiln:36 folla:sky:36 > cordone_piazzale: gente:kiln:22 gente:sky:22 polizia:12; luci: gente:kiln:16 telefoni; fiducia: tizio:kiln tizio:sky gente:kiln:20 gente:sky:20
collina: folla:kiln:36 torce:3 > blocca_salita: folla:kiln:26 transenne polizia furgone; steward_salita: folla:kiln:30 steward:8; lascia_salire: =
verbale_derby: tavolo@piazzale > nome_cinderwick: tavolo@piazzale; nome_larkspire: tavolo@piazzale; nessun_nome: tavolo@piazzale
imp_cisterna: camion folla:sky:40 > varco: camion polizia:4; di_lato: camion fila:sky:26; ripartira: =
imp_cancelletto: transenne:3 gente:sky:26 > sedia: fila:sky:22 steward:1; scavalca: fila:sky:22; manutenzione: =
imp_maxischermo: telefoni folla:sky:30 > fotoelettriche: furgone folla:sky:30; radio: camion folla:sky:30; al_buio: =
imp_passaggio_livello: transenne:4 folla:kiln:46 > alza_sbarre: folla:kiln:46 polizia:3; sottopasso: transenne:4 fila:kiln:26; ferrovie: =
imp_oche: animali:chiari:7 folla:kiln:36 > guardiano_parco: tizio folla:kiln:36; giro_largo: animali:chiari:7 fila:kiln:26; passo_oca: =
imp_irrigatori: acqua gente:kiln:20 > pompa: gente:kiln:12; teli: acqua striscione:n; doccia: =
imp_stendardo: striscione:sky bandierone:sky gente:sky:16 > magazziniere: striscione:sky tizio; lega_stendardo: bandierone:sky; tira_molla: =
imp_semaforo_giallo: cartello auto:3 gente:sky:20 > vigile: auto:2 polizia:1 fila:sky:20; precedenza: auto:3 fila:sky:24; a_cenni: =`,
  e33: `
ordini_segnati: tavolo@tornelli > ordini_veri: tavolo@tornelli polizia:4@tornelli; ordini_puliti: polizia:4@tornelli; ordine_a_lavezzari: tavolo@tornelli steward:2@tornelli
treno_mossgarth: treno:osp folla:osp:40 > squadra_treno: treno:osp folla:osp:40 polizia; treno_aspetta: treno:osp folla:osp:40 transenne; treno_libero: treno:osp sparsi:osp:16
tornelli_falsi: fila:n:28 tizio > respingi_falsi: fila:n:20 polizia; steward_tornelli: fila:n:28 steward:8; chiudi_occhio: gente:n:16
parcheggio_vuoto: scura polizia:3 > segui_auto: scura furgone; annota_targa: polizia:3
mossgarth_fumo: fumo:rosso:32 festa:osp:20 > steward_fumo_ospiti: steward:8; lascia_fumo_ospiti: =
frequenza: steward:4 polizia:2 > cambia_ora: polizia:2; cambia_dopo: steward:4 polizia:2
nome_talpa: tizio@tornelli tavolo@tornelli > rapporto_subito: polizia:4@tornelli tavolo@tornelli; aspetta_fine: tavolo@tornelli; apri_busta: tavolo@tornelli
nome_busta: tavolo@tornelli > busta_rapporto: polizia:4@tornelli tavolo@tornelli; busta_aspetta: tavolo@tornelli; busta_malvasi: tavolo@tornelli polizia:1@tornelli
sospetto_talpa: tavolo@tornelli > segnala_sospetto: polizia:3@tornelli; tieni_sospetto: tavolo@tornelli
gol_ospiti: festa:sky:30 torce:3 > mediatore_casa: gente:sky:18 tizio; squadra_casa: gente:sky:22 polizia:10; niente_casa: =
ospiti_festa: festa:osp:34 bandiera > festa_curva: = ; festa_viale: festa:osp:36@viale_stazione bandiera:osp@viale_stazione
talpa_scappa: tizio@tornelli scura@tornelli > nega_auto: tizio@tornelli polizia:6@tornelli furgone@tornelli; lascia_andare: scura@viale_stazione; comando_lo_ferma: furgone@tornelli polizia:4@tornelli
talpa_scappa_busta: tizio@tornelli scura@tornelli > nega_auto_busta: tizio@tornelli polizia:6@tornelli furgone@tornelli; lascia_andare_busta: scura@viale_stazione
viale_ritorno: folla:osp:50 bandiera:osp > scorta_ritorno: folla:osp:50 polizia furgone; chiudi_viale: fila:osp:28 transenne; lascia_viale: =
varchi_stazione: folla:osp:36 transenne:3 > copri_varchi: fila:osp:26 polizia:4; varchi_vuoti: =
imp_bus_panne: navetta folla:osp:30 > traffico: navetta polizia:5; una_corsia: navetta auto:2; carro: =
imp_tamburo_ospiti: gente:osp:22 > riporta: banda:osp; promessa: gente:osp:14 tizio:osp; niente_tamburo: =
imp_pallone: festa:sky:18 pallone > tratta: gente:sky:10; nuovo: festa:sky:12; se_lo_tengano: =
imp_sottopasso: acqua folla:osp:30 > servizio: acqua fila:osp:26 steward; scalini: acqua fila:osp:24; acqua_cala: =
imp_distributore: fila:osp:26 cartello > sportello: tavolo fila:osp:14; a_bordo: treno:osp gente:osp:10; spiccioli: =
imp_gocciolio: acqua gente:sky:16 > fila_asciutta: acqua steward:3; mantelline: gente:n:16; gocciola: =
imp_spazzatrice: camion acqua gente:n:18 > agente: camion polizia:1; lato_asciutto: camion acqua fila:n:22; finisca_giro: =
imp_tornello_contrario: fila:n:28 tizio > elettricista: camion fila:n:14; nastro: transenne:3 fila:n:22; trucco: =`,
  e34: `
mercato_spostato: banco banco banco gente:n:26 > sposta_bancarelle: camion gente:n:14; squadra_mercato: banco banco banco transenne polizia; lascia_mercato: =
commissione_schieramento: tavolo gente:n:6 > spiega_tribuna: tavolo gente:n:6 polizia:1; manda_scritto: tavolo
pullman_quillhaven: pullman:osp:3 > parcheggio_extra: pullman:osp:3 steward:3; squadra_pullman: pullman:osp:3 polizia
fiducia_comando: gente:n:6 > accetta_steward: gente:n:6 steward:2; declina_steward: gente:n:6
curva_ti_canta: festa:kiln:30 bandiera:kiln > ignora_coro: = ; ferma_coro: gente:kiln:18
ospiti_spingono: folla:osp:46 > steward_balaustra: folla:osp:40 steward:10; apri_settore: gente:osp:22; niente_balaustra: =
osservatore: tizio tavolo > accogli_osservatore: tizio tavolo polizia:1; respingi_osservatore: tavolo
gol_quillhaven: festa:kiln:32 > mediatore_cinderwick: gente:kiln:20 tizio; squadra_tribuna: festa:kiln:32 polizia:8@tribuna_autorita; lascia_cinderwick: =
domanda_commissione: gente:n:6@tribuna_autorita tavolo@tribuna_autorita > rispondi_fascicolo: gente:n:6@tribuna_autorita polizia:1@tribuna_autorita; non_rispondere: gente:n:6@tribuna_autorita
commissione_procura: gente:n:6@tribuna_autorita tavolo@tribuna_autorita > procura_difendi: gente:n:6@tribuna_autorita polizia:1@tribuna_autorita; procura_glissa: gente:n:6@tribuna_autorita
commissione_stampa: gente:n:6@tribuna_autorita tavolo@tribuna_autorita > stampa_difendi: gente:n:6@tribuna_autorita polizia:1@tribuna_autorita; stampa_glissa: gente:n:6@tribuna_autorita
commissione_comando: gente:n:6@tribuna_autorita tavolo@tribuna_autorita > comando_difendi: gente:n:6@tribuna_autorita polizia:1@tribuna_autorita; comando_glissa: gente:n:6@tribuna_autorita
mercato_fine: camion banco casse gente:kiln:22 > steward_mercato: camion steward casse; chiudi_piazzale: camion banco transenne furgone
pullman_ritorno: pullman:osp:2 camion gente:osp:16 > libera_pullman: pullman:osp:2 polizia; pullman_attesa: =
uscita_commissione: gente:n:6 > accompagna_commissione: gente:n:6@piazzale polizia:1@piazzale; uscita_laterale: 
ultimo_coro: festa:kiln:50 bandiera:kiln > saluta_curva: festa:kiln:50 bandiera:kiln polizia:1; resta_serio: folla:kiln:50 polizia:1
imp_sbarra: transenne:2 auto:4 > regola: transenne:2 auto:2 tizio; cartello: cartello auto:3; chi_entra: =
imp_bagni: fila:osp:28 > bagni_personale: fila:osp:14 steward:2; turni: fila:osp:24 steward:4; idraulico: =
imp_pollo: animali:chiari:1 telefoni sparsi:n:18 banco > cassetta: banco casse; telefoni: animali:chiari:1 sparsi:n:18; trovi_strada: =
imp_arance: camion mucchio pullman:osp:1 > rampa: camion polizia:4 pullman:osp:1; scavalca: camion mucchio pullman:osp:2; ambulanti: =
imp_segnaposto: gente:n:7 cartello > hostess: gente:n:7 steward:2; dove_capita: gente:n:7; scambio: =
imp_altoparlante: festa:kiln:20 > tecnico_audio: tizio; volume: gente:kiln:14; si_stanchi: =
imp_gatto: animali:scuri:1 festa:osp:14 > custode: tizio; coperta: animali:scuri:1 gente:osp:10; gatto_resta: =
imp_lampione: torce:1 festa:n:26 > stacca_lampione: gente:n:14 camion; ballo_centro: festa:n:26; balla_chi_vuole: =`,
  e35: `
perimetro: transenne:6 furgone:2 folla:n:44 telefoni > squadra_perimetro: transenne:6 furgone:2 folla:n:36 polizia; rinforzi_porto: transenne:6 furgone:3 polizia:12 folla:n:30; aspetta_perimetro: =
barca_porto: barca casse casse > blocca_barca: barca casse polizia:6 furgone; segui_barca: scura
corso_chiuso: navetta navetta folla:n:36 > steward_pedoni: navetta navetta fila:n:26 steward; radio_centro: navetta gente:n:18; lascia_coda: =
dirette: transenne troupe troupe folla:n:30 telefoni > sposta_nastro: transenne:7 polizia:8 troupe; stampa_vicina: transenne troupe steward:3 folla:n:30
cantiere_acceso: torce:3 scura > squadra_cantiere: polizia:6 furgone scura; anticipa_comando: torce:3 scura polizia:2
familiari: gente:n:18 transenne:4 > mediatore_familiari: gente:n:18 tizio transenne:4; steward_familiari: fila:n:14 steward:2; rimanda_comando: gente:n:18 transenne:4
treno_notte: treno:n > presidia_stazione: treno:n polizia:6; ferrovie_avvisa: treno:n tizio; ignora_treno: treno:n
curiosi_notte: folla:n:56 banco transenne > mediatore_curiosi: folla:n:40 tizio transenne; lascia_guardare: = ; sgombera_centro: transenne:7 polizia:10 furgone:2
barca_ritorno: barca tizio > cerca_scatoloni: barca polizia:4 torce:3; ferma_barca: barca polizia:6 gente:n:3
barca_ormeggiata: barca casse casse gente:n:3 > apri_scatoloni: barca mucchio polizia:4; identifica_equipaggio: barca casse polizia:4 gente:n:3
posto_prenotato: treno:n tizio casse > ferma_uomo: treno:n tizio polizia:4; lascia_partire: treno:n polizia:1
fine_trattativa: transenne furgone:2 polizia:8 gente:n:20 > corridoio: transenne fila:n:16 steward:2 furgone; stampa_uscita: transenne troupe gente:n:20 furgone
rapporto_notte: tavolo furgone > scrivi_nome: tavolo troupe; un_imprenditore: tavolo
imp_tram_chiuso: tram gente:n:16 > porte: tram fila:n:22; finestrini: tram casse gente:n:10; riapriranno: =
imp_gelati: navetta fila:n:26 transenne > allontana: transenne gente:n:16; distanza: transenne navetta fila:n:14; vendano: =
imp_allarme: torce:2 gente:n:20 > sala: gente:n:12; silenzia: casse gente:n:14; suoni: =
imp_cane_cantiere: animali:scuri:1 torce:2 > cancello: tizio animali:scuri:1 transenne:3; accerchia: animali:scuri:1 transenne:5; tornera: =
imp_gru: camion camion camion > gruista: camion; molo_vecchio: camion camion polizia:2; cigolio: =
imp_caldarroste: mucchio banco gente:n:20 > agenti_stazione: mucchio banco polizia:4; traversa: gente:n:12; se_la_sbrighi: =
imp_nebbia: nebbia barca > vigilanti: nebbia barca torce:3 polizia:3; trombe: nebbia barca barca; si_alzi: =
imp_forno: banco fumo:grigio:8 folla:n:36 transenne > dal_retro: banco@corso_centro fila:n:20@corso_centro transenne; a_numero: banco fila:n:24 transenne; scorte: =`,
  e36: `
cantiere_festa: festa:kiln:30 festa:sky:30 transenne > presidio_cantiere: festa:kiln:30 festa:sky:30 polizia transenne; cartellone_regalo: festa:kiln:30 festa:sky:30 cartello; niente_cantiere: =
coreografia_collina: folla:sky:52 striscione:sky > scorta_stoffa: folla:sky:52 striscione:sky polizia furgone; mediatore_stoffa: folla:sky:46 striscione:sky tizio; strada_libera: =
festa_vietata: palco gente:n:24 > smonta_palco: camion gente:n:14; palco_resta: palco festa:n:36
coreografia_alzata: striscione:sky:8 bandiera:sky festa:sky:24 > lascia_applausi: = ; steward_coreo: striscione:sky:8 bandiera:sky steward:8
messaggio_carcere: tizio:kiln telefoni gente:kiln:18 > portavoce_smentisce: tizio:kiln gente:kiln:18; lascia_aspettare: =
piazzale_maxi: palco folla:n:64 > squadra_piazzale: palco folla:n:64 polizia:8; chiudi_piazzale: palco folla:n:50 transenne furgone; lascia_piazzale: palco festa:n:70
gol_derby: festa:kiln:40 bandiera:kiln fumo:arancio:20 > mediatore_derby: festa:kiln:30 tizio; barriera_curve: festa:kiln:30 polizia:12; festa_libera: =
comando_conti: troupe@piazzale tavolo@piazzale > frase_dura: troupe@piazzale polizia:1@piazzale; frase_neutra: troupe@piazzale polizia:1@piazzale
conti_perse: troupe@piazzale tavolo@piazzale > perse_frase_dura: troupe@piazzale polizia:1@piazzale; perse_frase_neutra: troupe@piazzale polizia:1@piazzale
conti_procura: troupe@piazzale tavolo@piazzale > procura_frase_dura: troupe@piazzale polizia:1@piazzale; procura_frase_neutra: troupe@piazzale polizia:1@piazzale
conti_stampa: troupe@piazzale tavolo@piazzale > stampa_frase_dura: troupe@piazzale polizia:1@piazzale; stampa_frase_neutra: troupe@piazzale polizia:1@piazzale
conti_comando: troupe@piazzale tavolo@piazzale > comando_frase_dura: troupe@piazzale polizia:1@piazzale; comando_frase_neutra: troupe@piazzale polizia:1@piazzale
cantiere_notte: tizio gente:kiln:18 gente:sky:18 transenne > steward_cantiere: gente:kiln:18 gente:sky:18 transenne steward:8; muri_liberi: festa:kiln:18 festa:sky:18
ritorno_collina: folla:sky:44 gente:kiln:12 striscione:sky > scorta_collina: folla:sky:44 gente:kiln:12 polizia furgone; separa_gruppi: folla:sky:40 transenne polizia; lascia_insieme: =
piazzale_ultimo: palco festa:n:56 > chiudi_festa: palco sparsi:n:20 polizia:6; mezzora: palco festa:n:64 torce:3
conto_procura: tavolo@piazzale > testimonia_lunedi: polizia:1@piazzale; carte_parlano: scura@piazzale tavolo@piazzale
conto_stampa: troupe@piazzale > metti_faccia: troupe@piazzale polizia:1@piazzale; scarica_giornale: troupe@piazzale
faldoni_fermati: tavolo@piazzale casse@piazzale > merito_squadra: casse@piazzale polizia:6@piazzale; merito_comando: casse@piazzale furgone@piazzale
faldoni_persi: tavolo@piazzale > ammetti_faldoni: polizia:1@piazzale; colpa_ferrovie: tavolo@piazzale
busta: tavolo@piazzale festa:n:30@piazzale festa:n:20@cantiere_stadio_nuovo > apri_ora: tavolo@piazzale festa:n:30@piazzale; ultimo_giro: polizia:2@cantiere_stadio_nuovo festa:n:20@cantiere_stadio_nuovo
imp_rotolo: striscione:sky folla:sky:40 > spingi: striscione:sky fila:sky:26 polizia:3; srotola: striscione:sky fila:sky:28; se_la_vedano: =
imp_gabbiano: animali:chiari:1 festa:kiln:16 > prime_file: animali:chiari:1; pallone: gente:kiln:10; se_ne_vada: =
imp_recinto_buio: telefoni folla:n:36 transenne > torce: transenne folla:n:36; fari_auto: auto:3 transenne folla:n:30; luce: =
imp_cassa: palco casse folla:n:50 > chiudi_festa: palco casse polizia:8; a_cappella: palco casse festa:n:40; riserva: =
imp_sirena_turno: torce:2 festa:kiln:18 festa:sky:18 > interruttore: tizio gente:kiln:16 gente:sky:16; cartoni: casse festa:kiln:18; metronomo: =
imp_coriandoli: coriandoli festa:sky:18 > inservienti: coriandoli steward:4; sciarpe: festa:sky:26; si_posino: =
imp_tamburo_sfondato: gente:kiln:20 mucchio > banda: banda:kiln; balaustre: festa:kiln:20; a_orecchio: =
imp_pannello: cartello mucchio folla:n:26 > ritira_pannello: tizio folla:n:20; a_pezzi: casse fila:n:24; nel_fango: =`,
};

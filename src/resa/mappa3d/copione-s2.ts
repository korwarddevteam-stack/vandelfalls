// Scena 3D (PO-171, D-290): copione della Stagione 2, episodi 13-24. Stesse regole di copione-s1.ts: solo fatti dei testi approvati.
export const STAGIONE_2: Record<string, string> = {
  e13: `
viale_pieno: folla:n:44 auto:2 casse > scorta_strada: fila:n:26 polizia auto:2; chiudi_strada: folla:n:40 transenne furgone; aspettino: =
parcheggi_riservati: auto:4 steward:4 > parcheggi_pubblici: auto:4 polizia:3; steward_prato: auto:4 steward:2; lascia_addetti: steward:4
palco: tizio:kiln gente:kiln:20 > palco_si: festa:kiln:26@piazza_concerto telefoni@piazza_concerto; palco_no: gente:kiln:20
abbonamenti_voce: banco fila:n:14 > segna_banco: banco fila:n:14 steward:2; dopo_banco: =
microfono: folla:kiln:44 tizio > sospendi_prove: gente:kiln:24; lascia_cori: folla:kiln:50
abbonamenti_finti: banco banco fila:n:26 > sequestra_abb: casse polizia:4; steward_banchi: banco banco steward:6; foto_venditori: banco telefoni gente:n:10
caldo: festa:kiln:18 > acqua: casse casse steward:3; resistano: =
spintoni: lite > separa: lite polizia:8; sospendi13: gente:n:16 transenne; si_stanchino: =
video: telefoni gente:kiln:18 > comunicato13: gente:kiln:12; silenzio: =
patto_dessi: tizio:kiln gente:kiln:16 > accetta_dessi: tizio:kiln folla:kiln:36@piazza_concerto; rifiuta_dessi: gente:kiln:16 polizia:2
furgone_palco: grigio camion casse > controlla_furgone: grigio camion polizia:4; lascia_furgone: =
coda_auto: auto:4 cartello > senso_unico: auto:3 polizia:3; vigili_urbani: auto:4 furgone
corteo_rovers: folla:osp:44 bandiera:osp > corteo_si: folla:osp:44 bandiera:osp furgone; corteo_gruppi: sparsi:osp:18
abbonamento_vice: tavolo > agli_atti: ; al_club: banco
imp_sedie: camion mucchio mucchio sparsi:n:12 > prendi_sedia: camion fila:n:16; mucchi: camion mucchio; lascia_organizzatori: =
imp_tubo: acqua bimbo festa:n:12 > chiama_acquedotto: gente:n:12; transenna_getto: acqua transenne; lasciali_giocare: =
imp_vespe: gente:kiln:22 > spray_custode: tizio; svuota_fila: fila:kiln:20 steward; si_arrangino: =
imp_allarmi: auto:4 torce:4 > ferma_basso: auto:4; leggi_targhe: auto:4 torce:2; lascia_suonare: =
imp_parchimetro: fila:n:24 cartello > bar_viale: fila:n:14 polizia:2 cartello; colletta: festa:n:18 cartello; aspetta_addetto: =
imp_gelati: banco bimbo fila:n:20 > carretto_piazzale: banco@piazzale fila:n:14@piazzale; due_gusti: banco fila:n:10; finisca_scorte: =
imp_pallone: pallonegrande folla:n:40 > lega_pallone: pallonegrande camion folla:n:30; verso_bordo: pallonegrande festa:n:26; rotoli: =
imp_banda: banda folla:n:30 > sosta_banda: banda fila:n:24; passo_svelto: banda; sfili: =`,
  e14: `
doppioni: fila:sky:22 tavolo > chiudi_vendita: transenne; lascia_vendere14: fila:sky:26 tavolo; controlla_codici: fila:sky:22 steward:2
quillhaven_posti: gente:osp:26 > cambio_biglietti: fila:osp:22@biglietteria; dentro_comunque: gente:osp:30
cronista: tizio troupe > conferma: troupe polizia:1; smentisci: troupe
stessa_carta: tavolo casse > avvisa_club: tavolo; tieni_per_te: 
seduti: folla:sky:40 > in_piedi: folla:sky:40; settore_lavori: fila:sky:22 steward
ospiti_sbagliati: gente:osp:16 gente:sky:16 > estrai: fila:osp:14 polizia; lasciali_li: = ; speaker14: gente:osp:8
tornelli_codice: folla:n:44 > sblocca: fila:n:16; tienili_fuori: folla:n:44 steward
fumo_viola: fumo:grigio:20 fumo:blu:20 > steward_fumo14: steward:8; lascia_fumo14: =
fila_rimborsi: fila:n:42 cartello > rimborsa_ora: tavolo fila:n:18; dopo_partita: =
presidente_rimborsa: tizio:sky steward:2 > accetta_pres: casse steward:3; declina_pres: 
numero_serie: tavolo > chiedi_stampa: ; aspetta_prove: tavolo
sportelli: folla:n:56 tavolo tavolo > altri_sportelli: tavolo tavolo tavolo fila:n:28; modulo: sparsi:n:14 cartello
uscita_ospiti14: fila:osp:24 gente:n:16 > trattieni14: gente:n:16 steward:6@curva_ospiti; fuori_subito: folla:osp:36 gente:n:16
titolo_domani: tizio troupe > tipografia_club: troupe polizia:1; indagini: troupe
imp_corrente: telefoni fila:n:26 > soldi_contati: tavolo fila:n:14; ricevute_penna: tavolo fila:n:20; aspetta_corrente: =
imp_ombrelli: acqua folla:n:36 > annuncio_ombrelli: acqua fila:n:26; due_corsie: acqua transenne fila:n:26; lascia_pioggia: =
imp_seggiolini: mucchio gente:sky:24 > corrimano: mucchio fila:sky:20; stringete_file: mucchio; si_arrangino: =
imp_gomma: pullman:osp:1 gente:osp:10 > spinta_pullman: pullman:osp:1 polizia:6; attorno_pullman: pullman:osp:1 fila:n:26; aspetta_gommista: =
imp_lettore: fila:n:28 cartello > addetti_sportello: fila:n:14 steward:3; freccia: cartello fila:n:14; impari: =
imp_gatto: animali:scuri:1 telefoni > custode_gatto: tizio; ciotola: animali:scuri:1 steward:1; passeggi: =
imp_stampante: mucchio fila:n:22 > stampante_tornelli: tavolo fila:n:12; colpo_secco: tavolo fila:n:12; tecnico: =
imp_storni: animali:scuri:9 gente:n:20 > varco_servizio: animali:scuri:9 fila:n:22; battimani: festa:n:20; si_posino: =`,
  e15: `
treno_amici: treno:kiln folla:kiln:46 > scorta15: treno:kiln fila:kiln:26 polizia; conta15: treno:kiln folla:kiln:46 transenne; lasciali15: treno:kiln sparsi:kiln:18
fratelli: tizio:kiln striscione:kiln:1 gente:kiln:18 > striscione_si: striscione:kiln:1 festa:kiln:26; striscione_no: gente:kiln:20 polizia:3
rovers_rete: telefoni > rinforza_ospiti: steward:4; ignora15: telefoni
borsa: tizio:kiln casse gente:kiln:10 > segui_borsa: tizio:kiln polizia:2; lascia_borsa: gente:kiln:10
mille: folla:kiln:60 bandiera:kiln > corteo_scortato15: folla:kiln:60 bandiera:kiln furgone polizia; due_cortei: fila:kiln:28 transenne; mediatore15: folla:kiln:50 tizio
settore_pieno: folla:kiln:46 > in_curva: festa:kiln:30@curva_cinderwick; fuori15: folla:kiln:46 steward
salutarli: festa:osp:20 bandiera > chiudi_settore: transenne steward; fidati15: gente:osp:12 tizio:osp
telone: striscione:kiln bandiera:kiln festa:kiln:16 > steward_sotto: striscione:kiln steward:8; lascia_telone: =
fumo_verde: fumo:verde:36 > steward_verdi: steward:8; pausa15: ; lascia_verdi: =
binocolo: tizio:kiln tizio:osp > fotografa15: tizio:kiln tizio:osp telefoni; guarda_partita: =
accompagnarli: folla:kiln:50 treno:kiln > corteo_stazione: folla:kiln:50 treno:kiln bandiera:kiln; navette15: treno:kiln navetta fila:kiln:20
fondo_viale: gente:osp:20 > trattieni_rovers: steward:8@curva_ospiti; niente_rovers: gente:osp:26
borsa_magazzino: treno:kiln casse > annota15: ; lascia15: casse
imp_tabellone: cartello treno:kiln gente:kiln:18 > correggi_annuncio: treno:kiln fila:kiln:22; tabellone_spento: treno:kiln gente:kiln:18; lascia_tabellone: =
imp_autobus: navetta folla:kiln:44 > guida_tu: folla:kiln:44 polizia:1; fila_accanto: navetta fila:kiln:26; giro_isola: =
imp_balaustra: transenne:3 gente:kiln:22 > nastro_fila: transenne:3 steward:2; indietro_tutti: transenne:3; lascia_gemellati: =
imp_vagone: treno:kiln folla:kiln:56 > un_vagone_alla_volta: treno:kiln fila:kiln:28 steward; nei_corridoi: treno:kiln gente:kiln:14; si_stringano: =
imp_mercatino: banco banco folla:kiln:36 > bancarelle_stazione: banco@stazione banco@stazione folla:kiln:36; lato_libero: banco banco fila:kiln:24; mercato: =
imp_bicchieri: banco:kiln fila:kiln:26 > bicchieri_kiln: banco:kiln casse fila:kiln:14; bottiglia: banco:kiln festa:kiln:14; furgone_bicchieri: =
imp_pallone: festa:kiln:20 pallone > raccattapalle: steward:2; pallone_nuovo: festa:kiln:14; se_lo_passino: =
imp_chiavi: sparsi:osp:18 > torce_addetti: steward:4 telefoni; attesa_pullman: pullman:osp:1@viale_stazione fila:osp:20@viale_stazione; cerchino: =`,
  e16: `
magazzino_sette: grigio tizio > squadra_magazzino: grigio polizia:4; borghese: scura grigio; niente_pista: grigio
corteo_fonderie: folla:kiln:50 bandiera:kiln > devia16: fila:kiln:26 transenne; lascia_percorso: folla:kiln:50 bandiera:kiln; mediatore16: folla:kiln:44 tizio
foto_benzinaio: grigio > targa_dietro: grigio telefoni; non_ora16: grigio
pullman_fonderie: gente:osp:14 tizio:osp pullman:osp:2@piazzale > fonderie_si: pullman:osp:2@magazzino; piazzale16: pullman:osp:2@piazzale
cancelli16: folla:kiln:36 folla:osp:26 > due_ingressi: fila:kiln:24 transenne steward; tutti_insieme: =
scatole: casse casse tizio:kiln gente:n:3 grigio > entra: casse polizia:8 furgone; osserva: =
annunci16: telefoni gente:osp:14 > avvisa_ospiti: tizio:osp; oscura: gente:osp:10
cori_nome: festa:kiln:20 > speaker16: gente:kiln:12; steward_cinder: steward:8; lascia16: =
lavezzari_curva: steward:4 > annota_dubbio16: ; ringrazia16: steward:4
senza_dessi: tizio grigio > cerca_fonderie: polizia:3 grigio; chiedi_curva: gente:kiln:12@curva_cinderwick polizia:1@curva_cinderwick
proprietario: tizio polizia:3 > firma: polizia:4; ritira: tizio
fari_spenti: grigio > segui_furgone: scura polizia:1; lascia_andare:
ritorno16: tizio:kiln folla:kiln:46 > scorta_fonderie: folla:kiln:46 polizia furgone; libera16: folla:kiln:46
giro_lungo: pullman:osp:2 gente:osp:14 > via_lunga: fila:osp:16 furgone; aspettino16: =
imp_buca: transenne:2 mucchio folla:kiln:36 > coni_buca: transenne:4 fila:kiln:24; tavola: casse fila:kiln:22; scavalchi: =
imp_chiavi: gente:osp:18 pullman:osp:1@piazzale > lista_club: fila:osp:12 steward:2 pullman:osp:1@piazzale; dopo_gli_altri: gente:osp:18 transenne:3 pullman:osp:1@piazzale; col_club: =
imp_nebbia: nebbia > luci_curva: nebbia telefoni; spazi_liberi: nebbia fila:kiln:22; aspetta_nebbia: =
imp_portiera: pullman:osp:1 gente:osp:14 > portellone: pullman:osp:1 fila:osp:12; pullman_unico: pullman:osp:2 fila:osp:14; aspetta_autista: =
imp_arrotino: banco tizio fila:n:14 > sposta_arrotino: banco@strada_cinderwick tizio@strada_cinderwick; volume_arrotino: banco fila:n:8; giro_arrotino: =
imp_sbarre: transenne:4 folla:kiln:40 > casellante: folla:kiln:40; sottopasso: transenne:4 fila:kiln:22; segnale: =
imp_ombrellone: ombrellone gente:osp:14 > ritira_ombrellone: steward:3; ultima_fila: gente:osp:8; vento: =
imp_rullo: camion transenne:3 folla:kiln:34 > rullo_piazzale: camion@piazzale folla:kiln:34; marciapiede: camion fila:kiln:26; lavorino: =`,
  e17: `
sanzione: folla:kiln:46 cartello > sgombera: sparsi:kiln:10 polizia:8 furgone; presidio17: folla:kiln:46 polizia; tollera: folla:kiln:50
schermo_comizi: folla:n:40 striscione:n camion > niente_schermo: folla:n:40 striscione:n; lascia_schermo: folla:n:50 telefoni
sotto_casa: gente:n:24 > squadra_quartiere17: gente:n:16 polizia:4; promessa17: gente:n:22
steward_presidente: steward:2 transenne:3 > accetta17: steward:4 transenne:3; declina17: transenne:3
cancelli: folla:kiln:44 transenne > steward_cancelli: folla:kiln:36 transenne steward:8; apri_recinto: folla:kiln:48; spingano: =
radio_bar: festa:kiln:20 banco > volume_si: = ; volume_no: gente:kiln:14 banco
ci_vediamo_dopo: tizio:kiln gente:kiln:20 > pattuglia_dessi: gente:kiln:20 polizia furgone; ignora17: =
gol_fuori: festa:kiln:44 fumo:arancio:26 > steward_fumo17: folla:kiln:36 steward:6; festa17: =
dalla_collina: folla:sky:44 bandiera:sky > ferma_collina: folla:sky:34 transenne furgone; mediatore17: folla:sky:34 tizio; lascia_collina: folla:sky:50
bandiera: bandiera:kiln:1 gente:kiln:3 troupe > prendili: polizia:4 gente:kiln:3; lasciali_curva: =
me_lo_dovete: tizio:kiln folla:kiln:44 > corteo_dessi: folla:kiln:44 bandiera:kiln; no_dessi: folla:kiln:36 polizia furgone
undici: gente:n:22 cartello > circolare: gente:n:10 polizia:3; aspetta17: =
fine_corteo: gente:n:30 mucchio > sciogli_piazza: sparsi:n:10 mucchio; lascia_impianto: festa:n:30 mucchio
imp_paninaro: banco camion fila:kiln:26 > megafono_panini: camion; coda_unica: camion banco fila:kiln:14; aspetta_gommista: =
imp_cane: animali:scuri:1 sparsi:n:14 > chiama_canile: camion polizia:1; chiudi_portoni: animali:scuri:1; tornera: =
imp_cancello_elettrico: transenne:4 folla:kiln:30 > stacca_quadro: transenne:4 steward:3; nastro: transenne:6; cancello_cosi: =
imp_lampioni: telefoni gente:n:18 > fari_accesi: furgone:2 gente:n:14; torce_telefono: telefoni fila:n:18; aspetta_luce: =
imp_divano: casse camion gente:n:6 > traslocatori: camion; di_traverso: casse; dove_sta: =
imp_bibite: camion casse casse > casse_piazzale: casse@piazzale casse@piazzale; torre_casse: casse; autista_capisca: =
imp_piccioni: animali:scuri:9 gente:n:20 > sacchi_avanzi: gente:n:14; sventola: bandiera:n festa:n:14; mangino: =
imp_irrigatori: acqua sparsi:n:14 > custode_valvola: tizio; lontano_getti: acqua fila:n:20; innaffi: =`,
  e18: `
telefonata: tizio > proteggi: tizio polizia:2; aspetti: tizio; al_comando18: scura polizia:2
biglietti_rete18: folla:osp:34 > verifica18: fila:osp:22 steward:2; fidati18: folla:osp:34
collina18: folla:sky:50 bandiera:sky > percorso_largo: fila:sky:26 transenne; concedi18: folla:sky:50 bandiera:sky; mediatore18: folla:sky:40 tizio
lo_conosco: scura > raddoppia: polizia:6; grazie18: polizia:2
chi_parla: festa:sky:24 > steward18: steward:8; speaker18: gente:sky:12; lascia18: =
fumo18: fumo:rosso:36 > steward_verdi18: steward:8; lascia_verdi18: =
via_fonderie: tizio polizia:2 > chiedi_chi: tizio polizia:3; basta18: tizio polizia:2
cappucci: gente:n:2 tizio > identifica18: gente:n:2 polizia:5; tribuna_stampa: gente:n:2; aspetta18: =
etichetta: banco:sky banco:sky gente:n:14 > sequestra18: casse polizia:4; lascia_sciarpe: =
dessi_tribuna: tizio:kiln > fai_vedere: tizio:kiln polizia:2; ignora_dessi18: =
con_o_senza: tizio polizia:2 > auto_scorta: scura furgone polizia:3; con_folla: folla:sky:30
con_o_senza_comando: tizio polizia:2 > auto_scorta: scura furgone polizia:3; con_folla: tizio
deflusso18: folla:sky:44 > separa18: folla:sky:36 transenne furgone; insieme18: folla:sky:36 gente:osp:16
qualcuno_ha_parlato: tizio troupe > conferma18: troupe polizia:1; conferma18p: troupe polizia:1; nega18: troupe
imp_gregge: animali:chiari:9 folla:sky:30 > ferma_corteo: animali:chiari:9 folla:sky:30 polizia:3; stringi_corteo: animali:chiari:9 fila:sky:22; ultima_pecora: =
imp_tabellone: animali:scuri:1 festa:osp:22 > spegni_tabellone: gente:osp:12; telo_tabellone: striscione; tabellone_sbagliato: =
imp_fontanella: acqua folla:n:30 > chiudi_centrale: gente:n:20; gradini_turni: acqua fila:n:22; idraulico: =
imp_pullman_panne: pullman:osp:1 folla:sky:36 > sgombera_sirene: furgone:2 polizia:4; passo_singolo: pullman:osp:1 fila:sky:24; carro_attrezzi: pullman:osp:1 carro
imp_asta: bandierone fila:osp:20 > smonta_asta: fila:osp:12 steward:3; orizzontale: striscione fila:osp:14; idea_loro: =
imp_mascotte: mascotte fila:sky:18 telefoni > bordo_campo: steward:3; foto_a_gruppi: mascotte gente:sky:10; si_fotografi: =
imp_cappellini: mucchio festa:osp:14 > raccogli_cappellini: steward:4; scopa: mucchio tizio; funghi: =
imp_schiuma: nebbia festa:n:20 > scope_strada: steward:5; bordo_asciutto: nebbia fila:n:24; sgonfi: =`,
  e19: `
piano: polizia:8 furgone:2 > due_squadre: polizia:12 furgone:2; una_squadra: polizia:6 furgone; rimanda: furgone
ora_prima: folla:kiln:50 bandiera:kiln > scorta19: folla:kiln:50 polizia furgone; mediatore19: folla:kiln:44 tizio; anticipo_ok: folla:kiln:50
fretta: folla:kiln:50 > controlli19: fila:kiln:28 steward; lascia_entrare19: folla:kiln:24
lo_sanno: gente:kiln:8 telefoni > avvisa_comando19: polizia:3; tieni19: gente:kiln:8
testimone_sicuro: tizio polizia:2 > riferisci_t19: polizia:4; tieni_t19: tizio
vuoto: polizia:8 furgone cartello > perquisisci: polizia:12 furgone:2; rientra: furgone
striscione_vuoto: striscione:kiln:2 festa:kiln:20 > rimuovi19: steward; steward_str: striscione:kiln:2 steward:8; lascia_str19: =
lavezzari_radio: steward:4 > annota_dubbio19: ; aiuto_lavezzari19: steward:8
ridono: festa:osp:28 > chiudi_ospiti19: gente:osp:14 tizio:osp; lascia_ridere: =
titolo19: troupe tizio > ammetti: troupe polizia:1; no_comment19: troupe
testimone_esposto: troupe tizio > difendi_t19: troupe polizia:2; taci_t19: troupe
chi_sapeva: tavolo > lista: tavolo; chiedi_comando19: polizia:3
festa_davanti: folla:kiln:50 bandiera:kiln > blocca19: folla:kiln:40 polizia transenne; lascia_festa: festa:kiln:40@magazzino
canto_magazzino: festa:kiln:40 bandiera:kiln > presidia19: festa:kiln:30 polizia:8 furgone; lascia_cantare: =
pullman_rovers: gente:osp:26 bandiera pullman:osp:2@tornelli > giro_lungo19: pullman:osp:2@tornelli furgone@tornelli; trattieni19: gente:osp:24 steward:8
consiglio: tizio scura > ringrazia: scura; chi_ti_ha: tizio polizia:1
imp_lettore: fila:kiln:26 torce:1 > spegni_lettori: fila:kiln:12 steward:3; un_lettore: fila:kiln:28; lascia_suonare: =
imp_bagni: fila:osp:22 > telefona_custode: tizio; bagno_tribuna: fila:osp:12 steward:2; aspetta_custode: =
imp_camion_rifiuti: camion gente:kiln:18 > chiama_ditta: camion polizia:2; passaggio_lato: camion fila:kiln:22; finisca_caffe: =
imp_scala_lavori: transenne:4 folla:osp:34 > scala_servizio: transenne:4 fila:osp:18; turni_uscita: transenne:4 fila:osp:22 steward:3; porta_sola: =
imp_caldarroste: banco fumo:grigio:8 fila:n:14 > sposta_carretto: polizia:2; giro_carretto: banco fumo:grigio:8 fila:n:24; lascia_castagne: =
imp_gocciolio: banda:kiln acqua > telo_tettoia: banda:kiln striscione:n; sposta_tamburo: acqua; lascia_gocciolare: =
imp_cane: animali:scuri:1 folla:n:26 > furgone_canile: camion fila:n:18; varco_fianco: animali:scuri:1 fila:n:22; cane_dorme: =
imp_lattine: camion mucchio mucchio > ditta_bibite: camion steward:3; lattine_muro: camion mucchio; lattine_terra: =`,
  e20: `
viso_scoperto: tizio:kiln folla:kiln:52 bandiera:kiln > scorta20: tizio:kiln folla:kiln:52 polizia furgone; mediatore20: folla:kiln:44 tizio; libero20: = ; patto_fabbro20: tizio:kiln fila:kiln:28
vederli_passare: folla:sky:50 bandiera:sky > anticipa20: fila:sky:28 polizia:4; incrocio20: folla:sky:50
ogni_minuto: tizio:kiln gente:kiln:14 > agente_dessi: tizio:kiln polizia:1 gente:kiln:14; telecamere20: tizio:kiln gente:kiln:14
borsa_viaggio: tizio:kiln casse > segnala20: tizio:kiln casse steward:1; grazie20: =
fumo_arancio: fumo:arancio:40 fumo:arancio:20 > steward_fumo20: steward:8 fumo:arancio:10; pausa20: fumo:arancio:12; lascia_fumo20: =
coro_retata: festa:sky:26 bandiera:sky > steward_l20: steward:8; speaker20: gente:sky:14; lascia_l20: =
intervallo_presidente: tizio:sky > accetta20: tizio:sky gente:sky:18; declina20: 
sparito: casse sparsi:kiln:14 > cerca_tutti: polizia:10; chiudi_uscite: transenne:6 steward; prima_derby: casse
senza_guida: lite > steward_capi: lite steward:8; parla_vecchi: gente:kiln:16 polizia:1; lascia_capi: =
fari_spenti20: scura > insegui20: scura furgone; posto_blocco: transenne furgone:2 polizia:4; lascia20: 
lo_avete_preso: folla:kiln:46 cartello > comunicato20: gente:kiln:26; silenzio20: folla:kiln:56 torce:4
festa_strada: festa:sky:44 bandiera:sky > collina_su: fila:sky:28 polizia; festa20: =
sotto_gli_occhi: troupe tizio > verita20: troupe polizia:1; smentita20: troupe
imp_tamburo: camion banda:sky folla:sky:30 > sgonfia_ruote: banda:sky camion; tamburo_spalla: banda:sky fila:sky:22; smontino: =
imp_radio_chiosco: banco gente:n:30 > radio_auto: furgone banco gente:n:24; cronaca_telefono: telefoni banco gente:n:24; senza_cronaca: =
imp_gatto: animali:scuri:1 festa:sky:18 > speaker_gatto: animali:scuri:1; fila_vuota: animali:scuri:1 steward:3; gatto_balaustra: =
imp_clacson: auto:1 torce:1 gente:n:16 > rimozione: carro polizia:2; allontana_auto: auto:1 transenne:3; batteria: =
imp_gelati: navetta fila:n:14 > furgone_fonderie: navetta@strada_cinderwick; furgone_fondo: navetta; lascia_musichetta: =
imp_tabellone: telefoni festa:sky:14 > riavvia_tabellone: ; schermo_grigio: gente:sky:10; lascia_primo_piano: =
imp_ciclisti: fila:n:16 auto:2 > devia_ciclisti: polizia:3 auto:2; corsia_bici: fila:n:16 transenne:4; passino_bici: =
imp_mercato: banco banco banco folla:sky:24 > smonta_banchi: camion folla:sky:24; corridoio_banchi: banco banco fila:sky:22; lascia_mercato: =`,
  e21: `
corteo_dal_cortile: folla:kiln:44 bandiera:kiln > parti_dalla_strada: gente:kiln:14; squadra_cancello: folla:kiln:40 polizia transenne:3; mediatore21: folla:kiln:36 tizio
nuovo_capo: tizio:kiln telefoni gente:kiln:18 > ignora21: tizio:kiln gente:kiln:26; convoca: tizio:kiln polizia:2
approfittarne: folla:n:36 telefoni > rinforza21: gente:n:22 steward:4; grazie21: gente:n:12
furgone_fonderia: grigio > controlla21: grigio polizia furgone; segna21: grigio
bottigliette: lite mucchio > steward_divisione: gente:kiln:18 steward:10; speaker21: gente:kiln:18; lascia21: =
dov_e_il_capo: gente:n:16 folla:kiln:36 > steward_ospiti21: folla:kiln:30 steward:6; lascia_ospiti21: =
striscione_sgombero: gente:kiln:18 striscione:kiln@ex_fonderia > togli_striscione21: gente:kiln:18 steward:4@ex_fonderia; niente_patti21: gente:kiln:18 striscione:kiln@ex_fonderia
stanotte_sgombero: folla:kiln:50 telefoni > chiudi_anello: folla:kiln:44 transenne polizia; steward_scale21: folla:kiln:36 steward; lascia_uscire21: folla:kiln:50@ex_fonderia
residenti_divisi: tizio gente:n:10 > rassicura21: gente:n:10 polizia:2; nessun_commento21: gente:n:10
curva_debole: gente:kiln:26 tizio > ascolta21: gente:kiln:26; ignora_comune: gente:kiln:26 polizia furgone
chi_arriva_primo: folla:kiln:40 gente:kiln:18 > in_ordine: gente:kiln:18 polizia transenne; insieme21: folla:kiln:56
pullman21: transenne:6 auto:3 > subito21: auto:4; trattieni21: transenne:6 furgone
telefono_anello: folla:kiln:44 telefoni > traccia21: gente:kiln:26; lascia21b: =
imp_irrigazione: acqua folla:kiln:26 > stacca_acqua: gente:kiln:20; lato_asciutto: acqua fila:kiln:22; asciugare: =
imp_scuola_guida: auto:1 cartello gente:n:12 > istruttore: auto:1 polizia:2; spingi_auto: auto:1 gente:n:6; trovi_marcia: =
imp_pallone: festa:n:20 auto:2 > sequestro: gente:n:10 polizia:2; pallone_bimbo: bimbo; contendano: =
imp_allarme_negozio: torce:2 gente:n:16 > negoziante: furgone tizio; passare_oltre: sparsi:n:12; lascia_allarme: =
imp_banda: banda gente:kiln:22 > banda_cortile: banda@ex_fonderia; banda_sordina: banda; lascia_banda: =
imp_luci: laser telefoni > elettricista: tizio; luci_emergenza: telefoni; lascia_lampeggi: =
imp_generatore: casse telefoni gente:n:14 > tecnico_comune: casse camion; torce: telefoni gente:n:14; aspetta_cena: =
imp_galline: animali:chiari:9 sparsi:n:10 > caccia_galline: animali:chiari:3 tizio; recinto_sedie: animali:chiari:9 transenne:4; lascia_galline: =`,
  e22: `
cartello: folla:n:36 cartello > vai_tu: folla:n:30 polizia:1 cartello; mediatore22: folla:n:26 tizio; ignora22: folla:n:40 cartello
ridateci: folla:kiln:52 striscione:kiln:3 > scorta22: folla:kiln:52 striscione:kiln:3 polizia furgone; togli_str22: folla:kiln:52 polizia; lascia22: =
sindaco_tribuna: scura tizio > tribuna22: scura polizia:6; normale22: scura
ti_difendo: tizio:sky troupe > accetta22: tizio:sky troupe polizia:1; declina22: 
in_rima: festa:kiln:26 bandiera:kiln > steward22: steward:8; speaker22: gente:kiln:14; lascia_cori22: =
coniglio: festa:sky:26 bandiera:sky > club_l22: gente:sky:14 tizio:sky; lascia_l22: =
diretta: troupe folla:n:30 cartello > intervista: troupe polizia:1 folla:n:30; no_intervista: troupe folla:n:30 cartello
due_striscioni: striscione:kiln:5 striscione:sky:4@curva_larkspire > rimuovi_entrambi: steward steward@curva_larkspire; steward_str22: striscione:kiln:5 steward:8 striscione:sky:4@curva_larkspire; lascia_entrambi: =
stadio_sicuro: tizio tizio scura > sicuro: tizio polizia:1; dubbio: tizio tizio scura
venduto: gente:kiln:18 telefoni > smentisci_voce: gente:kiln:10; lascia_voce: =
salutare_presidio: folla:kiln:50 bandiera:kiln > devia22: fila:kiln:26 transenne furgone; lascia_passare: folla:kiln:40@piazza_municipio
dimissioni: folla:n:46 cartello telefoni > parla22: folla:n:36 polizia:1 cartello; sciogli: sparsi:n:12 polizia:8 furgone
festa_collina: festa:sky:46 bandiera:sky > chiudi_piazzale22: sparsi:sky:12 polizia:8; festa22: =
imp_turisti: pullman:n:1 gente:n:12 folla:kiln:26 > megafono_turisti: folla:kiln:26 polizia:2; foto_veloce: pullman:n:1 telefoni folla:kiln:26; lascia_foto: =
imp_pannello: mucchio > tecnici_tetto: steward:4; speaker_pannello: mucchio cartello; lascia_sbattere: =
imp_pallone_sponsor: pallonegrande auto:3 > stacca_gonfiatore: auto:3 steward:2; solleva_lembo: pallonegrande auto:2 steward:4; vola_via: =
imp_matrimonio: tizio palloncini gente:n:18 cartello > corridoio_sposi: tizio fila:n:18 polizia:4; sposi_scalinata: tizio gente:n:14; fotografo: =
imp_piccioni: animali:scuri:9 folla:n:26 > spazza_briciole: folla:n:26 steward:2; panini_borse: folla:n:26 animali:scuri:3; lascia_piccioni: =
imp_ombrellone: ombrellone gente:kiln:12 > richiudi_ombrellone: gente:kiln:10; inclina_ombrellone: ombrellone; lascia_ombrellone: =
imp_mascotte: mascotte:sky gente:sky:16 > accompagna_mascotte: mascotte:sky steward:3; testa_costume: tizio:sky; lascia_mascotte: =
imp_pane: banco fila:n:26 > forno_kiln: banco casse fila:n:14; mezzo_panino: banco fila:n:16; lascia_coda: =`,
  e23: `
traslochi: camion pullman:osp:2 > controllo_casello: camion pullman:osp:1 polizia furgone; telecamere23: camion pullman:osp:2; niente23: camion pullman:osp:2
traghetto_extra: camion cartello > ritarda_traghetto: camion transenne:3; annota23: camion
dieci_pullman: pullman:osp:3 festa:osp:20 > parcheggio_ospiti: pullman:osp:3 steward:3; dove_capita23: pullman:osp:3 gente:osp:20 auto:2
barca: tizio > comunica23: polizia:2; tienila23: 
in_tondo: pullman:osp:3 auto:2 > piazzale_bus: pullman:osp:2@piazzale; scorta_bus: pullman:osp:1 furgone; lascia_girare: =
sirena: banda:osp festa:osp:20 > sirena_via: gente:osp:20 steward:5; lascia_sirena: =
saluto_lontano: gente:kiln:18 telefoni > perquisisci23: fila:kiln:18 steward:4; steward_c23: gente:kiln:18 steward:8
saluti_dal_mare: striscione:kiln:6 festa:kiln:20 > rimuovi23: steward:8; foto23: striscione:kiln:6 telefoni
lavezzari_porto: steward:4 > annota_dubbio23: ; aiuto_lavezzari23: steward:6
camion_targa: camion pullman:osp:2 > fermalo: camion polizia:6 furgone; seguilo23: camion scura; lascialo23: pullman:osp:2
non_affar_suo: tizio scura > obbedisci: scura; continua23: tizio polizia:1
imbarco: camion > chiama_porto: camion polizia:2; lascia_partire23: 
ripartire: pullman:osp:3 gente:osp:20 > a_scaglioni: pullman:osp:1 fila:osp:20 polizia:3; tutti_insieme23: pullman:osp:3
mescolati: gente:kiln:20 gente:osp:20 pullman:osp:1 > separa23: fila:osp:20 polizia:6 pullman:osp:1; lascia23: =
imp_foratura: pullman:osp:3 sparsi:osp:12 > apri_cancello: pullman:osp:3 polizia:2; pullman_alternati: pullman:osp:2 steward:2; ruota_scorta: =
imp_gabbiano: animali:chiari:1 festa:osp:20 > tromba: gente:osp:12; ignora_gabbiano: animali:chiari:1; gabbiano_tifosi: =
imp_seggiolini: mucchio gente:kiln:24 > posti_annuncio: mucchio; stringere_fila: mucchio gente:kiln:12; sulle_scale: =
imp_sbarra: transenne:2 pullman:osp:3 > alza_mano: pullman:osp:3 polizia:2; sbarra_turni: transenne:2 pullman:osp:2 steward:2; tecnico_sbarra: =
imp_pedaggio: pullman:osp:3 cartello > corsie_servizio: pullman:osp:2; pedaggio_mano: pullman:osp:3 tavolo; aspetta_macchinetta: =
imp_radiolina: tizio gente:kiln:12 > prendi_radiolina: steward:1; auricolare: tizio; lascia_radiolina: =
imp_acqua: banco fila:osp:22 > casse_acqua: casse casse steward:2; fontanella: acqua fila:osp:14; bibite_calde: =
imp_cavi: camion casse sparsi:n:16 > raccogli_cavi: camion; cartoni_cavi: camion casse gente:n:12; lascia_cavi: =`,
  e24: `
busta: tavolo > apri_busta: tavolo polizia:1; dopo_busta: tavolo
stessa_carta24: fila:n:26 > steward24: fila:n:26 steward:4; chiudi_occhio24: folla:n:30; respingi24: folla:n:34 polizia
ci_crede: folla:sky:52 bandiera:sky > scorta24: folla:sky:52 polizia furgone; mediatore24: folla:sky:44 tizio; libero24: folla:sky:52
festa_presidente: tizio:sky casse > si_festa: tizio:sky camion bandiera:sky; no_festa: 
balaustre: festa:osp:36 bandiera > steward_bal: festa:osp:20 steward:10; speaker24: gente:osp:20; lascia_bal: =
titolo_scappa: festa:sky:26 > steward_l24: steward:8; capitano: tizio:sky gente:sky:16; lascia_l24: =
consegna: polizia:3 tavolo > consegna_chiusa: polizia:3 scura; rifiuta24: tavolo
foglio: scura > registra: scura polizia:1; riattacca: scura
testimone_ritratta: troupe tizio > difendi_t24: troupe polizia:1; taci_t24: troupe
testimone_conferma: tizio polizia:2 > mettilo_atti24: tavolo; grazie_t24: polizia:2
secondo_tempo: folla:osp:44 > steward_t24: folla:osp:36 steward:8; apri24: fila:osp:26@curva_ospiti; tieni24: folla:osp:44 transenne
pareggio: festa:sky:34 bandiera:sky fumo:blu:16 > separa24: gente:sky:20; lascia24: =
campioni: festa:osp:46 bandiera:osp > niente_piazza: pullman:osp:2 fila:osp:24 polizia; festa_ospiti: =
delusi: folla:sky:46 > devia24: fila:sky:26 transenne furgone; scortali24: folla:sky:46 polizia furgone
posta_alzata: tavolo > caffe: tavolo; turno: steward:4
imp_tamburo_largo: banda:osp transenne:4 > smonta_transenna: banda:osp; tamburo_traverso: banda:osp steward:3 transenne:4; tamburo_fuori: transenne:4 gente:osp:12
imp_capogiro: gente:sky:18 > punto_medico: ambulanza steward:2; aria_fila: gente:sky:8 steward:2; vicini_posto: =
imp_tornello_rovescio: fila:n:28 tizio > blocco_centrale: fila:n:20 transenne:2; cartello: cartello fila:n:20; lascia_girare: =
imp_bidone: casse sparsi:sky:16 > ferma_bidone: casse polizia:3 transenne; ferma_piede: casse tizio; lascia_rotolare: =
imp_trattore: camion folla:sky:40 > accosta_trattore: folla:sky:40; sorpasso_gruppi: camion fila:sky:22; lascia_trattore: =
imp_dentiera: sparsi:osp:18 > torce_addetti: steward:4 telefoni; seduti_tutti: steward:2; lascia_cercare: =
imp_scaletta: tizio cartello gente:sky:16 > fotografo_campo: tizio; scaletta_lato: tizio gente:sky:10; lascia_scattare: =
imp_palloncini: palloncini festa:osp:16 > caccia_palloncini: festa:osp:16; palloncini_balaustra: palloncini gente:osp:10; lascia_volare: =`,
};

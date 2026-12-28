// Scena 3D (PO-171, D-290): copione della Stagione 1, episodi 2-12 (l'1 ha la sua regia in regia.ts). Le parole stanno in
// comparse.ts, la forma delle righe in copione.ts. Solo fatti scritti nei testi già approvati (data/testi/it).
export const STAGIONE_1: Record<string, string> = {
  e02: `
ritardo: treno:osp folla:osp:36 > scorta_subito: treno:osp fila:osp:20 polizia; trattieni: = ; lasciali: treno:osp gente:osp:8 sparsi:osp@viale_stazione
responsabile: gente:osp:18 tizio:osp > fidati: gente:osp:26; non_fidarti: + furgone polizia
selfie: gente:osp:8@viale_stazione telefoni > devia: ; ignora_rete: telefoni
biglietti_voce: tizio casse fila:n:12 > sequestra: fila:n:12 polizia:2; lascia_vendere: =
secondo_treno: treno:osp festa:osp:30 > accoglienza: + steward; binario_lontano: treno:osp steward:4; normale: =
tornelli_falsi: folla:osp:46 steward > respingi: folla:osp:60 polizia; settore_separato: fila:osp:24 transenne steward; chiudi_occhio: gente:osp:12
corteo_viale: folla:osp:44 bandiera:osp > corteo_scortato: + furgone polizia; corteo_no: sparsi:osp:18; mediatore_corteo: + tizio
comitato_quartiere: gente:n:14 telefoni > presidio_quartiere: polizia:8; comunicato: gente:n:14
striscione_ospiti: striscione:osp:7 > chiedi: ; rimuovi_str: steward; ignora_str: =
caldo_casa: bandiera festa:sky:14 > mediatore_casa: tizio; niente: = ; niente_senza_mediatore: =
biglietti_rete: grigio tizio > annota: grigio; lascia_perdere: grigio
risultato: bandiera:osp@curva_ospiti festa:osp:12@curva_ospiti gente:sky:20@tornelli > trattieni_ospiti: steward:8@curva_ospiti; prima_ospiti: fila:osp:26@viale_stazione furgone@viale_stazione
ultimo_treno: treno:osp gente:osp:16 > trattieni_treno: treno:osp fila:osp:24; parte: gente:osp:22
responsabile_saluta: tizio:osp troupe > saluta: + polizia:2; rifiuta_saluto: tizio:osp
vetrine: mucchio gente:n:8 > indaga: mucchio polizia:3; chiudi_viale: mucchio transenne furgone
imp_binario: treno:osp folla:osp:50 > sottopasso: treno:osp fila:osp:26 steward; uscita_merci: treno:osp fila:osp:26; altoparlante: =
imp_sciarpa: bimbo gente:osp:14 > recupera: bimbo polizia:2; scorta_tornelli: gente:osp:14 steward; lascia_cercare: sparsi:osp:18
imp_acquazzone: acqua gente:osp:10 > teli: steward; settore_coperto: gente:osp:20; pioggia: =
imp_soppresso: folla:osp:46 cartello > pullman: gente:osp:14 fila:osp:20@viale_stazione; sala_attesa: fila:osp:24 steward; annuncio: =
imp_banda: banda gente:osp:16 > banda_stazione: banda@stazione gente:osp:16@stazione; banda_di_lato: banda; finire_prove: =
imp_piccione: animali:chiari:1 fila:n:18 > libera_gabbiotto: steward:2 fila:n:10; timbro_a_mano: tavolo fila:n:14 animali:chiari:1; esca_da_solo: =
imp_tornello: fila:n:26 tizio > cancello_accanto: transenne:2 fila:n:12; conta_a_voce: fila:n:16 steward:3; gira_come_vuole: =
imp_divano: casse camion fila:osp:14 > carica_divano: camion; gira_intorno: casse fila:osp:18; divano_resta: casse gente:osp:8`,
  e03: `
auto_in_sosta: auto:3 gente:n:8 > rimozione: carro polizia:2; multe: auto:3 polizia:2; chiudi_occhio_auto: auto:3
cartelloni: cartello gente:n:18 > ascolta_comitato: gente:n:18 tizio; promessa: gente:n:10 polizia:4
ospiti_arrivano: pullman:osp:3 folla:osp:30 > parcheggio_lontano: pullman:osp:2 steward transenne:3; dove_capita: pullman:osp:3 auto:2
fari_presidente: cartello gente:n:10 > spegni_luci: ; luci_accese: gente:n:14
laser: laser > steward_laser: steward:8; annuncio: ; lascia_laser: =
finestre: gente:n:14 torce:3 > pattuglia_vie: furgone polizia:4; comunicato_residenti: gente:n:18
torcia_casa: torce:1 > steward_torcia: steward:6; lascia_torcia: torce:4
furgone_parcheggi: grigio casse tizio > controllo_furgone: grigio steward:4; annota_furgone: grigio
supplementari: gente:n:24 > rinforzi_notte: furgone:2 polizia:6; tieni_duro: gente:n:24
bottiglie: mucchio gente:osp:12 > presidio_balcone: polizia:4 furgone; devia_tifosi: transenne
rigori_curve: festa:osp:14 bandiera:osp > cordone_curve: steward:10; confida_curve: =
risultato: festa:osp:30 pullman:osp:2 bandiera:osp > trattieni_ospiti3: pullman:osp:2; scorta_pullman: fila:osp:24 pullman:osp:2 polizia
silenzio: gente:n:22 torce:3 > vie_chiuse: transenne furgone; scuse: gente:n:14 tizio; nessuna_risposta: gente:n:30
silenzio_np: gente:n:22 festa:sky:16 > vie_chiuse: transenne furgone; scuse: gente:n:14 tizio; nessuna_risposta: =
troupe_notte: troupe gente:n:12 > commento_tv: + polizia:1; niente_commento: gente:n:12
imp_carro: carro auto:2 > sblocca: carro polizia:2; ai_parcheggi: carro; aspetta_carro: =
imp_cane: animali:scuri:1 > steward_cane: steward:2; custode: tizio animali:scuri:1; gioca_cane: =
imp_balconi: gente:n:18 telefoni > mediatore_balconi: gente:n:8; promessa: polizia:3; musica: + festa:n:14
imp_bus_notte: navetta auto:4 > scorta_notte: navetta polizia:2; secondo_bus: auto:3 polizia:4; a_piedi_notte: =
imp_irrigatori: acqua gente:n:22 > acqua_custode: gente:n:12; lato_asciutto: fila:n:22; finiscano_giro: =
imp_allarme: auto:1 torce:1 gente:n:10 > rintraccia: tizio auto:1; coperta_cofano: auto:1; si_scarica: =
imp_nebbia: nebbia pullman:osp:2 sparsi:osp:14 > lampeggianti: nebbia pullman:osp:2 furgone:2; clacson_a_turno: nebbia pullman:osp:3; nebbia_si_alzi: =
imp_lampioni: telefoni folla:n:36 > tecnico_lampioni: camion fila:n:20; fari_uscita: furgone:2 fila:n:22; arrangino_telefoni: =`,
  e04: `
arance: casse folla:kiln:26 > chiudi_mercato: transenne; cordone_banchi: steward:10 gente:kiln:16; mercato_aperto: folla:kiln:26
corteo_fonderie: folla:kiln:48 bandiera:kiln banda:kiln > devia_corteo: fila:kiln:20 transenne; mediatore_fonderie: folla:kiln:36 tizio; corteo_banchi: folla:kiln:36@mercato bandiera:kiln@mercato
banco_calzini: banco tizio gente:n:10 > chiudi_banco: polizia:3; segui_banco: banco gente:n:10
kebab: gente:osp:20 fumo:grigio:10 telefoni > lascia_panino: gente:osp:20 fumo:grigio:10; scorta_ospiti: fila:osp:20 polizia:4
kebab_chiuso: gente:osp:20 telefoni > lascia_panino: gente:osp:20 fumo:grigio:10; scorta_ospiti: fila:osp:20 polizia:4
varchi_falsi: folla:n:60 steward > respingi_falsi: folla:n:44 polizia; entrino_controllati: fila:n:20; occhio_chiuso: gente:n:12
verdura: casse gente:n:18 > sgombera: camion steward:4; rassicura: gente:n:18 steward:3
fumo_arancio: fumo:arancio:34 gente:kiln:22 > steward_fumo4: steward:8 gente:kiln:14; lascia_fumo4: =
coro_fonderie: folla:osp:30 pullman:osp:1 > permetti_coro: folla:osp:30@piazza_fonderie; vieta_coro: fila:osp:22
risultato: festa:kiln:40@piazzale bandiera:kiln@piazzale > festa_piazzale: festa:kiln:40@piazzale steward@piazzale; ospiti_prima4: pullman:osp:3@parcheggi furgone@parcheggi
risultato_sgombero: festa:kiln:40@piazzale bandiera:kiln@piazzale > festa_piazzale: festa:kiln:40@piazzale steward@piazzale; ospiti_prima4: pullman:osp:3@parcheggi furgone@parcheggi
risultato_chiuso: festa:kiln:40@piazzale bandiera:kiln@piazzale > festa_piazzale: festa:kiln:40@piazzale steward@piazzale; ospiti_prima4: pullman:osp:3@parcheggi furgone@parcheggi
casalinghi: mucchio lite > rimborso: mucchio tizio; solo_verbale: mucchio polizia:2
furgone_mercato: grigio casse tizio > annota_furgone: ; ignora_furgone: grigio
angolo: gente:kiln:22 > chiudi_angolo: transenne furgone; parla_angolo: gente:kiln:14 tizio
imp_ghiaccio: camion acqua casse > steward_ghiaccio: camion steward:4 transenne:3; chiudi_corsia: camion polvere; pattinino: =
imp_bambino: bimbo folla:n:30 > squadra_bambino: bimbo polizia:2; altoparlanti: bimbo gente:n:12; varchi: =
imp_tendone: bandierone:kiln folla:kiln:36 > riprendi_tendone: folla:kiln:30 steward; devia_mercato: folla:kiln:36; bandiera: =
imp_materassi: mucchio banco gente:osp:14 > riporta_materassi: gente:osp:10; impila_materassi: casse; li_provino: =
imp_televisore: gente:kiln:30 casse > tecnico_antenna: camion gente:kiln:20; lavagna: cartello gente:kiln:20; barista_canale: =
imp_oche: animali:chiari:6 sparsi:n:14 > allevatore: tizio; raduna_oche: animali:chiari:6 banco; trovino_strada: =`,
  e05: `
sindacato: gente:n:18 cartello striscione:n > impegno_firmato: tavolo steward:4; mediatore_tavolo: tavolo gente:n:10; nessuna_trattativa: =
volontari: steward:10 > volontari_si: steward:12; volontari_no:
pullman_varco: pullman:osp:2 gente:osp:18 > aspettino: pullman:osp:2; entrino_soli: folla:osp:34; squadra_varco: fila:osp:22 polizia
balaustra: tizio:sky gente:sky:14 > squadra_scale: polizia:6; annuncio: gente:sky:14
megafono: tizio gente:n:16 fila:n:20 > lascia_megafono: = ; togli_megafono: gente:n:16 polizia:2
laser_q: laser > ammonisci: tizio:osp; pausa5: ; ignora_laser: =
straordinari: tizio:sky gente:n:12 > accetta_straordinari: steward:3 gente:n:14; rifiuta_straordinari: gente:n:12
coro_steward: telefoni bandiera > risposta_rete: bandiera; silenzio_rete: =
parola_gentile: gente:n:14 cartello > di_parola: steward:4 gente:n:8; niente_parole: gente:n:14 cartello
torce5: torce:6 > squadra_torce: torce:1; lascia_torce: torce:8
risultato: gente:n:18@tornelli cartello@tornelli > uscita_tornelli: folla:n:40@tornelli cartello@tornelli; uscita_strada: folla:n:46@strada_larkspire
domattina: tizio troupe gente:n:10 > incontro_si: tavolo troupe; incontro_no: gente:n:14
fondo_strada: gente:sky:22 > chiudi_fondo: transenne furgone; altra_uscita: gente:sky:22 pullman:osp:2@piazzale
imp_lucchetto: transenne:3 folla:n:40 > taglia: polizia:2 fila:n:24; laterale: transenne:3 fila:n:22; chiave: =
imp_tabellone: festa:osp:20 > spiega: ; correggi: ; festeggino: =
imp_pettorine: steward:3 gente:sky:10 > squadra_curva: polizia:6; toglile: gente:sky:10; confusione: =
imp_strada_sbagliata: pullman:osp:1 gente:sky:20 > scorta_pullman: pullman:osp:1 furgone:2; torna_piazzale: pullman:osp:1 polizia:3; passi: =
imp_spazzatrice: camion acqua fila:sky:16 > devia_spazzatrice: fila:sky:16 polizia:2; passo_carraio: camion; finisca_giro: =
imp_vernice: gente:sky:10 mucchio > nastro_vernice: transenne:3; giornali_seggiolini: gente:sky:10; vernice_asciughi: =
imp_cavo: casse camion sparsi:n:16 > tecnici_cavo: camion; cartoni_cavo: casse gente:n:10; passo_lungo: =
imp_sciarpe_saldo: banco:sky folla:n:30 > porta_banco: banco:sky@piazzale; banco_muro: banco:sky fila:n:18; saldi: =`,
  e06: `
palco: folla:n:50 tizio > squadre_palco: folla:n:50 polizia:8; niente_palco: folla:n:60
sponsor: striscione:n:14 folla:n:40 > chiama_impresa: folla:n:40 tizio; annota_sponsor: =
corteo_cinderwick: folla:kiln:50 bandiera:kiln > mediatore6: folla:kiln:40 tizio; chiudi_accesso: folla:kiln:40 transenne furgone; lascia_corteo6: folla:kiln:40@piazza_concerto
ospiti_concerto: folla:osp:30 > dritti_stadio: fila:osp:24 steward; salto_concerto: gente:osp:26@piazza_concerto
volume: folla:n:60 festa:n:20 > abbassa: folla:n:50; gara_volume: =
fumo_viola: fumo:blu:30 fumo:rosso:16 > steward_viola: steward:8; lascia_viola: =
saluto_cantante: festa:kiln:20 bandiera:kiln > saluti_tutti: bandiera:kiln; lascia_cantante: =
pass_falsi: tizio casse gente:n:16 > ferma_falsi6: polizia:3; segui_falsi6: tizio gente:n:16
bis: festa:n:40 telefoni > niente_bis: folla:n:40; bis_corto: festa:n:40; bis_lungo: festa:n:50 telefoni
rigore6: festa:kiln:20 > squadra_sotto: polizia:4; lascia_sfogare: = 
favore_impresa: tizio:sky folla:n:44 > accetta_favore: folla:n:30; declina_favore: folla:n:50
risultato: folla:n:50@piazza_concerto folla:kiln:30@piazzale > stadio_prima: folla:kiln:40@viale_concerto; piazza_prima: folla:n:50@viale_concerto; tutti_insieme: folla:n:50@viale_concerto folla:kiln:36@viale_concerto
risultato_favore: folla:n:50@piazza_concerto folla:kiln:30@piazzale > stadio_prima: folla:kiln:40@viale_concerto; piazza_prima: folla:n:50@viale_concerto; tutti_insieme: folla:n:50@viale_concerto folla:kiln:36@viale_concerto
risultato_bislungo: festa:n:50@piazza_concerto folla:kiln:30@piazzale > stadio_prima: folla:kiln:40@viale_concerto; piazza_prima: folla:n:50@viale_concerto; tutti_insieme: folla:n:50@viale_concerto folla:kiln:36@viale_concerto
risultato_senzabis: folla:n:50@piazza_concerto folla:kiln:30@piazzale > stadio_prima: folla:kiln:40@viale_concerto; piazza_prima: folla:n:50@viale_concerto; tutti_insieme: folla:n:50@viale_concerto folla:kiln:36@viale_concerto
poche_navette: navetta fila:n:40 > navette_extra: navetta navetta fila:n:20; a_piedi: fila:n:30
furgone_palco: grigio camion tizio > annota_palco: camion; lascia_palco: grigio camion
imp_allarme: folla:n:36 torce:1 > steward_banca: steward:8 folla:n:26; spegni_prova: folla:n:30; sirena: =
imp_palloncini: palloncini > raccogli: steward:6; annuncio_piazza: palloncini; vento: =
imp_corrente: folla:n:50 telefoni > squadra_palco: folla:n:50 polizia:6; chiudi_presto: festa:n:36; aspetta_corrente: =
imp_metro: folla:n:60 cartello > squadra_viale: fila:n:36 polizia; al_piazzale: fila:n:30; riapra: =
imp_transenne_sbagliate: camion transenne:6 folla:n:26 > facchini: camion; impila: transenne:3; camion_torni: =
imp_bagni_chimici: casse casse folla:n:40 > carro_bagni: camion@viale_concerto folla:n:40; fila_cabine: casse fila:n:26; godano: =
imp_monopattini: mucchio mucchio sparsi:n:14 > camioncino: camion; allinea: mucchio fila:n:14; slalom: =
imp_lavaggio: camion acqua sparsi:n:18 > lance_viale: camion@viale_concerto acqua@viale_concerto; corsia_asciutta: camion acqua fila:n:22; schizzi: =`,
  e07: `
quaranta_pulmini: pulmini:osp:5 gente:osp:20 > guida_parcheggi: pulmini:osp:5 polizia:4; indicazioni_rete: pulmini:osp:4; dove_capita: pulmini:osp:5 folla:osp:26
foto_ricordo: festa:osp:22 telefoni > lascia_foto7: = ; separa_gruppi: gente:osp:20 steward
banda: banda:osp festa:osp:18 > banda_suona: = ; banda_dentro: banda:osp@curva_ospiti; mediatore_banda: banda:osp tizio
sconti_benvenuto: fila:osp:22 tizio casse > avvisa_club: fila:osp:22; lascia_sconti: =
pupazzo: gonfiabile > togli_pupazzo: steward:5; lascia_pupazzo: =
coro_imparato: festa:osp:20 gente:sky:12 > spiega_coro: gente:osp:20; lascia_coro7: =
bambino: bimbo folla:osp:26 > steward_bambini: bimbo cartello; annuncio_bambini: bimbo
primo_gol: festa:osp:34 bandiera:osp > cordone_campo: festa:osp:20 steward:10; lascia_festa7: = ; mediatore_festa: gente:osp:20 tizio
pareggio_casa: festa:sky:24 pulmini:osp:2 > squadra_larkspire7: gente:sky:18 polizia; lascia_sollievo: =
immagine_club: tizio:sky steward:2 > accetta7: steward:6; declina7:
risultato: pulmini:osp:5@parcheggi festa:osp:26@parcheggi > carovana_percorso: pulmini:osp:5@viale_stazione furgone@viale_stazione; niente_carovana: pulmini:osp:5@parcheggi; carovana_libera: pulmini:osp:5@viale_stazione festa:osp:20@viale_stazione
capodanno: pulmini:osp:4 festa:osp:20 torce:3 > chiudi_viale7: transenne furgone; chiedi_pazienza: pulmini:osp:4 gente:n:12
batteria: pulmini:osp:1 gente:osp:12 > spingi_pulmino: pulmini:osp:1 polizia:6; carro_attrezzi: pulmini:osp:1 carro
imp_sbarra: transenne:2 pulmini:osp:4 > alza_sbarra: pulmini:osp:3; sbarra_alzata: pulmini:osp:4; aspetta_tecnico: =
imp_sole: folla:osp:26 > annuncio_posti: ; visiere: steward:4; aspetta_sole: =
imp_idrante: acqua fila:sky:22 > chiudi_valvola: camion; fila_marciapiede: acqua fila:sky:22 steward:3; aspetta_acquedotto: =
imp_semaforo: cartello pulmini:osp:4 > incrocio_mano: pulmini:osp:3 polizia:2; uno_per_volta: pulmini:osp:2; lascia_lampeggiare: =
imp_valigie: casse casse gente:osp:16 > deposito: camion; pila_valigie: casse; montagna_valigie: =
imp_vetro: camion gente:n:10 > camion_piazzale: camion@piazzale; una_campana: camion; fracasso: =
imp_chiavi_pulmino: pulmini:osp:2 sparsi:osp:20 > cerca_tuoi: pulmini:osp:2 polizia:2; cerca_turno: pulmini:osp:2 gente:osp:5; trovino_soli: =
imp_scroscio: acqua folla:n:46 > tettoie: gente:n:26 steward; pensilina: fila:n:26; smetta: =`,
  e08: `
dessi_chiama: tizio:kiln gente:kiln:26 > rispetto_si: folla:kiln:44 bandiera:kiln; rispetto_no: gente:kiln:26 polizia; mediatore_dessi: gente:kiln:26 tizio
facce_nuove: folla:kiln:54 gente:n:14 bandiera:kiln > scorta8: folla:kiln:54 polizia furgone; filma: folla:kiln:54 troupe
quello_la: folla:osp:30 > gruppo_si: folla:osp:30 polizia; gruppo_no: sparsi:osp:20
permesso: tizio fila:n:14 > cosa_sai: tizio polizia:1; non_ora8: fila:n:14
coreografia: tizio:kiln casse > accesso_libero: casse bandiera striscione; accesso_steward: casse steward; accesso_no: tizio:kiln
striscione_nome: striscione > togli_nome: steward; lascia_nome: =
coro_dessi: festa:osp:16 bandiera > steward_ospiti8: steward:8; lascia_rovers8: =
consiglio_presidente: tizio steward:2 > accetta8: steward:6; declina8:
mano: tizio:kiln > ringrazia: tizio:kiln; fai_finta: tizio:kiln
li_manda: gente:kiln:20 > respingi8: gente:kiln:20 polizia; sono_tuoi: gente:kiln:8
fumo_verde: fumo:verde:34 > steward_verde: steward:8; lascia_verde: =
risultato: festa:kiln:30@piazzale tizio:kiln@piazzale > ritorno_sempre: folla:kiln:46@strada_cinderwick bandiera:kiln@strada_cinderwick; ritorno_deviato: transenne@strada_cinderwick fila:kiln:22@strada_cinderwick; ritorno_no: polizia:8@piazzale gente:kiln:26@piazzale
stretta_mano: tizio:kiln folla:kiln:26 telefoni > stringi: tizio:kiln polizia:1 folla:kiln:26; manda_vice8: tizio:kiln polizia:1; non_presentarti: tizio:kiln folla:kiln:26
sedile: grigio tizio:kiln > annota8: ; lascia8: grigio
imp_lettore: fila:n:28 torce:1 > passa_a_vista: fila:n:14 steward:3; strappa_biglietti: fila:n:18 steward:4; riavvia: =
imp_bagni: folla:osp:20 > chiama_custode: tizio; bagno_servizio: fila:osp:14; aspetta_custode: =
imp_grandine: folla:kiln:30 acqua > fermi_in_curva: ; sotto_striscioni: striscione; aspetta_passi: =
imp_navetta: navetta folla:n:26 > spingi_navetta: navetta polizia; di_lato: navetta fila:n:24; carro_attrezzi: navetta carro
imp_gonfiabile: gonfiabile:kiln folla:n:26 > porta_via: steward:6; aste: gonfiabile:kiln steward:4; ventola: =
imp_tamburo: banda:kiln > libera_tamburo: steward:4; scala_accanto: banda:kiln; sbrighino: =
imp_casse_bibite: camion casse casse fila:n:16 > carrelli: camion fila:n:16; corridoio: casse fila:n:22 steward:3; bolla: =
imp_pulcini: fila:kiln:12 bimbo folla:n:30 > varco_pulcini: folla:n:20; adulti_lato: fila:kiln:12 fila:n:20; passo_pulcini: =`,
  e09: `
furgone_coinvolto: grigio auto:3 mucchio > controlla_furgone: grigio auto:2 polizia furgone; osserva_furgone: grigio auto:3; uno_dei_dodici: grigio auto:3
a_piedi: folla:sky:44 fumo:blu:16 > mediatore9: folla:sky:40 tizio; apri_rampa: folla:sky:30 auto:2; lascia_scendere: =
pullman_fermi: pullman:osp:3 gente:osp:18 > acqua_pullman: pullman:osp:3 steward:2 casse; scarica_pullman: fila:osp:26 polizia; non_compito: =
passaggio: tizio scura auto:2 > paga_ancora: scura; basta_cosi: auto:2
lite_coda: lite auto:3 > squadre_coda: polizia:8 auto:3; cerca_conducente: auto:3 polizia:3
contro_tutti: festa:osp:24 bandiera > steward9: steward:8; lascia_coro9: =
immagini_club: troupe grigio > usa_immagini: grigio; rifiuta_immagini: 
torce9: torce:7 > squadra_torce9: torce:1; lascia_torce9: =
due_furgoni: grigio telefoni gente:n:10 > verifica_foto: grigio polizia:2; ignora_foto: grigio
rigore9: festa:osp:26 > steward_rigore9: steward:8; lascia_rigore9: =
corsia_unica: auto:4 transenne:3 > presidia_rampa: auto:3 polizia furgone; chiudi_rampa: auto:4 transenne
risultato: festa:sky:18@curva_larkspire gente:osp:20@curva_ospiti pullman:osp:2@tangenziale > ospiti_prima9: fila:osp:26@piazzale steward@piazzale; trattieni9: steward:8@curva_ospiti festa:sky:26@piazzale
furgone_sparito: polizia:3 mucchio > chiudi_servizio: transenne furgone; annota_direzione: auto:3
non_erano_nostri: tizio:osp troupe > conferma: tizio:osp polizia:1; nessun_commento: tizio:osp troupe
imp_gregge: animali:chiari:9 folla:sky:24 > ferma_tutti: animali:chiari:9 polizia:3; fra_le_pecore: animali:chiari:9 fila:sky:20; aspetta_pastore: =
imp_malore_coda: auto:3 bimbo > spingi_auto: auto:2 polizia; corsia_unica: auto:3 polizia:2; aspetta_soccorso: = 
imp_pallone: pallonegrande > sgonfia_pallone: steward:3; rimanda_su: festa:sky:14; lascia_arbitro: =
imp_cancello: transenne:3 folla:n:40 > apri_forza: fila:n:24 polizia; uno_alla_volta: transenne:3 fila:n:26; aspetta_manutentore: =
imp_meloni: camion mucchio auto:2 > raccogli_meloni: camion polizia; meloni_al_bordo: camion mucchio; aspetta_autista: =
imp_gatto: animali:scuri:1 telefoni > custode_gatto: tizio; panino_esca: animali:scuri:1; lascia_dormire: =
imp_antifurto: auto:1 torce:1 festa:n:16 > annuncia_targa: auto:1; giacca_cofano: auto:1 polizia:1; lascia_suonare: =
imp_scuola_guida: auto:1 folla:sky:28 > agente_volante: polizia:1 fila:sky:20; gira_attorno: auto:1 fila:sky:24; aspetta_allievo: =`,
  e10: `
foto_cerchiate: telefoni@piazzale gente:n:18@piazzale > comunicato10: ; silenzio10: telefoni@piazzale
collina_risponde: folla:sky:44 bandiera:sky > corteo_casa_no: polizia:6; corteo_casa_scortato: folla:sky:44 polizia furgone
ragazzo_ricorda: folla:kiln:44 tizio > al_ponte: folla:kiln:44 furgone polizia; mediatore_ponte: folla:kiln:36 tizio
ragazzo_offeso: folla:kiln:44 tizio > pagalo_ora: folla:kiln:44 furgone; niente_soldi: folla:kiln:44
due_coreografie: striscione:11 bandiera striscione:12@curva_larkspire > steward_confine: striscione:11 steward:8; lascia_coreografie: =
rispetto_trasferta: tizio:kiln > rispetto10: tizio:kiln steward:3; nessun_rispetto: polizia
patto_trasferta: tizio:kiln bandiera > fidati10: tizio:kiln bandiera; controlla10: tizio:kiln steward
sgarbo_trasferta: tizio:kiln festa:kiln:14 > chiarisci10: tizio:kiln; tieni_punto10: =
tribuna: tizio:sky steward:3 > accetta_tribuna: steward:6 telefoni; solo_steward: steward:6; declina_tribuna:
mai_presentato: tizio:sky troupe > presentati: tizio:sky polizia:1; lascia_stampa: =
novantesimo: festa:kiln:30@curva_cinderwick festa:sky:20@curva_larkspire bandiera@curva_cinderwick > ripartenza_calma: steward:6@curva_cinderwick; lascia_esplodere: festa:kiln:34@curva_cinderwick torce:5@curva_cinderwick
scavalca: tizio:sky gente:sky:12 > cordone10: polizia:10; steward_scavalca: steward:5 gente:sky:6
fumo_pareggio: fumo:arancio:36 > steward_fumo10: steward:8; lascia_fumo10: =
al_contrario: folla:kiln:36@piazzale gente:sky:30@piazzale > cinderwick_prima: folla:kiln:50@strada_cinderwick; larkspire_prima: folla:sky:50@strada_larkspire
furgone_derby: grigio gente:n:14 > blocca10: grigio furgone transenne; annota10: gente:n:14
ponte_ritorno: folla:sky:30 > chiudi_ponte: transenne furgone; parla_ponte: folla:sky:20 tizio
imp_cantiere: transenne:6 camion folla:kiln:36 > chiama_cantiere: camion folla:kiln:30; stringi_corteo: transenne:3 fila:kiln:26; lascia_transenne: =
imp_telone: striscione festa:sky:10 > abbassa_telone: ; taglia_telone: steward:4; lascia_tirare: =
imp_cane: animali:scuri:1 festa:kiln:14 > chiama_padrone: tizio animali:scuri:1; cancelletto: steward:2; lascialo_correre: =
imp_lampioni: telefoni folla:sky:40 > fari_servizio: furgone:2 fila:sky:24; sotto_vetrine: fila:sky:26; torce_telefoni: =
imp_sposi: tizio gente:n:16 folla:sky:24 > cortile_foto: fila:sky:24; dietro_sposi: tizio gente:n:10 fila:sky:24; ultima_foto: =
imp_bar_secco: fila:kiln:30 casse > casse_collina: casse casse steward:3; acqua_rubinetto: casse fila:kiln:14; lascia_a_secco: =
imp_antincendio: acqua folla:sky:20 > tecnici_valvola: steward:3; gradoni_asciutti: folla:sky:24; aspetta_cisterna: =
imp_pensionati: pullman:n:1 gente:n:24 casse > addetto_comitiva: fila:n:20 steward:2; panchine_comitiva: gente:n:20; aspetta_autista: =`,
  e11: `
treno_ritorno: treno:kiln folla:kiln:40 > accogli_stazione: treno:kiln fila:kiln:26 polizia:8; binario_lontano11: treno:kiln gente:kiln:16; arrivo_normale11: =
pattuglia: gente:n:18 cartello > pattuglia_fissa: furgone polizia:4; niente_pattuglia: gente:n:18
per_la_squadra: gente:kiln:30 telefoni > mediatore11: gente:kiln:22 tizio; chiudi_fonderie: transenne furgone:2; aspetta11: folla:kiln:44
taniche: auto:3 casse gente:n:14 > controlla_bagagliai: auto:3 polizia:6; niente_prove: auto:3 gente:n:14
primo_fuoco: fuoco gente:n:14 > scorta_vigili: fuoco pompieri polizia; isola_via: fuoco transenne furgone
non_centro: tizio:kiln gente:kiln:24 > accetta_dessi11: tizio:kiln; rifiuta_dessi11: gente:kiln:30
dirette: telefoni gente:n:26 fuoco > comunicato11: gente:n:20 fuoco; allontana_curiosi: fuoco polizia
non_di_qui: fuoco fuoco gente:n:18 > posti_blocco: fuoco transenne furgone:2; solo_fiamme: fuoco pompieri gente:n:18
autoscala: pompieri auto:3 gente:n:14 > libera_strada: pompieri polizia; strada_dopo: pompieri auto:3
chi_paga: gente:n:24 mucchio fumo:nero:12 > paga_comune: gente:n:14 mucchio; assicurazioni: gente:n:24 mucchio
ultimo_fuoco: fuoco tizio > squadre_ultimo: fuoco polizia furgone; vigili_ultimo: fuoco pompieri
chiudete_stadio: telefoni gente:n:22 cartello > rispondi11: gente:n:14; taci11: telefoni gente:n:26
imp_scale_mobili: treno:kiln folla:kiln:44 cartello > annuncio_scale: treno:kiln fila:kiln:26; scala_servizio: treno:kiln fila:kiln:26 steward; lascia_ferrovie: =
imp_doppia_fila: auto:1 pompieri > citofoni: pompieri polizia:2; sul_marciapiede: pompieri auto:1; aspetta_carro: =
imp_acquazzone: acqua folla:n:40 > tutti_a_casa: sparsi:n:14; stringetevi: folla:n:40; lascia_piovere: =
imp_spazzatrice: camion auto:3 > dirigi_traffico: camion polizia:2 auto:2; senso_alternato: camion auto:2; aspetta_meccanico: =
imp_laurea: coriandoli festa:n:20 casse > zio_laureato: gente:n:12; altro_marciapiede: festa:n:20; aspetta_torta: =
imp_latte: camion casse casse gente:n:12 > scarico_vicolo: camion; corridoio_casse: camion casse fila:n:16; aspetta_scarico: =
imp_gallo: animali:chiari:1 gente:n:16 > tovaglia_gabbia: casse; giu_tapparelle: animali:chiari:1; aspetta_gallo: =
imp_edicola: banco fila:n:24 > copie_stazione: banco casse fila:n:14; copia_in_due: banco fila:n:16; lascia_edicolante: =`,
  e12: `
portone: folla:kiln:34 folla:osp:20 cartello > mediatore12: folla:kiln:30 tizio; chiudi_portone: folla:kiln:30 transenne furgone; presidio_libero: folla:kiln:46 striscione:kiln
lavagna: tavolo@piazzale > tutto_rapporto: ; dopo_partita:
ultimo_corteo: folla:kiln:50 striscione:kiln:8 bandiera:kiln > scorta12: folla:kiln:50 polizia furgone; devia12: fila:kiln:26 transenne
stesso_posto: tizio grigio casse > chiedi_soldi: tizio polizia:1; grazie12: grigio
coreografia12: striscione:13 bandiera festa:kiln:16 > steward12: striscione:13 steward:8; lascia12: =
salvezza: tizio festa:osp:16 > cordone12: steward:10; fiducia12: festa:osp:16
chiudiamo_citta: tizio:kiln folla:kiln:40 > tratta12: folla:kiln:40 polizia:2; no_dessi12: folla:kiln:50
parola_fabbro: tizio:kiln folla:kiln:40 > fidati12: folla:kiln:46 tizio:kiln; regole12: folla:kiln:40 steward
conto_fabbro: tizio:kiln folla:kiln:44 > chiama12: folla:kiln:36 tizio:kiln; niente12: folla:kiln:56 torce:4
voto_deciso: tizio:sky steward:2 folla:n:20 > accetta12: steward:8 folla:n:20; declina12: folla:n:26
manifesto: cartello folla:kiln:44 telefoni > togli_manifesto: folla:kiln:40 polizia:2; lascia_manifesto: =
targa_davanti: grigio cartello > annota_ditta: ; ferma12: grigio furgone polizia:4
salvi: festa:osp:40 bandiera > steward_pista: steward:10 festa:osp:14; festa_pista: =
insieme: folla:kiln:40@piazzale folla:osp:30@piazzale > accompagna_piazza: folla:kiln:46@piazza_comune folla:osp:30@piazza_comune polizia@piazza_comune; ferma_prima: transenne@strada_cinderwick furgone:2@strada_cinderwick folla:kiln:36@strada_cinderwick
entro_le_dieci: folla:kiln:40 tavolo > sgombera12: polizia:10 furgone:2; ordine_scritto: folla:kiln:40 tavolo
rinforzi: folla:n:40 steward > rinforzi12: gente:n:26 polizia:8 steward; chiudi_cancelli: transenne:6 steward
imp_piccioni: animali:scuri:9 tizio folla:n:26 > ferma_mangime: folla:n:26; ombrelli: folla:n:26 animali:scuri:6; lascia_piccioni: =
imp_tamburo: banda:osp > ritmo_altoparlanti: ; battimani: festa:osp:16; senza_ritmo: =
imp_maxischermo: festa:kiln:18 telefoni > telefona_regia: ; schermo_spento: gente:kiln:10; lascia_replay: =
imp_trasloco: camion casse folla:kiln:26 > ferma_manovra: camion fila:kiln:22 polizia:2; accanto_camion: camion fila:kiln:24; finisca_manovra: =
imp_mercato: banco banco banco folla:kiln:24 > smonta_banchi: camion; fra_bancarelle: banco banco fila:kiln:22; fine_mercato: =
imp_vernice: mucchio gente:kiln:12 > posti_confine: transenne:3; giornali_seggiolini: gente:kiln:12; aspetta_vernice: =
imp_firme: tavolo fila:n:28 > banchetto_strada: tavolo@strada_cinderwick; firme_al_volo: tavolo fila:n:14; lascia_firmare: =
imp_luminarie: camion casse folla:n:26 > sospendi_montaggio: camion folla:n:26; lato_vuoto: camion transenne:3 folla:n:26; lascia_montare: =`,
};

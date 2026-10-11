# Decisioni

Ogni decisione: data, domanda, risposta, conseguenze. «PO» = decisa dal PO; «tecnica» = default dichiarato dalla sessione principale.

## Zone congelate
Nessuna.

## Registro

| id | data | chi | domanda | risposta | conseguenze |
|----|------|-----|---------|----------|-------------|
| D-001 | 2026-10-11 | tecnica | Dove creare il progetto? | `C:\Users\<utente>\Documents\valmora` | La cartella «New project» contiene file di sistema estranei e resta fuori |
| D-002 | 2026-10-11 | PO | Lavoro in cloud? | «In caso non affermativo scegli 1»: si lavora in locale finché non c'è un repo GitHub | SUPERATA da D-011 |
| D-003 | 2026-10-11 | PO | Regole di governo | Adottate (docs/governo/ISTRUZIONI_PO.md) | CLAUDE.md riscritto come elenco di regole |
| D-004 | 2026-10-11 | tecnica | Con cosa scrivere le catene di prova? | Node.js senza dipendenze (`tools/catena.mjs`) | Node c'è già (v24) e serve in tutte e tre le opzioni di stack |
| D-005 | 2026-10-11 | tecnica | Commit iniziale con identificativo del modello | Messaggio del commit iniziale riscritto (repo solo locale, mai pubblicato) | Il guardiano «modello» controlla file e messaggi di commit |
| D-006 | 2026-10-11 | PO | Stack | APERTA | Blocca il codice di gioco |
| D-007 | 2026-10-11 | PO | Schema dei dati | APERTA | Blocca le missioni |
| D-008 | 2026-10-11 | PO | Repo GitHub (nome, visibilità) | APERTA | Blocca push, CI e cloud |
| D-009 | 2026-10-11 | PO | Lotti L1-L3 e data di pubblicazione | APERTA | – |
| D-010 | 2026-10-11 | PO | Visione e pubblico | APERTA | – |
| D-011 | 2026-10-11 | PO | Dove lavora il progetto? | In cloud, non in locale (PO-008) | Serve il repo GitHub (D-008); AVVIO.md con 5 terminali locali va riscritto per il cloud |

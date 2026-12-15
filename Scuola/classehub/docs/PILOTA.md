# ClasseHub · Prova con una classe

## Prima del rilascio
1. Preparare un progetto Supabase di prova con dati sintetici, seguendo SETUP.md. Verificare che public.has_voted(uuid) esista. Applicare le migrazioni in ordine, inclusa 202612150001_poll_batch.sql prima del nuovo frontend. Conservare il precedente rilascio per il ripristino.
2. Eseguire corepack pnpm install --frozen-lockfile, corepack pnpm typecheck, corepack pnpm test e corepack pnpm build. Controllare il rinnovo sessione nel middleware Edge.
3. Provare due classi con ruoli diversi, un utente in attesa e il rientro via email su un secondo dispositivo. Completare TEST_PLAN §18 e registrare esito e data. Usare caselle di prova autorizzate, verificare ricezione, scadenza del link e approvazione.
4. Confrontare i sondaggi aperti con quelli mostrati prima del rilascio per chi ha votato, chi deve votare e per sondaggi chiusi o scaduti. Provare almeno 21 avvisi con filtri e calendario.
5. Con un versamento di 50 € e una spesa personale di 12,50 €, verificare 37,50 € e CSV. Simulare errore di lettura in staging. Devono comparire il pulsante Riprova e una risposta 503 per il CSV. Distinguere il primo ingresso dal saldo esaurito.
6. Caricare e scaricare un PDF e una foto in Materiale. Provare file sopra 5 MB. Il PDF è alternativo alla foto. Verificare la configurazione del bucket privato. La verifica iniziale del formato non garantisce la leggibilità del documento.
7. Su Android e iPhone verificare aggiunta alla schermata Home, riapertura e accesso. Serve la connessione. Misurare il percorso da WhatsApp al voto con un adulto di 50–60 anni (obiettivo entro 90 secondi e 5 tocchi).
8. Prima degli inviti concordare con il responsabile del servizio finalità, dati raccolti, tempi di conservazione, contatto per richieste e cancellazione, fornitori e informativa. Far verificare l'informativa. Evitare documenti con dati di minori nella prova.

## Quattro settimane
Avviare con almeno 20 genitori solo dopo il collaudo. Raccogliere conteggi aggregati e tempi senza nomi. Interrompere in caso di discrepanze contabili o contenuti visibili nella classe sbagliata. Ripristinare la versione precedente in caso di regressione, mantenendo la funzione SQL aggiuntiva fino al termine del ripristino.

| Settimana | Attività | Iscritti / invitati | Attivi / iscritti | Voti / aventi diritto | Assistenze | Errori contabili |
|---|---|---|---|---|---|---|
| 1 | Iscrizioni e primo avviso | | | | | |
| 2 | Sondaggio e calendario | | | | | |
| 3 | Cassa e riconciliazione CSV | | | | | |
| 4 | Uso autonomo e feedback | | | | | |

Obiettivi proposti per l'estensione ad altre classi: almeno 90% iscritti, 75% attivi nella settimana, 80% partecipazione, iscrizione media sotto due minuti, massimo due assistenze settimanali e zero errori contabili. Indicare come non misurati i dati assenti.

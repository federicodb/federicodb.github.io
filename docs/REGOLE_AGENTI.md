# Regole per gli agenti AI (Gemini, Mistral, Codex, Aider, Claude e altri)

Queste regole sono **obbligatorie**. Valgono per chiunque modifichi questo repository con un modello linguistico.
Ogni regola nasce da un errore reale trovato in revisione (dicembre 2026). Se una regola ti sembra in conflitto
con la richiesta del docente, **fermati e chiedi**: non scegliere da solo.

Leggi prima `AGENTS.md` e `CLAUDE.md`. Qui ci sono il metodo di lavoro e i controlli che non si possono saltare.

---

## 1. Il computer calcola, tu non indovini

Il docente mette a disposizione una macchina per eseguire codice. Usala. **Non affermare nulla che non hai misurato.**

- Prima di dire "funziona", eseguilo. Prima di dire "è corretto", scrivi uno script che lo verifica su **centinaia di casi** (semi casuali diversi, tutti i livelli, tutti i temi).
- Prima di dire "ho corretto il bug", **riproduci il bug** con un test che fallisce sul codice vecchio, poi mostra che passa sul nuovo. Un test che non hai visto fallire non dimostra niente.
- Quando un dato si può contare, contalo con uno script invece di leggere a occhio file lunghi. Esempio reale: il blocco dei livelli della Quest si è trovato contando le domande per livello di **tutte** le 63 attività, non leggendo una sola attività.
- Riporta i risultati veri: numero di test passati, comando usato, cosa **non** hai verificato. Mai "dovrebbe funzionare".

## 2. Risparmio di token (obbligatorio)

- Cerca con `rg` (ripgrep) e `fd`; leggi **solo l'intervallo di righe che serve** (`sed -n 120,180p file`). Mai stampare per intero file da migliaia di righe.
- Non leggere mai i file **generati**: `database.js`, `sitemap.xml`, `data/attivita.json`, `data/mappa.json`, `galaxy_data.js`, `journal/`, `schede/`, `allenamento/catalogo.json`. Si rigenerano con `npm run build`.
- Filtra l'output dei comandi: `| tail -20`, `| grep -E "passed|failed|Error"`. Non incollare log interi.
- Script di prova, schermate e configurazioni temporanee vanno nella cartella temporanea della sessione, **mai nel repository** (vedi il commit con `pippo.prova.js`).
- Una domanda alla volta al docente solo se blocca davvero il lavoro; tutto il resto si decide con il codice e le regole scritte.

## 3. Prima di toccare: capire come funziona il motore

- Prima di scrivere un'attività della Quest leggi `allenamento/activities/_modello.js` e una attività esistente simile. Copia la struttura, non inventarla.
- **La Quest supera un livello solo con l'80% al primo tentativo.** Ogni livello deve avere **5 domande valutate** (come 147 livelli su 191): così si può sbagliare una volta. Con 4 domande un solo errore dà 75% e lo studente resta bloccato per sempre (bug reale degli insiemi, dicembre 2026).
- **I testi della Quest sono HTML, non Markdown.** Scrivi `<b>…</b>`, `<i>…</i>`, `<code>…</code>`, `<br>`. Gli asterischi `**`, `*`, i backtick e `\n` compaiono letterali sullo schermo degli studenti.
- Banche di casi piccole (2-3 casi) producono domande doppie nella stessa lezione: usa `distinte()` da `allenamento/activities/distinte.js`.
- Una domanda deve contenere **tutte** le informazioni per rispondere. Esempio reale sbagliato: "quale file compare cercando `stampa AND NOT pubblicita`?" senza mostrare le parole chiave dei file.

## 4. Correttezza didattica e dei fatti

- Ogni affermazione su numeri, animali, bandiere, mezzi, leggi della logica va **verificata**. Esempio reale: il cane messo tra gli animali che "non nuotano": lo studente che risponde bene viene segnato sbagliato.
- Le proprietà degli insiemi devono essere **decidibili**: per ogni elemento si risponde sì o no senza discutere. Le proprietà opinabili (gusti, mode, "cringe") si usano solo con una definizione scritta e dichiarata come tale.
- La casualità deve restare **coerente**: si estraggono a caso *quali* elementi e *quali* proprietà, mai *in quale insieme* va un elemento. Esempio reale sbagliato: il pulsante "Casuale" che spostava il pinguino tra "Vola".
- Numeri risolvibili a mente, niente cronometri, niente penalità (vedi `CLAUDE.md`).

- **App nuove o rivedute usano il kit** (`content/assets/kit/`, guida in `docs/PIANO_REVISIONE.md`, traccia A): nero AMOLED e tema chiaro sempre, niente `orfini-shared.js`, niente Tailwind. `tests/tema_app.spec.js` deve passare nei due temi.

## 5. Disciplina dei commit

- Un commit = un argomento. Non mescolare la riformattazione automatica dell'editor (Prettier & simili) con modifiche vere: rende la revisione impossibile. Se l'editor riformatta un file che non dovevi toccare, **annulla quella parte**.
- Messaggio in **italiano**, stile conventional, che descrive davvero cosa cambia: `fix(quest): livelli degli insiemi a 5 domande`, non `feat: add stuff`.
- Mai committare: `brain/`, `.obsidian/workspace.json`, file di prova, `.env`, backup (`.bak`, `.broken*`, `*.gcode`).
- Non fare commit o push se il docente non lo chiede.

## 6. Processi e macchina

- Il portatile si scalda: al massimo 4-6 processi paralleli (`--workers=4`), un solo server di sviluppo alla volta, **spento quando hai finito**. Un `python3 -m http.server 8080` lasciato acceso blocca i test Playwright di tutti gli altri.
- Prima i test mirati, poi quelli più ampi. Mai l'intera suite Playwright senza filtro (i test di Math Bubble riscrivono `tests/screenshots/`).

## 7. Controlli obbligatori prima di dichiarare finito

```bash
npm run build                      # deve finire con "✓ Build completato senza avvisi."
cd allenamento && npm test         # se hai toccato la Quest
npx playwright test tests/allenamento.spec.js tests/allenamento_interattive.spec.js \
  tests/allenamento_classe.spec.js tests/allenamento_formule.spec.js --workers=4   # Quest
npx playwright test tests/smoke_sito.spec.js --workers=4   # app, formule, librerie
```

Più il test specifico dell'app che hai toccato (`tests/<app>.spec.js`): se non esiste, **scrivilo**.

## 8. Come consegnare

Scrivi al docente, in italiano e in breve: cosa hai cambiato e perché, quali comandi hai eseguito con l'esito, cosa resta da decidere a lui. Niente elenchi di meriti, niente aggettivi.

# Riorganizzazione del sito — registro delle decisioni

Ogni voce: data, decisione, motivo.

## 2026-10-30 — Fase 0

- **Il ramo pubblicato è `master`, non `main`.** Nel piano "main" va letto come `master`. Motivo: è il ramo predefinito del repository e l'unico da cui GitHub Pages ha mai pubblicato.
- **Pubblicazione: modalità classica "Deploy from a branch".** L'unico workflow è `pages-build-deployment` (generato da GitHub, nessun file in `.github/workflows`). Le ultime 100 esecuzioni sono tutte su `master`; il ramo `feat/quest-rotazione-settimanale`, pushato il 2026-10-22, non ne ha avviata nessuna. Un push su `riorganizzazione` quindi non pubblica nulla.
- **Backup fuori dal repository** in `../backup_riorganizzazione_2026-10-30/`: archivio `tar.gz` completo (inclusi file ignorati, `.env`, `.venv`, `node_modules`) e `git clone --mirror` del repository locale (tutti i rami locali, anche quelli mai pushati). Motivo: il mirror del remoto non conterrebbe i rami solo locali.
- **Tag `pre-riorganizzazione-2026-10-30`** (annotato) su `b3a7835`, ultimo commit di `master` prima della riorganizzazione.
- **Lavoro solo sul ramo `riorganizzazione`**, creato da `master` a `b3a7835`.
- **I file in `docs/` vanno aggiunti con `git add -f`**: `.gitignore` esclude `*.md`.

## 2026-10-30 — Correzioni prima della Fase 1

- **`sqrt2_is_irrational.html`: i pulsanti Zoom In/Zoom Out davano errore** perché le funzioni venivano assegnate a `controls` prima che `init()` lo creasse. Le assegnazioni sono state spostate dentro `init()`, con la stessa logica di zoom.
- **Rimosso `polyfill.io`** da `attrattori_001_dec25.html` e `math_underground003_4el.html`. Motivo: il dominio è stato compromesso nel 2024 (serviva codice malevolo) e oggi i browser lo bloccano. MathJax 3 non ne ha bisogno: dopo la rimozione si carica come prima.
- **`.nojekyll` rimandato alla Fase 2.** Aggiungerlo cambierebbe la pubblicazione dei file `.md` e di quelli che iniziano con `_`, che sono già online.

## 2026-10-30 — Fase 2 (proposte, in attesa di approvazione)

- **Nessuno spostamento di file nella riorganizzazione.** La struttura Studenti/Docenti/Laboratorio vive nei metadati e nelle pagine indice, quindi non servono stub di redirect. Motivo: gli URL attuali sono in QR code, Classroom e materiali stampati.
- **Niente `.nojekyll` (proposta D5).** `laboratoriomatematicoOrfini.html` e `tools/report_finale.html` esistono solo perché Jekyll trasforma i `.md`: con `.nojekyll` darebbero 404 (verificato con HTTP sul sito pubblico).
- **`index.html?tag=` va conservato**: lo usano 9 link di `scuola.html` e la Mappa 3D. `UIManager.js` lo legge come ricerca testuale.

## 2026-10-30 — Fase 2, revisione 2 (indicazioni del docente)

- **Il sito è prima di tutto uno strumento operativo per gli studenti.** Niente sezione "Docenti": i colleghi, formati nelle sessioni di formazione, usano la pagina Attività con i filtri. Verifiche, Competenze e Scuola passano nel piè di pagina e in "Chi sono".
- **Nessuna etichetta di classe o di livello visibile allo studente.** Motivo: con le quarte capita di proporre attività da prima o da seconda, e nessuno deve sentirsi mortificato. La classe resta nel campo `programma`, usato solo dal filtro docenti (chiuso per impostazione predefinita). Oggi le schede della home la mostrano (`UIManager.js:353`): nella nuova pagina non ci sarà.
- **Percorsi per argomento, in tre momenti neutri** (Capire / Allenarsi / Mettersi alla prova) invece di livelli. "Algebra del biennio" diventa "Polinomi e scomposizioni".
- **Codici classe**: GP = Grafica, MA = Manutenzione (da confermare).

## 2026-10-30 — Fase 2, revisione 3

- **Basta scatole cinesi**: al massimo tre livelli. Tolti i percorsi composti a mano con passi numerati e le schede-pagina per attività. Motivo: il sito cambia spesso e la struttura non deve rompersi quando si aggiunge o si toglie un'attività.
- **Allenati è una sezione a parte**: la Quest è la palestra di tutto il sito. Ogni attività mostra "Allenati su questo" con le lezioni collegate, che `build.py` già calcola, quindi la sezione cresce da sola.
- **Le pagine d'argomento sono generate dai dati**, ordinate per formato (spiega → allena → sfida).
- **Il Diario di bordo entra nell'architettura**: articoli Markdown in `content/diario/`, convertiti in HTML statico dal build; immagini ricompresse e ripulite dai metadati EXIF. Gli articoli puntano alle attività per `id` stabile, così non perdono senso quando l'attività cambia.
- **Scheda minima per attività**: obbligatorio solo `url`; date, collegamenti alla Quest, spiegazioni e articoli sono calcolati.

## 2026-10-30 — Fase 2, revisione 4 (nuovo brief: laboratorio artigianale)

- **Non si parte più dai ruoli, ma da tag liberi e viste generate.** Le revisioni 1-3 sono superate.
- **I tag delle viste sono solo quelli scritti dall'autore** (campo `tag`). Motivo: oggi `database.js` ha 295 tag diversi, 169 usati una volta, nati da keyword SEO e Gemini; generare viste da quelli produrrebbe centinaia di pagine quasi vuote. Le keyword restano per la SEO, i codici `MAT_*` per `competenze.html`.
- **Metadati in testo semplice** (`dati/attivita.txt`, blocchi `campo: valore`) invece di JSON: niente virgolette e virgole da sbagliare, nessuna libreria. Le app nuove possono descriversi da sole nel `<head>`; se un dato è in entrambi i posti, vince il file.
- **"Più usate" non si fa**: richiederebbe statistiche d'uso, che il sito non raccoglie (scelta di privacy).
- **Raccomandata l'alternativa 2** (una pagina `attivita/` con HTML completo e filtri nel browser), perché riusa ciò che la home già fa (`UIManager.js`) e permette filtri combinati. È reversibile verso l'alternativa 1 senza toccare i dati.

## 2026-10-30 — Fase 2, revisione 5: minimo lavoro

- **Si aggiunge solo il Journal**, collegato all'esistente tramite `build.py`. Menu, catalogo, app e metadati restano come sono; la riorganizzazione delle revisioni 1-4 è rimandata (resta nella storia git). Motivo, dal docente: "meno danni e meno lavoro possibile".
- **Le note citano le app con il nome del file**: nessun codice nuovo da inventare né scheda da compilare.
- **Immagini: mai visi di studenti**, solo foto di spalle o ritoccate. Lo script cancella i metadati (GPS) ma non riconosce i visi: il controllo resta del docente.
- **YouTube solo come link**, non incorporato: nessun contenuto di terzi caricato, nessuna modifica a cookie consent e privacy policy.
- **`markdown` 3.10.3** è già nel sistema (pacchetto Manjaro); va aggiunto al `.venv`, che non vede i pacchetti di sistema.

## 2026-10-30 — Journal, passi 1-2 (implementazione)

- **Modulo `journal_build.py`**, chiamato da `build.py` prima di scrivere `database.js`. Non si chiama `journal.py` per non confondersi con la cartella generata `journal/`. Se la libreria `markdown` manca, il build del catalogo continua e il Journal viene saltato con un avviso.
- **`journal/` si rigenera solo se contiene il file `.generato-da-build`**: il build non cancella mai una cartella che non ha creato lui.
- **Le note con `stato: esempio` o `bozza`** si vedono in anteprima, ma hanno `noindex` e non entrano nella sitemap. Le 4 note d'esempio descrivono solo fatti ricavati da app e commit; le parti "In classe" e "Cosa cambio" sono `[DA COMPILARE DAL DOCENTE]`.
- **`.gitignore`**: aggiunte le eccezioni `!content/journal/*.md` e `!journal_build.py`. Senza, le note sarebbero state ignorate da git senza avviso.
- **Difetto trovato dal test e corretto**: codificando gli URL, il `#` dei link alla Quest diventava `%23` (404).
- **Correzione dell'audit**: `orfini-games/` non è pubblicata (è in `.gitignore`, il sito risponde 404). Lo zip invece è pubblico.
- **Problema esistente reso visibile**: per φ e Fibonacci il build suggerisce come allenamento "Pendenza di una retta" e "Rette parallele" (collegamenti sbagliati di `link_allenamento`). Per ora non è stato corretto.

## 2026-10-31 — Menu del Journal e allenamento per φ e Fibonacci

- **Menu**: la voce "Journal" portava al catalogo (la home), quindi il diario non era raggiungibile. Ora il menu è *Attività* (catalogo, `index.html`) · *Allenati* · *Journal* (`journal/`) nelle 6 pagine con il menu, nel footer della home e nelle pagine generate da `journal_build.py`. "Allenati" resta la seconda voce: `tests/allenamento.spec.js` lo verifica.
- **Nuova lezione della Quest** `fibonacci` ("Successione di Fibonacci e rapporto aureo", area Numeri, MAT_K1 e MAT_K3, prerequisito: frazioni), file `allenamento/activities/numeri/fibonacci.js`. I tre livelli sono: la regola; gli schemi nascosti (andare all'indietro, quadrati a spirale, somma dei primi termini); il rapporto aureo. Numeri sempre risolvibili a mente: su 27.000 domande generate per le classi 1-5 la risposta più grande è 117. Dalla terza classe cambia il ragionamento, non il peso dei conti: due passi invece di uno, successioni con partenza qualunque, somma dei quadrati vista come area.
- **build.py**: le lezioni elencate in `ALLENAMENTO_SOLO_ARGOMENTO` (per ora solo `fibonacci`) compaiono solo dove l'argomento coincide e, in quel caso, sono l'unico allenamento proposto. Rispetto al commit precedente cambiano solo `phi_is_irrational_01` e `fibonacci_anim`, che passano da Pendenza/Rette parallele/Aree/Pitagora a Fibonacci. Scartata la regola generale "solo per argomento": avrebbe cambiato 17 voci, in parte in peggio (per esempio "Rette parallele" tolta da Retta Fallout).

## 2026-10-31 (2) — Fibonacci in due lezioni, falsi errori sugli esponenti, Journal più ricco

- **Quest, due lezioni da 3 livelli** (tutte le lezioni hanno 3 livelli: stelle e progressi salvati sono costruiti così):
  - `fibonacci` "Successione di Fibonacci" (Numeri): la regola; quadrati e somme (quadrati a spirale, $F_n^2 + F_{n+1}^2$ ancora di Fibonacci, somma dei primi termini); invarianti (identità di Cassini, anche per successioni qualunque; somma di 10 termini = 11 × il settimo; divisibilità per 3 e per 5 a posti fissi).
  - `rapporto-aureo` "Rapporto aureo e sezione aurea" (Geometria, MAT_K3, MAT_C4, prerequisito `fibonacci`): il numero φ ($\varphi^2 = \varphi + 1$, $1/\varphi = \varphi - 1$); nella natura (spirali di girasoli e pigne, angolo aureo 137,5°, "vero o leggenda" con il nautilo); progettare con φ (rettangolo aureo con il cursore, Modulor di Le Corbusier, Pacioli, "vero o leggenda" con l'A4 e il Partenone).
  - Su 27.000 domande per classi 1-5: risposta massima 1287 (11 × 117, con il trucco del per 11) per Fibonacci, 296 per il rapporto aureo.
  - `build.py`: `ALLENAMENTO_SOLO_ARGOMENTO = {"fibonacci", "rapporto-aureo"}`. φ → Rapporto aureo; Experience Fibonacci → tutte e due. Nessun'altra app cambia.
- **Falsi errori sugli esponenti** (segnalato dal docente: `10^17` rifiutato per "completa con l'esponente"): nuovo campo `powerBase` nelle domande numeriche (`js/engine/check.js`). La potenza scritta per intero con la base giusta vale come l'esponente. Il valore della potenza non vale ("8" non passa per $2^3$, altrimenti si accetterebbe un esponente sbagliato). Usato in potenze ("completa l'esponente") e logaritmi (definizione). Test in `engine.test.mjs`; `correctness.test.mjs` prova la forma `b^n` su tutte le domande con `powerBase`.
- **Menu**: tolta la voce "Video" dalla home.
- **Journal**:
  - Ricerca e filtro per attività nella seconda riga del menu, come nella home. Sono un form GET e dei link verso `journal/`, quindi funzionano da ogni pagina; nell'elenco si filtra mentre si scrive, senza badare agli accenti, e la ricerca resta nell'indirizzo (`?q=`, `?attivita=`).
  - Su schermo largo l'elenco è a schede su più colonne con copertina; nella nota le attività stanno nella colonna di destra (≥ 1100 px).
- **Immagini del Journal**:
  - Il build crea `journal/<nota>/copertina.webp` (1200×630, senza EXIF) dal campo `copertina:`, poi dalla prima immagine della nota, poi dalla miniatura della prima attività.
  - Avvisi per immagini mancanti, senza testo alternativo, esterne, più strette di 600 px, HEIC, video oltre 20 MB, file in `media/` non usati, e copertina presa da una miniatura del catalogo.
  - Regola del docente nel modello: le immagini mostrano fasi interessanti dell'attività, mai la schermata d'avvio, l'inserimento del nome o i menu.

## 2026-10-31 (3) — Nove note, copertine dalle attività, collegamenti incrociati, colophon

- **Nove note d'esempio** per vedere la griglia 3×3 (`stato: esempio`, parti in classe da compilare).
- **Copertine catturate dentro le attività**, non dalle miniature del catalogo, che mostrano l'app appena aperta. Criterio del docente: lo studente deve distinguere le attività a colpo d'occhio. Gli Arcade Challenge si somigliano nell'interfaccia, quindi la copertina è un momento del gioco (modello ad aree, ascensore). Parabola e frazionarie si distinguono per il grafico rispetto alle bande dei segni. Catture con Playwright e generatore casuale fissato solo nel browser di cattura; file in `content/journal/media/`, campo `copertina:`. Manca ancora Snake, che usa la miniatura (il build avvisa).
- **Unire le due app sulle disequazioni**: scartato. Cambierebbe gli URL pubblici e rischia regressioni; le copertine bastano a distinguerle.
- **Collegamenti calcolati dal build**, per ogni nota:
  - tag principali sotto il titolo, che portano alla ricerca nel catalogo (`index.html?tag=`). Esclusi classi, codici, indirizzi ed etichette generiche (`TAG_GENERICI`);
  - competenze dalla Riforma 2017 con link a `competenze.html#CODICE`;
  - "Potrebbe interessarti anche": attività con almeno 2 temi in comune;
  - "Altre note": stesse attività o almeno 2 temi in comune.
- **Colophon nel footer del Journal**: diario di bordo, ultimo aggiornamento (data più recente tra attività e note), strumenti open source, sorgenti su GitHub, licenza MIT del codice (dal README; manca un file LICENSE).
  - Logo Creative Commons non messo: dichiarerebbe una licenza per i contenuti che il docente non ha ancora scelto.
  - Logo dell'Open Source Initiative non messo: è un marchio registrato con regole d'uso.
- Segnalato, non toccato: `retta_fallout_002.html` ha `<title>PIP</title>`, quindi nel catalogo si chiama "PIP".

## 2026-10-31 (4) — Licenze, PIP, metadati, Mappa

- **Licenze**: `LICENSE` (MIT) per il codice, `LICENSE-CONTENUTI` (CC BY-SA 4.0) per i contenuti. Il colophon (diario di bordo, ultimo aggiornamento, GitHub, MIT, CC BY-SA) lo scrive il build in tutte le pagine, tra `<!-- COLOPHON_START -->` e `<!-- COLOPHON_END -->` (`build.COLOPHON_PAGES`). Nella Mappa sta nel pannello "Informazioni"; la Quest è esclusa (app a schermo intero).
- **Journal**: le schede prendono il colore dal titolo con la stessa tavolozza e lo stesso calcolo del catalogo; un'attività ha lo stesso colore in tutte e due le pagine.
- **PIP eliminata** su richiesta del docente (`retta_fallout_002.html` e la sua miniatura). Tolto il link da Math Bubble; il vecchio indirizzo dà la pagina 404.
- **Metadati**:
  - codici MAT aggiunti a 10 app; titoli puliti (Math Bubble, Parabola, Random Walk);
  - `<meta name="allenamento">` ha la precedenza sulla scelta automatica (usato per φ, Fibonacci, Arcade scomposizioni);
  - a ogni build un controllo avvisa per codici mancanti, titoli da rivedere, Tailwind senza versione, React di sviluppo;
  - `docs/ALLENAMENTI.md`: proposta di allenamenti per tutte le 41 app, **da approvare** prima di scriverla nelle app.
- **Mappa (galaxy.html) riscritta**:
  - Diagnosi del motore precedente:
    - un tetto di 12 linee per tema faceva sparire i legami di Matematica, quindi gruppi apparentemente isolati;
    - legami pesati a conteggio, colori senza significato, disposizione casuale;
    - il clic portava via dalla pagina.
  - Ora i dati li calcola il build (`mappa_build.py` → `galaxy_data.js`):
    - temi con le regole del Journal; singolare e plurale uniti;
    - legami pesati con l'indice di Jaccard; colori per famiglia (propagazione delle etichette);
    - albero dei legami più forti, più ponti e raggi verso Matematica: nessun tema isolato, verificato dal test.
  - Scena (`GalaxyScene.js`):
    - fisica viva con molle sottosmorzate (trascinando un tema i vicini seguono e rimbalzano);
    - impulsi luminosi lungo i legami e aloni pulsanti (effetto rete neurale/costellazione);
    - filtro visivo a intersezione con pannello delle attività e link al catalogo filtrato;
    - zoom indietro fino a vedere solo "Matematica"; la rotella funziona anche sopra le etichette;
    - forma identica a ogni apertura (generatore con seme); rispetto di `prefers-reduced-motion`.
  - Test: `tests/mappa.spec.js`.

## 2026-10-31 (5) — Copertine scure, allenamenti, alleggerimento, offline, README

- **Copertine del Journal solo in tema scuro** (`COVER_MAX_LUMA` = 110). Il ripiego usa solo la miniatura dell'attività principale (prima la copertina di Snake era finita sul simulatore di automi cellulari). `thumbnails.py` cattura in tema scuro.
- **Allenamenti approvati** scritti nei meta di tutte le 41 app (`nessuno` dove nessuna lezione c'entra). Il build avvisa se un'app non li dichiara.
- **Alleggerimento senza smontare**:
  - Tailwind fissato a 3.4.17 (identico al file servito senza versione);
  - React 18.3.1 in versione di produzione; Babel fissato a 8.0.10;
  - schermate prima/dopo delle 6 app React identiche.
- **Offline**: `sw.js` per il sito (prima la rete, cache per le librerie con versione), registrato dal colophon e da `orfini-shared.js`. La Quest tiene il suo service worker.
- **Babel tradotto in anticipo: sospeso.** Eseguire Babel scaricato dalla rete richiede un permesso del docente (installazione di `@babel/standalone@8.0.10` come dipendenza di sviluppo).
- **README** riscritto: approccio, sezioni del sito, attività per area, Quest, Journal, Mappa, rubrica delle competenze, come è costruito, licenze.

## 2026-10-31 (6) — Note complete, verifiche, schede vettoriali, licenza non commerciale

- **Journal**:
  - 12 note pubblicabili. Per i docenti, "Come usarla in classe" e "A cosa fare attenzione", senza risultati di classe inventati. Per gli studenti, "Per prepararti alla verifica" con esercizio e soluzione a scomparsa, e "Mettiti alla prova su carta" con le verifiche dell'Archivio sugli stessi temi (titoli senza la classe).
  - Storia dell'attività dai commit didattici in italiano. Tabella degli esiti anonimi della Quest (`content/journal/esiti/`, non pubblicata).
  - Il build avvisa per le formule con backslash raddoppiato (KaTeX le legge come "a capo": errore trovato dal docente in tre note).
- **Quest**: a fine lezione un codice anonimo `lezione·livello·percentuale`. Test della Quest passati, compresi quelli di impaginazione.
- **Competenze**: attività e verifiche per ogni voce; "Quadro d'insieme" della copertura della Riforma (22 voci su 29).
- **Schede da stampare** (`schede/`, 41), al massimo due pagine:
  - niente screenshot: figura vettoriale coerente con spiegazione ed esercizi (`schede_figure.py`), con didascalia che la lega al ripasso;
  - ripasso, regole, competenze, allenamenti, due esercizi con righe per scrivere, verifiche collegate, soluzioni capovolte;
  - contenuti modificabili in `content/schede/<app>.md`.
  - Le figure non devono svelare le soluzioni: corretti sei casi (Fibonacci, Tartaglia, scala logaritmica, frazioni, Pitagora, plotter) e un esercizio di Math Bubble.
- **JSX tradotto in anticipo** nelle 6 app React (`tools/compila_jsx.mjs`, Babel 8.0.10 come dipendenza di sviluppo): schermate identiche, il codice parte a pagina caricata come prima.
- **Licenza**: tutto il progetto, codice e contenuti, CC BY-NC-SA 4.0 (`LICENSE` con il testo legale ufficiale). Volontà del docente: nessuno, editori compresi, guadagna dal suo lavoro senza permesso. Le versioni pubblicate prima del 31 ottobre erano dichiarate MIT. Il colophon dice "progetto aperto, uso non commerciale".
- **Skill `nota-journal`** (livello utente) per la bozza di nota a fine sessione.
- **Codici della Riforma dalle parole chiave** (`map_topics_to_riforma` in `build.py`, 1 novembre 2026): le etichette dei codici già assegnati non si rileggono come parole ("dati" in "MAT_A2: Rappresentare dati e funzioni" dava MAT_C3); le parole si cercano a inizio parola, quelle di 3 lettere o meno solo intere ("ai" non è più in "funzioni"). Tolti 14 codici impropri (soprattutto MAT_C3), nessuno aggiunto.
- **Verifica 1EL del 6 marzo 2026**: codici MAT_K1 e MAT_A1 nei sidecar JSON (il PDF non li ricava da solo).
- **Indice delle schede** (`schede/index.html`, generato): figura, titolo e competenze di ogni scheda, filtro `?codice=`. Link "Scheda da stampare" nelle card del catalogo e "N schede da stampare" in Competenze, solo per le attività che hanno una scheda (campo `scheda` in `database.js`).

## 2026-11-05 — Revisione con gli agenti: sicurezza, privacy, build, test

- **Quest, registro docente**: il codice dello studente si può falsificare (la firma ha il SALT nel sorgente), quindi `decode` riconduce ogni campo al suo tipo e il registro fa l'escape di tutto; nel CSV le celle che iniziano con `= + - @` sono neutralizzate. Formato dei codici e dati salvati invariati.
- **Spiegami (11 app)**: la finestra non si chiude più da sola a fine scena (alla LIM la classe sta ancora leggendo); si chiude con ✕, clic fuori, Esc, anche da dentro l'animazione (`spiegazione-chiudi`, solo dalla propria finestra). Pagina sotto inerte, focus restituito al pulsante; in embed l'animazione rispetta "riduci movimento". Modello della skill `spiegami` aggiornato.
- **Font in locale** (`content/assets/fonts/`, licenze OFL/Apache): nessuna richiesta a Google dai visitatori. **Librerie**: versioni esatte ovunque (Chart.js 4.6.1, d3 7.9.2, MathJax 3.2.2, topojson-client 3.1.0, cioè le versioni servite finora) e `integrity` SHA-384.
- **Service worker** v2 (sito e Quest): cancellate le copie opache, solo risposte valide, risorse esterne solo dai CDN ammessi e al massimo 150.
- **FuncLab AI** (Google AI Studio) si carica solo dopo un clic o con il consenso ai contenuti funzionali; la chiave Gemini del vecchio `funclab_app.js` resta solo nella scheda (sessionStorage). Banner cookie senza la voce "analitici" (il sito non ne ha); informativa aggiornata con i servizi esterni.
- **Build e update.sh**: vedi `CLAUDE.md` (deterministico, Gemini solo su richiesta, niente rinomine né standardizzazione senza flag, escape nella SEO).
- **Test**: `tests/smoke_sito.spec.js` (ogni app e spiegazione si apre senza errori, link interni, catalogo, verifiche, 404, cookie, niente scorrimento orizzontale a 390 e 1920 px, CDN con versione e integrità). Trovati e corretti: `404.html` più larga del telefono, titolo di `card_frazioni_algebriche_005` chiuso in un commento rotto. Gli screenshot dei test di Math Bubble vanno in `test-results/`.
- **Pulizie**: `pen_plotter_gcode.js` svuotato e non più caricato (doppione mai usato, URL tenuto); script di patch superati in `tools/legacy/`; tolte due funzioni Python mai chiamate.
- **Non fatto, di proposito**: nessun file sotto `content/` cancellato (URL pubblici: `pen_plotter_gis.js`, `pen_plotter_modifiers.js`, `ui-animations.css`, 34 miniature orfane, `orfini-math-quest.zip` restano in attesa di decisione); nessuna CSP globale (con decine di app single-file con script inline servirebbe `unsafe-inline` e il guadagno sarebbe minimo a fronte del rischio di rompere app); Pen Plotter non spezzato in moduli (refactoring ampio senza un difetto da correggere).

## 2026-11-09/10 — Home a costellazione, Fasi 0 e 1 (ramo `costellazione`)

- **Quattro sezioni nei dati** (Attività, Allenati, Journal, Archivio): 139 voci. Con le sole 48 della home tutte le stelle avrebbero avuto lo stesso colore.
- **`build.py` resta la fonte**; `data/attivita.json` è generato (`dati_build.py`). A mano si scrivono solo le parole chiave, accanto al contenuto: `<meta name="parole">` nelle app, `"parole"` nei sidecar, tabella `PAROLE` in `allenamento/activities/catalogo.js`, riga `parole:` nelle note (se manca valgono quelle della prima attività collegata), `data/parole_verifiche.json` per le verifiche. Motivo: nessun titolo scritto due volte.
- **Vocabolario di 40 parole** in `data/vocabolario.json`, scritto a mano. Una parola con una sola attività ferma la validazione.
- **Commit con `[metadati]` nel messaggio non cambiano la data di un'attività** (`data_file` in `build.py`). Motivo: l'aggiunta del meta alle 40 app le avrebbe datate tutte a oggi. Attenzione: uno *squash* del ramo perderebbe questa distinzione; il merge va fatto normale.
- **Menu unico** in `tools/parti/menu.html`, scritto nelle pagine da `tools/genera.mjs` (tra `MENU_START` e `MENU_END`) e da `journal_build.py` per il Journal. Link assoluti dalla radice. Primo livello: Esplora, Allenati, Journal, Archivio; sotto "Altro": Calcolo veloce, Competenze, La Scuola, Chi sono. La Mappa 3D resta raggiungibile dal piè di pagina.
- **Le righe di ricerca proprie di Journal, Archivio e Competenze restano** sotto la barra e scorrono con la pagina. Nel Journal ci sono quindi due ricerche: quella del sito nella barra e quella delle note.
- **"Chi sono" è un pannello** (`<dialog>`) presente in ogni pagina con il menu; senza JavaScript si apre con `#chi-sono`. Il testo è una bozza da rivedere.
- **Variabili del tema in `sito/tema.css`**: spostate lì quelle di `index.css` e di `theme-light.css`. Restano fuori le variabili proprie di `journal.css`, `schede.css`, `calcolo-mentale.css` e della Quest.
- **La home non carica più `index.css`, `database.js`, `marked`, KaTeX**. Le formule dei titoli diventano MathML durante la generazione. Il catalogo nascosto per i motori di ricerca è stato tolto: ora l'elenco è HTML vero.
- **Titoli delle verifiche senza la classe** in elenco, come nel Journal.
- **Pubblicazione**: `.github/workflows/pubblica.yml` valida, genera, costruisce con Jekyll (stesse pagine e stesse esclusioni di oggi) e pubblica. In CI non gira `build.py`: i file che genera sono nel repository, come oggi. Serve il passaggio manuale di Pages a "GitHub Actions".
- **Librerie**: nessuna libreria nuova nel sito. `lighthouse` è una dipendenza di sviluppo, usata solo per le misure.
- **Interruttore Costellazione/Elenco**: presente nella barra, con "Costellazione" spenta fino alla Fase 2.

## 2026-11-10 — Home a costellazione, Fase 2

- **`data/mappa.json` è calcolato dal build** (`tools/mappa.mjs`, d3-force 3 come dipendenza di sviluppo) e sta nel repository. Il sito non carica d3: il browser legge le posizioni già pronte. La validazione confronta un'impronta dei dati con quella salvata nella mappa, così il workflow resta senza dipendenze e una mappa vecchia ferma la pubblicazione.
- **Posizione**: ogni parola tende verso le sezioni in cui è più *tipica* (voci della parola nella sezione divise per le voci della sezione). Con il conteggio semplice Journal e Archivio, più piccoli, restavano angoli vuoti. **Colore e forma** seguono invece il conteggio semplice ("sezione prevalente"), e un anello mostra le altre sezioni.
- **Una sola disposizione**: su schermo verticale si scambiano x e y, invece di calcolarne una seconda.
- **Elasticità mantenuta, su richiesta del docente**: molle verso la posizione di riposo e tra nodi collegati, calcolate nel browser solo mentre qualcosa si muove. La posizione di riposo resta quella salvata, quindi la mappa è uguale a ogni visita. Con "riduci movimento" niente elasticità né voli.
- **Voci del menu nella costellazione**: il primo clic su Esplora, Allenati, Journal o Archivio vola sulla sezione e apre la sua scheda (con il pulsante "Apri la Quest" e simili); il secondo clic segue il link. Nell'elenco e nelle altre pagine le voci sono link normali. È quanto chiede il brief, ma allunga di un clic la strada verso la Quest dalla home: da rivedere dopo l'uso in classe.
- **La scheda aperta filtra anche l'elenco**: l'indirizzo porta `?parola=` o `?sezione=`, e passando all'elenco si ritrova lo stesso filtro.
- **Ricerca sulla mappa**: accende le parole del vocabolario che corrispondono (anche per alias); solo se non ce ne sono accende le stelle delle attività che contengono il testo ("mercatore" accende modelli, proporzione, geometria).
- **In costellazione** titolo e riquadro "Il tuo allenamento" lasciano il posto alla mappa: il titolo resta piccolo in alto, il riquadro si vede solo nell'elenco. Il piè di pagina sta sotto la mappa e si raggiunge dalla legenda ("Informazioni e licenza").
- **Legenda chiusa in partenza**: aperta copriva la sezione Journal.

## 2026-11-10 — Fase 3: nebulosa in tre dimensioni (indicazioni del docente)

- **"Dobbiamo far vedere una nebulosa in 3D, semantica e interattiva"**, come la mappa stellare da cui il progetto è partito. La costellazione piana della Fase 2 è diventata tridimensionale. La disposizione resta calcolata dal build (`d3-force-3d` al posto di `d3-force`, sempre come dipendenza di sviluppo); il sito disegna in prospettiva su una tela 2D, senza Three.js. `galaxy.html` non è stata toccata.
- **Rotazione "inerziale, continua e lenta, condizionata solo dall'interazione"**: gira da sola piano; il trascinamento dello sfondo le dà verso e spinta, poi torna alla velocità di crociera. Si ferma quando si legge o si punta una stella. Spostare la vista: due dita, Maiusc + trascinamento, Maiusc + frecce.
- **Una stella rilasciata resta dove è stata lasciata** (non torna indietro elasticamente). Le collegate la seguono durante il trascinamento e poi si assestano. Lo stato non si salva: a ogni visita la nebulosa riparte uguale, e "Ricentra" la rimette in ordine.
- **"Pulsante"**: battito lento di stelle e aloni.
- **Pulsante di pausa** aggiunto per accessibilità, e **"Riduci effetti"** nel menu (chiave `orfini_effetti`, letta da `sito/effetti.js` prima che la pagina si disegni).
- **Nella vista nebulosa la pagina non scorre** e il piè di pagina è nascosto: si legge nell'elenco, dal link "Informazioni e licenza" della legenda. Motivo: su telefono uno scorrimento involontario spostava la scena sotto il dito.
- **Le figlie nascoste da lontano non prendono il fuoco da tastiera**: compaiono aprendo il padre, coerentemente con lo zoom semantico. Se una figlia col fuoco torna nascosta, il fuoco passa al padre.
- **Niente sfondi sfocati sopra la tela** (legenda, comandi): con la tela che si ridisegna a ogni fotogramma costavano più di tutto il resto.
- **Su schermo verticale** la nebulosa si alza in piedi (x e y scambiate) e le stelle sono disegnate un po' più grandi rispetto alle distanze.
- **Transizioni tra pagine**: dissolvenza del browser solo tra le pagine con il menu. Le app non dichiarano la transizione (non si toccano), quindi dall'elenco l'espansione della scheda è fatta dalla home prima di aprire la pagina.
- **Titolo del banner dei cookie** da `h3` a `h2`: nella vista nebulosa era il primo titolo dopo l'`h1`.


## 2026-11-12 — AstroMath (al posto della bozza «Fly Guy»)

- **Nome e identità propri**: la bozza di Gemini si chiamava come un gioco esistente e lo citava nei crediti; non è mai stata pubblicata ed è stata sostituita da `content/apps/astromath.html` (moduli in `content/apps/astromath_js/`, con `package.json` solo per i test in Node).
- **Domande dalla Quest, fonte unica**: AstroMath importa i generatori di `allenamento/activities/` e trasforma i passi in sfide ad anelli (`domande.js`): le risposte sbagliate sono gli errori tipici della Quest (`traps`, `why`). Restano nella Quest i tipi da manipolare (place, sort, bins…).
- **Livelli in ordine di curricolo** (12 costellazioni da Numeri a Parabola, più Officina con l'indirizzo del profilo Quest), 6 stelle con difficoltà 1, 1, 2, 2, 3, 3. Seme nuovo a ogni partita; con `?seme=` la classe vola sullo stesso cielo.
- **Legame con la Quest in sola lettura** (`orfini_quest_v2`): classe, indirizzo, stelle conquistate (indorano le stelle, sbloccano le costellazioni). AstroMath salva solo in `orfini_astromath_v1`. Nessun nome: sigla di volo generata.
- **Risposta volontaria, su richiesta del docente**: non basta attraversare un anello, bisogna restarci dentro finché si riempie; tocco e tasti 1–4 scelgono soltanto, poi si conferma. Nessun timer; ×1,2 senza suggerimento; dopo due errori spiegazione e problema gemello.
- **Grafica**: Three.js 0.160.0 da CDN con `integrity` (la 0.186 non ha un file minificato statico su cui l'SRI regga), shader nostri per linee al neon e punti, niente post-processing; profondità di campo nello shader, camera prospettica che segue in carrello (parallasse vera), alone moderato (il docente lo ha trovato eccessivo). Ripiego su Canvas 2D senza WebGL. Tolte le linee di velocità, tenuta la scia del pilota.
- **Etichette dei poligoni della Quest** (`allenamento/js/gfx/svg.js`, `polygon`): posizionate sulla normale esterna del lato / bisettrice esterna del vertice, allontanate finché non toccano lati né altre etichette; il riquadro si allarga se serve.
- **Scheda da stampare corta e keywords ridotte** (6 codici MAT, 8 allenamenti): con tutti i codici la scheda superava le due pagine A4.

## 2026-11-23 — Tetracubi 3D e FullControl Studio (tinkering e stampa 3D)

- **Tetracubi 3D al posto di «TETRIS³»**: nome e colori dei pezzi del gioco commerciale sono marchi; restano il genere (pezzi da 4 cubi in un pozzo 3D) e il gioco com'era. Palette del sito, chiavi `orfini_tetracubi_*`. Sorgenti in `tools/tetracubi_3d/` (in `content/` il build avrebbe pubblicato `src/index.html` come app).
- **Scala di stampa fissa, indicata dal docente**: i pezzi più alti escono alti 20 mm; niente ingrandimento automatico per riempire il piatto. Chi li vuole più grandi li scala nello slicer.

## 2026-11-24 — Tetracubi 3D: stampabilità, istruzioni, discesa guidata

- **Pezzi pieni al posto dei cubetti uniti da ponticelli**: i vecchi cubi arrotondati, staccati da solchi e tenuti insieme da ponti di 0,24 unità, erano fragili e avevano sbalzi sotto i solchi. Ora ogni cubetto è un guscio smussato a 45° che si compenetra col vicino; resta una scanalatura di 0,4 mm per contare i cubetti. Il file esce già a 20 mm (scala 100%) con gioco 0,2 mm reale: prima il gioco si riduceva a 0,1 mm con la scala del 51,54%.
- **Rotazione, non specchio**, nel passaggio al sistema della stampante: il vecchio scambio y/z rispecchiava i pezzi (Vite+ stampata come Vite−).
- **Codice del set e istruzioni PDF**: il set nasce da un seme, quindi un codice breve lo ricostruisce; il PDF è fatto in casa (canvas + JPEG), senza librerie. L'ordine di montaggio viene dallo smontaggio in linea retta, che con la scelta golosa non si blocca.
- **Gioco**: cubetti dello stesso pezzo uniti (stessa geometria della stampa, smussi più piccoli); discesa guidata su richiesta del docente, con record separato; cursore Velocità che moltiplica la velocità del livello senza cambiarne la crescita.
- **FullControl Studio con licenza GNU GPL v3** (scelta del docente): usa FullControl (GPL v3), quindi è un'eccezione alla CC BY-NC-SA, dichiarata in `LICENSE`, in `fullcontrol_studio_js/LICENZA.txt` e nella Guida dell'app. Pyodide e `pydantic` si scaricano all'avvio: a scuola internet c'è.
- **Avanzamento stampa per segmenti, non per percorsi**: la parete di un vaso a spirale è un solo percorso e compariva tutta insieme al 100%.
- **Allenamenti**: Tetracubi → Solidi e volumi, Proporzionalità; FullControl → Goniometria, Trigonometria (pendenza per l'ugello = arcotangente), Solidi e volumi.
- Note del Journal in bozza; copertine da momenti di gioco (partita in corso, vaso a metà stampa).

## 2026-11-25 — Second Brain del progetto e presidio automatico Anti-AI Slop

- **Second Brain esplicito**: aggiunti `AGENTS.md` (ingresso universale in root), `docs/SECONDBRAIN.md` (mappa della conoscenza e ciclo di vita delle attività) e `docs/ANTI_SLOP.md` (rubrica semantica, estetica e algoritmica). Tutti i `.md` di architettura e indirizzo in root (`AGENTS.md`, `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md`) sono stati aggiunti a `exclude:` in `_config.yml` perché Jekyll non li pubblichi come pagine HTML.
- **Orchestrazione Looped Sparse MoE (ispirata a Inkling-2-Mini) + Giuria**: la bonifica su tutto il sito è stata condotta con 4 esperti persistenti su shard disgiunti, gate deterministico (`npm run build` + `tools/anti_slop.mjs`) e giuria indipendente a 3 giudici (semantico, estetico, invarianti), mantenendo intatti tutti gli URL pubblici (inclusi i nomi file storici), i file `.bak`, i calcoli matematici e lo strato ludico voluto della Quest (`/allenamento/`).
- **Sistema immunitario permanente (`tools/anti_slop.mjs`)**: script Node ESM senza dipendenze esterne (funziona anche in CI senza `npm ci`) integrato in `tools/build.mjs`, `package.json` (`npm run anti-slop`), `.github/workflows/pubblica.yml` e `tests/smoke_sito.spec.js`. Controlla cliché da LLM, residui di tool AI, LaTeX grezzo nei `<title>` HTML, classi Tailwind orfane, colori estranei a `sito/tema.css` nelle pagine editoriali, font/KaTeX locali e allineamento SHA-1 dei blocchi JSX precompilati.
- **Pagine editoriali e contrasto**: `privacy-policy.html` e `404.html` sono state ripulite dalle classi Tailwind orfane e dai colori hardcoded estranei allineandole a `sito/tema.css`, `sito/effetti.js` e `orfini_theme`, preservando `COLOPHON_START/END`, `cookie-consent.js` e `OrfiniConsent.openSettings()`. Corretto inoltre il contrasto di alcuni pulsanti colorati nelle app HTML ritoccate.

## 2026-11-28 — Tavola pitagorica 3D, Sistemi lineari, Accelerazione tecnologica: rifinitura e integrazione

- **Tavola: stampanti della scuola** (Bambu Lab A1 mini 180 mm, A1 256 mm, P2S 256 mm con la zona esclusa di 18 × 28 mm, quindi un quadrato entra fino a 238 mm), gli stessi limiti di Tetracubi e FullControl. Se la tavola non entra l'export è bloccato e «Adatta al piatto» sceglie la scala dell'altezza più grande che entra, poi il passo. Aggiunta la scala 0,25×; corretta l'etichetta «1× (1 unità = 10 mm)».
- **Tavola: mesh di stampa come campo di altezze** su una griglia di rettangoli: base e colonne sono un solo solido chiuso e orientato, senza le colonne compenetrate nella base (volumi sovrapposti che lo slicer doveva riparare). Le pareti sono spezzate a ogni quota presente nel vertice, quindi niente giunzioni a T. Verificato su tutte le 384 combinazioni (griglia 5–20, passo, scala, metà): spigoli manifold, un solo pezzo, Eulero = 2; i file STL e 3MF scaricati, saldati per coordinate come fa lo slicer, danno lo stesso esito. In `tests/nuove_app.spec.js` resta un campione. Avvisi non bloccanti per colonne sotto 1 mm (scala 0,25×) e colonne alte più di 12 volte la larghezza.
- **Tavola: «Solo metà (Y ≥ X)»** (le celle con X > Y non si stampano, le ricostruisce la proprietà commutativa) e **vicine dei quadrati**: sulla diagonale si accendono (n − 1)(n + 1) = n² − 1. Allenamenti: Somma per differenza, Quadrato del 5, Raddoppia e dimezza, Potenze, Parabola (tolti Proporzioni e Solidi, poco legati).
- **Sistemi: casi degeneri** (0x + 0y = c) classificati per quello che sono: «Equazione mai vera», «Resta una sola retta», «Tutto il piano» (∞²), non più «Parallele»/«Coincidenti». Confronto sulle x quando una retta è verticale; riduzione che elimina la x quando nessuna equazione ha la y. Tolti `Calculus.js` e `Solve.js` di Nerdamer, mai usati.
- **Sistemi: «Prima indovina»**, come in Proporzionalità: classificazione e passaggi restano coperti finché lo studente non sceglie; un sistema nuovo chiede una scelta nuova.
- **Accelerazione: testi sull'IA ridimensionati**: niente «frontiera autonoma» o «dal testo all'azione»; le tre tappe dal 2022 sono dichiarate come le più incerte. Vista «Narrativa» rinominata «Racconto», con l'indice dichiarato illustrativo e non misurato.
- **Accelerazione: «Escludi dalla retta»**: ogni tappa si toglie dalla regressione log-log (l'intervallo della successiva si allunga) e la formula log₁₀ Δt = b log₁₀ t + a con R² è disegnata con KaTeX. Mostra che chi sceglie le tappe sceglie la retta (MAT_K4, dati e previsioni).
- Miniature e copertine catturate a mano dalle app in uso (`<meta name="miniatura" content="fissa">`); KaTeX con percorso relativo (`../assets/vendor/katex/`), che funziona anche quando `thumbnails.py` apre la pagina come `file://`.

## 2026-11-28 — Pagina 404: minigioco «Fuori dominio»

- **Il 404 diventa il gioco** (scelta del docente): numero e titolo in alto, la pista a tutta larghezza come primo schermo, poi battuta e link al sito. Motore in `sito/gioco404.js`, senza librerie oltre a KaTeX locale.
- **Meccanica dei giochi offline dei browser, grafica del sito**: corsa infinita, salto più alto tenendo premuto, ci si abbassa, velocità che cresce piano (6 → 13), ostacoli in volo da 250 punti, traguardo ogni 100 punti, record in `orfini_404_record`, nessuna ripartenza per 400 ms dopo lo scontro. Niente dinosauro, cactus o pterodattili: l'astromatemauta, le formule e un asse dei numeri come suolo sono nostri.
- **Formule solo del sito** (richiesta del docente): frazioni, percentuali, potenze, radicali, prodotti notevoli, equazioni e sistemi, retta, parabola, goniometria, logaritmi, Pitagora, φ, π, probabilità, insiemi. Niente integrali o sommatorie. Tre livelli che arrivano col punteggio; la larghezza massima di un ostacolo dipende dalla velocità, così è sempre saltabile.
- **Ostacoli come elementi DOM disegnati da KaTeX** (non testo su canvas): le formule restano formule vere e passano il criterio «formule sempre disegnate». Astromatemauta, stelle e suolo su canvas, colori letti da `sito/tema.css` (funziona nei due temi).
- Suono spento di partenza (pulsante per accenderlo); tasti Salta/Abbassati sugli schermi a tocco (`any-pointer: coarse`, LIM comprese); pausa con Esc, quando la scheda va in secondo piano o la finestra perde il fuoco; «Riduci effetti» ferma stelle e lampeggi.

## 2026-11-28 — Sistemi lineari rifatta, viste delle miniature, tre spiegazioni animate

- **Sistemi lineari, impaginazione** (richiesta del docente: troppi spazi vuoti, formule centrate): i passaggi sono un elenco numerato allineato a sinistra, una frase e una formula per passo, dall'alto; alla fine la verifica con P sostituito nelle due equazioni. Forma esplicita subito sotto i cursori, colonne più compatte, testi più grandi oltre 1600 px (LIM).
- **Intersezione in evidenza**: alone, proiezioni tratteggiate sugli assi, valori sugli assi ed etichetta P(x; y) (frazioni comprese), disegnati da un plugin del grafico. In «Prima indovina» i valori restano nascosti finché non si sceglie.
- **Nuovo sistema**: coefficienti tra −5 e 5, soluzione intera, da risolvere a mente (criterio del docente); il 15% parallele distinte, il 10% coincidenti.
- **Tavola pitagorica, vista di partenza** come quella scelta dal docente: dall'alto, dall'angolo del «×», numeri dritti sulle colonne; su schermo largo la scena si sposta a destra del pannello (`setViewOffset`). Miniature e copertine di Tavola, Accelerazione e Sistemi sono la pagina intera in 16:10.
- **Spiegazioni animate** (skill `spiegami`) per Tavola pitagorica 3D, Sistemi lineari e Proporzionalità: stesso motore dell'esempio MCD/mcm, ma font locali del sito (niente Google Fonts) e colori di ciascuna app. Le scene hanno gli id delle modalità: «Spiegami questo metodo» apre la scena del metodo scelto (`activeMethod`), «Spiegami questo legame» quella del legame (`lab.mode`). Test: `tests/spiegazioni_nuove.spec.js`.

- **Tavola: colonne contigue nel file di stampa** (richiesta del docente, 28/11): con il solco di 0,6 mm ogni colonna era un'isola e lo slicer stampava le pareti attorno a ciascuna, uno spreco di materiale e di tempo. Ora le colonne sono unite e tra l'una e l'altra c'è solo un leggero solco di 1 mm (largo 1 mm, profondo 1 mm sotto la cima della più bassa) che simula la separazione: a ogni strato la sezione è un'unica figura e le pareti seguono il contorno; le colonne si staccano solo nell'ultimo millimetro. Sul 10×10 i contorni da stampare passano da circa 570 m a 125 m. La vista 3D sullo schermo mantiene i solchi, che lì aiutano a contare.

- **Giochi: valori nuovi a ogni sessione, controllati da nerdamer** (richiesta del docente, 4/12): ogni partita genera numeri e polinomi nuovi e nessuna domanda si ripete nella stessa partita; dove la domanda è un'espressione algebrica la firma è la forma canonica di nerdamer (`expand`), così due polinomi uguali scritti in modo diverso o nati da parametri diversi contano come la stessa domanda (Math Underground, Math Pool, Scomposizioni e parabola). Nei giochi sui numeri la firma è l'elenco ordinato dei numeri. Quando un livello facile ha meno casi di due partite, si evitano almeno la partita in corso e la precedente.
- **Tema chiaro della serie Arcade Challenge**: la pagina si capovolge con `tema-spiegazione.js` in modo `data-radice="html"` (filtro sulla radice, che non sposta gli elementi `position: fixed`), come le spiegazioni: carta lilla, inchiostro viola, emoji, immagini e spiegazione incorporata dritte. Ridisegnare a mano tre giochi da 2500 righe di stile avrebbe rischiato regressioni nel gioco.
- **Niente tema chiaro dove il buio è il contesto** (indicazione del docente, 4/12: «sii elastico e contestualizza»): AstroMath (volo nel cielo notturno) e Tetracubi 3D (scena di gioco 3D) restano solo scure; il Pen Plotter ha già il suo «chiaro» dove conta, l'anteprima «Tratto nero su fondo bianco» che simula il foglio. Il tema chiaro si aggiunge dove serve alla lettura (schede, laboratori, giochi di testo), non per uniformità. Tetracubi passa al nero AMOLED (richiesta del docente): fondo, nebbia e piano neri, pannelli grigio neutro, linee del pozzo grigie invece che bluastre; restano l'azzurro d'accento, i colori dei pezzi e le schede PDF su carta.
- **Arcade Challenge, pannello di gioco fermo** (4/12): su computer il pannello ha altezza fissa fino al fondo dello schermo e gli aiuti scorrono nel riquadro del testo; il pulsante Aiuto ha misura fissa (l'etichetta cambia a ogni aiuto). Nelle scomposizioni anche sul telefono il testo ha altezza fissa, le risposte a colonna riservano il posto per la quarta e la scheda di spiegazione ha sempre la stessa altezza. Test `tests/stabilita_app.spec.js`.

## 2026-12-05 — App sul telefono, costellazione fluida in tema chiaro, accenti per tipo di app

- **Sul telefono la scena resta in vista** (richiesta del docente: «troppo testo, devo scorrere continuamente per capire cosa succede»): nelle app del kit grafico, diagramma o esito salgono in cima e restano fermi sotto la testata (`.ok-scena`), comandi e testi scorrono sotto; le spiegazioni lunghe sono richiudibili (`details.ok-piega`, chiuse sul telefono). Solo impaginazione: calcoli, correzioni e dati salvati invariati. Test `tests/stabilita_app.spec.js` e `tests/tema_app.spec.js`.
- **Costellazione lenta in tema chiaro sui telefoni**: la cupola di stelle d'inchiostro era disegnata con il metodo di fusione `multiply`, che sulle GPU dei telefoni costa una copia della tela a ogni stella; ora `source-over` (differenza media 0,2/255, invisibile). Il tema scuro usava già `lighter`, economico. `?prova` mostra i fotogrammi al secondo per misurarlo sul dispositivo.
- **Accenti per tipo di app invece del solo giallo** (scelta del docente: «per tipo di app»; vincolo: «i colori devono continuare ad avere un valore semantico utile all'orientamento nelle sezioni»): laboratorio, esercizio e gioco hanno tre tinte della famiglia fredda della sezione Attività (ciano, azzurro, lilla chiaro), distinte tra loro e lontane dai colori delle altre sezioni (verde Allenati, ambra Archivio, rosa Journal). Una prima proposta per area (corallo, verde acqua, ambra) è stata scartata: il verde acqua si confondeva con «giusto» e l'ambra con l'Archivio. Il lilla del gioco è pastello e non è una palette viola da template (`tools/anti_slop.mjs` passa). Dettagli e valori in `DESIGN.md`.
- **Miniature e schermate del Journal ricatturate** in tema scuro con i nuovi accenti (11 miniature; note su Insiemi, Logic Lab, Fractions Lab).
- **Insiemi, pillole che non si coprono**: nelle lunette strette le etichette lunghe (scenario Animali) si sovrapponevano anche su master; un secondo giro di posizionamento accetta che un angolo sporga dalla zona.

## 2026-12-05 — Miniature nel tema della pagina

- **Miniatura chiara accanto a quella scura** (richiesta del docente): `x.chiaro.webp` per le 41 app che hanno un tema chiaro; nell'elenco della home si vede quella del tema in uso e cambia con il pulsante del tema, scaricando solo quella che serve. L'URL della miniatura scura non cambia.
- **Le app solo scure restano scure** anche nel tema chiaro (AstroMath, Tetracubi, Math Bubble, la bicicletta…): una miniatura chiara mostrerebbe una cosa che non esiste. `thumbnails.py` scarta da solo una cattura «chiara» che resta scura.
- **Copertine del Journal sempre scure**: sono fotografie di un momento di gioco e la regola `COVER_MAX_LUMA` resta.
- Miniature fisse (momento di gioco scelto a mano) rifatte con `tools/miniature_fisse.cjs`, una ricetta per app, in tutti e due i temi.

## 2026-12-05 — Tavola in scala logaritmica e Tartaglia 3D

- **La scala logaritmica entra nella Tavola pitagorica 3D** invece di restare un'app a parte (l'app caricata dal docente è conservata fra le bozze): stesso modello, due scale; in logaritmica ogni colonna è la somma delle due colonne di bordo, come un regolo. La stampa segue la scala scelta.
- **Tartaglia 3D è un'app nuova** (`tartaglia_3d.html`, richiesta del docente: interattiva, «massima coerenza con il resto del sito»): sul kit delle app (tipo laboratorio), con il motore 3D, la stampa (stampanti, Adatta al piatto, solido unico chiuso con solchi) e la scala logaritmica della Tavola. Non è una modalità della Tavola né dell'Esploratore numerico: il triangolo si esplora in modo diverso dal quadrato e i comandi della Tavola sono già molti.
- Cinque percorsi, uno per regolarità: la regola della somma, righe e binomio ($2^n$), mazza da hockey, Fibonacci sulle diagonali, pari e dispari (Sierpiński; in stampa le colonne multiple restano alla base). Le colonne del percorso hanno un contorno sempre visibile, così si seguono anche dietro le colonne più alte; la punta sta in fondo, come sul foglio, per non capovolgere «sopra» e «sotto».
- In scala lineare la colonna più alta misura sempre 6 unità (i coefficienti crescono troppo per un'unità fissa); in logaritmica vale la stessa regola della Tavola, $0{,}2 + 2\log_{10}$.

## 2026-12-08 — Scomposizioni II: generatore condiviso polygen.js (fase 2)

Prompt del docente in sette fasi (Arcade «Scomposizioni II — Ruffini, MCD & mcm», Quest, spiegazioni, Journal). Dove il prompt contrastava con scelte già fissate del sito, il docente ha chiesto di seguire i principi del sito («rispettiamoli, fai tu»).
- **`polygen.js` sta in `allenamento/js/engine/`**, non in `/content/shared/`: `build.py` scorre tutto `content/` (una cartella di tipo sconosciuto finirebbe tra i media) e il service worker della Quest serve solo `/allenamento/`. Stesso schema di `trucchi.js`, fonte unica della Quest e di `calcolo-mentale.html`. L'Arcade lo importerà da lì (fase 3: il service worker del sito dovrà salvare anche i moduli della Quest importati dalle sue pagine).
- **Generazione a ritroso**: ogni esercizio nasce dai fattori irriducibili; aritmetica esatta propria sui polinomi interi in più lettere (veloce sui telefoni economici, sotto 1 ms a esercizio). Nerdamer controlla le risposte scritte e, nei test, le soluzioni.
- **Fasce di difficoltà in `difficolta.json`** (ritoccabili dal docente): coefficienti, radici, posto della radice tra i candidati di Ruffini, conti intermedi, passaggi, fattori, polinomi. Si scarta e si rigenera ciò che esce dalla fascia.
- **Spazio ≥ 100 000 esercizi per livello e fase**, stimato dalle collisioni su 10 000 semi: per arrivarci si è ampliata la varietà (lettere, esponenti, seconda lettera, forme del raccoglimento parziale), mai la fascia. I nuclei che per natura hanno pochi casi (x⁴ − b⁴, Ruffini senza raccoglimento nella fase 1 delle catene) escono più di rado; tecnica e tipo si scelgono una volta sola prima dei tentativi, così i casi con più scarti non diventano rari.
- **Catalogo degli errori E1–E8 del prompt più E0** («conto sbagliato»: resto non nullo, segno nel quoziente), che serviva per i distrattori di Ruffini. Ogni distrattore porta il suo codice e la sua spiegazione.
- **Somma e differenza di cubi solo nel livello 7 «Estremo»**: il controllo cerca anche le coppie nascoste, come (x − 1)(x² + x + 1).
- **Anti-ripetizione**: nessun doppione nella partita, nessun esercizio isomorfo (stesse scelte, lettere diverse) a meno di 5, ultimi 500 visti in `orfini_polygen_visti_v1` (con try/catch se il localStorage manca).
- **MCD e mcm a meno del segno**, coefficiente numerico positivo (MCD o mcm dei coefficienti); nella scelta multipla non compaiono mai due risposte opposte. Le risposte scritte si accettano in qualunque ordine e con i segni raccolti in altro modo; quelle incomplete hanno un messaggio che indica il fattore da scomporre ancora.
- Test: `cd allenamento && node tests/polygen.test.mjs --report` (anche dentro `npm test`), report in `tools/report_polygen.md`.

## 2026-12-08 — Scomposizioni II: l'Arcade (fase 3)

- **`arcade_challenge_scomposizioni_II.html`** (nome del file dato dal docente), nella serie Arcade: stesso aspetto, tema chiaro capovolto (`tema-spiegazione.js`), profilo, monete, classifica, Area Docente. Il nucleo comune nuovo (`content/apps/shared/arcade_core.js`: archivio, profilo, codice di verifica, suoni) lo usa solo questa Arcade: le altre non cambiano.
- **Otto livelli in tre fasi**: 1 con gli strumenti in vista, 2 strumenti chiusi che si aprono con 💡 Aiuto (10 🪙), 3 «a mente». Mostro finale ed Estremo hanno solo la fase a mente. Una fase si supera con 7 risposte giuste su 10, la fase a mente e le sfide con 8.
- **Niente timer** (criterio del sito e della Quest): la fase a mente premia, non punisce. Una risposta giusta senza aiuto vale il 20% in più, come il bonus «a mente» della Quest.
- **Niente tentativi a caso** (richiesta del docente provando l'Arcade: «scoraggiamo il fatto che lo studente vada per tentativi, non incoraggiamo la ludopatia né il tiro a caso»). Ogni domanda è una fila di passi, ognuno da scegliere fra quattro e poi **confermare**, come in AstroMath: il primo tocco seleziona soltanto.
  - **Ruffini guidato, in ogni fase**: prima l'elenco dei candidati (gli altri elenchi sono errori tipici: solo positivi, divisori del primo coefficiente, senza ±1); poi P(a) per i candidati in ordine, dal più piccolo, fino alla radice, con i valori sbagliati presi dagli errori di conto (segno delle potenze dispari, termine dimenticato, segno del termine noto); infine la scomposizione. È la ricerca sistematica del quaderno, non una scommessa fra quattro radici. Ogni P(a) provato resta sulla lavagna come gettone (rosso, verde per lo zero).
  - **Lo schema di Ruffini si compila a mano** (richiesta del docente: «valorizziamo lo schema di Ruffini, rendendolo interattivo, step by step»): trovata la radice, la tabella si riempie una casella alla volta e la casella da riempire lampeggia. In fase 1 un passo per ogni prodotto e uno per ogni somma, con il conto scritto (`1 · 2`, `1 + 4`); nelle fasi 2-3 un passo per colonna, che con l'Aiuto mostra il conto. Il resto 0 si accende in verde. Nelle catene Ruffini resta senza tabella (il fattore basta).
  - **Catene a passi**: in fase 1 la tecnica a ogni passaggio, con il risultato intermedio (e Ruffini guidato quando serve); in fase 2 i passi si aprono con l'Aiuto; in fase 3 solo il risultato.
  - Un passo sbagliato non toglie nulla (mai penalità), ma la domanda non vale punti né serie: si legge il perché, la traccia dei passaggi resta in vista, e si va avanti con «Avanti».
  - Perché i conti restino fattibili, il posto della radice fra i candidati (`posRadice`) ora arriva al massimo a 5 (livello 1, fase 2) e a 6 (fasi 3 e mostro) invece di 6–8.
- **Una schermata, niente scorrimento** (richiesta del docente: «evitiamo lo scroll verticale… solo info essenziali»): in gioco la pagina è alta quanto lo schermo, sul PC come sul telefono da 360×640. Consegna, testo, una *lavagna* che contiene tutto il lavoro (gettoni, tabella, passi fatti, avviso dell'errore, aiuto di una riga), la domanda del passo e le quattro risposte, sempre nello stesso punto in basso, sotto il pollice. Se la lavagna non basta scorre solo lei, verso l'ultimo passo, con la riga dell'Aiuto ferma in alto. Il pulsante «Torna al sito» è nascosto durante la partita (c'è ✕). Le formule lunghe si rimpiccioliscono per stare nella casella.
- **Senza tastiera**: tutto si sceglie toccando (i tasti 1–4 e Invio funzionano alla LIM). Ogni risposta sbagliata mostra la spiegazione del suo errore (E0–E8, «tecnica scambiata», «candidati di Ruffini»), e il resoconto di fine partita conta gli errori per tipo.
- **Ripasso rapido**: sei domande, una per livello dal richiamo alle frazioni algebriche (fase 2). Il percorso si apre fino al primo errore.
- **Codice di verifica** con la stessa ricetta delle altre Arcade (`OML_SC2|NOME|modo|livello.fase|punti|data`), verificato nell'Area Docente della pagina. Il seme è scritto nel resoconto ma non entra nel codice.
- **Indirizzo per la classe** `?lv=3&fase=3&seme=…`: apre il livello anche se non è sbloccato. Con il seme gli esercizi sono gli stessi per tutti, perché la memoria anti-ripetizione del dispositivo non entra in gioco.
- Nessuna libreria esterna: KaTeX dal sito, il generatore della Quest per esercizi e correzione (nerdamer non serve, non c'è risposta scritta).
- **Service worker del sito**: lascia alla Quest solo le sue *pagine*. I moduli di `/allenamento/` importati dalle pagine del sito (Arcade, AstroMath, Calcolo mentale) ora li salva lui, così queste pagine funzionano anche offline.
- Test: `npx playwright test tests/arcade_scomposizioni_II.spec.js`. Il test prova anche, su 390×844, 360×640 e 1366×768, che a ogni passo la pagina non scorra e le risposte restino ferme. Miniatura fissa: Ruffini in fase 1, a metà della tabella, con la casella successiva che lampeggia.

## 2026-12-08 — Scomposizioni II nella Quest (fase 4)

- **Dove**: la lezione *Scomposizioni* ha un quarto livello, «Ruffini e scomposizioni a catena»; la lezione nuova *MCD, mcm e frazioni algebriche* (`mcd-mcm-frazioni`, area Polinomi, dopo Scomposizioni) ha tre livelli: MCD e mcm a vista, prima scomponi (con il denominatore comune), frazioni algebriche (condizioni di esistenza, semplificazione, denominatore comune di equazioni e disequazioni). Il livello aggiunto in coda non tocca i progressi salvati: chi aveva le tre stelle le conserva e trova il quarto livello aperto.
- **Gli esercizi sono quelli di polygen.js**, come nell'Arcade: stessa casualità, stesse fasce, stessa memoria anti-ripetizione (`orfini_polygen_visti_v1`), stesso controllo delle risposte. Il ponte è `allenamento/activities/polinomi/polygen-passi.js`: sceglie solo *come* chiedere.
  - Nella Quest si **scrive**: scomposizioni, MCD, mcm, denominatore comune (corretti da `verificaScomposizione` / `verificaPolinomio` attraverso il nuovo campo `verify` delle domande `expr`), P(a) e la radice (numeri), le condizioni di esistenza (elenco di valori). Si **sceglie** solo dove la scelta è il contenuto: la tecnica da usare per prima e la frazione semplificata con le sue C.E., con i distrattori degli errori tipici.
  - Ruffini resta senza tentativi a caso: tre domande sullo stesso polinomio, prima un valore P(a) di un candidato, poi la *prima* radice provando i candidati in ordine, poi la scomposizione; la correzione mostra la tabella.
- **La fascia segue la classe del profilo** (`perClasse`): in 2ª quella con gli strumenti, in 3ª la media, in 4ª e 5ª quella «a mente», perché lì la lezione è il ripasso per lo studio di funzione e le equazioni fratte. Scomposizioni ora è consigliata in 2ª e 3ª, la lezione nuova dalla 2ª alla 5ª.
- **Rimandi al sito**: le attività possono avere `vedi: [{ label, url }]`, mostrato nella scheda dell'attività sotto «Sul sito» con lo stesso aspetto dei prerequisiti. Le due lezioni rimandano all'Arcade; le spiegazioni si aggiungeranno nella fase 5.
- polygen legge anche i segni consecutivi come «+ −10», che la Quest accettava già.
- Test: `npm test` in `allenamento/` (il test di correttezza usa `step.verify` quando c'è) e i test Playwright della Quest.

## 2026-12-08 — Scomposizioni II: le spiegazioni «Spiegami» (fase 5)

- **Tre pagine**, nella convenzione `*_spiegazione.html` accanto al gioco (`build.py` le ignora): `arcade_challenge_scomposizioni_II_ruffini_spiegazione.html` (teorema del resto, candidati con i due segni, prove in ordine, tabella passo per passo, scomposizione a catena), `…_mcd_mcm_spiegazione.html` (gli interi 12 e 18, la tabella degli esponenti con minimo e massimo, fattori opposti, coefficienti numerici, esercizio completo), `…_frazioni_spiegazione.html` (perché si semplificano solo i fattori, con la prova numerica dell'errore tipico; C.E. dal denominatore di partenza; semplificazione con i fattori barrati; denominatore comune).
- **Esempi da polygen.js**, lo stesso generatore di Arcade e Quest (`content/apps/shared/spiega_esempi.js`): la fascia è sempre la fase 1, si scartano solo gli esempi che non stanno sul palco. «🎲 Nuovo esempio» rigenera tutte le scene con un altro seme senza spostare il tempo; `?seme=` per la classe. I semi iniziali (Ruffini 1, MCD 142, frazioni 8) sono scelti perché mostrano tutto: tre candidati scartati prima della radice, un fattore scritto «al contrario», un addendo uguale sopra e sotto.
- **Formule disegnate con KaTeX locale, non su canvas**: il palco 1280×720 è fatto di pezzi HTML posizionati (`content/apps/shared/spiega_kit.js` + `.css`) e scalati insieme. Stesso contratto delle altre spiegazioni (`?embed=1`, `#scena`, Esc, `spiegazione-finita`, `?test` → `window.__spiegazione`), stesso tema chiaro capovolto. Il test del tema ora misura anche `.palco` quando non c'è un canvas.
- **Collegamenti**: nell'Arcade «▶ Spiegami» sulla mappa per i livelli 0–5 (richiamo e catene → scena della catena, Ruffini → tutta, MCD a vista → tutta, MCD completo → esercizio completo, frazioni → tutta); il mostro finale e l'Estremo no. Nella Quest la lezione Scomposizioni rimanda alla spiegazione di Ruffini, la lezione MCD, mcm e frazioni alle altre due. Ogni pagina rimanda all'Arcade e alla Quest.
- Corretto nella Quest (`polygen-passi.js`): la spiegazione di Ruffini elencava fra i candidati «non zero» anche la radice (`pos` conta da 1).
- Test: `npx playwright test tests/spiegazioni_scomposizioni_II.spec.js` (scene dal loro indirizzo, Nuovo esempio, formule, nessun pezzo fuori dal palco con più semi, pulsante Spiegami ed Esc nel gioco).

## 2026-12-08 — Scomposizioni II: errori di conto, lavagna in figura, codice docente

- **Un errore di conto non manda a monte l'esercizio** (richiesta del docente). Il passo sbagliato mostra subito il valore giusto e il perché, come prima: niente secondo tentativo, quindi tirare a caso non conviene. Se la risposta finale è giusta la domanda conta (stelle, colpo al mostro, ripasso) con il 25% di punti in meno per ogni passo sbagliato, al più la metà; la serie si azzera, niente bonus «a mente», una moneta invece di due. Foglio e barra di avanzamento in giallo («Giusto, con un passo da rivedere»). Risposta finale sbagliata: la domanda non conta, come prima.
- **La lavagna non è più vuota** (richiesta del docente: «riempirlo con la rappresentazione grafica della scomposizione»). Tessere: prima della scomposizione quelle dei termini (somma, con numero di termini e grado), dopo quelle dei fattori (prodotto); un colore per ogni fattore irriducibile, uguale in tutti i polinomi dell'esercizio; tratteggiate le tessere ancora da scomporre. Catene: una riga per passaggio, che cresce a ogni passo confermato. MCD, mcm e frazioni: i polinomi in riga e i fattori in colonna, una tessera per unità di esponente (sul telefono la potenza); con la soluzione la riga del MCD o del mcm, i fattori semplificati barrati, le C.E. La figura non anticipa la risposta: fase 1 subito, fase 2 con l'Aiuto (che ora porta solo la regola, i fattori sono in figura), fase 3 con la soluzione. MCD a vista: i fattori sono già nel testo, la griglia c'è sempre.
- **Codice docente** (richiesta del docente: «se voglio usarla io in classe devo poter sbloccare tutti i livelli»): nel Percorso, «Docente: apri tutti i livelli» con il codice `orfini` (maiuscole e spazi indifferenti) apre tutti i livelli e le fasi su quel dispositivo (`P.docente` nel profilo `mi_sc2_profile`), con «Richiudi». Le stelle si guadagnano sempre giocando. Il codice non è segreto (sta nella pagina): serve a non far saltare il percorso per distrazione, non a proteggere qualcosa. Non è scritto nella nota del Journal.
- Miniature: MCD e mcm a vista in fase 1 (seme 7), con le tessere incolonnate. La nota del Journal ha tre figure nuove (catena, mcm, frazione).

## 2026-12-10 — Laboratorio TPMS nel sito: stampante, materiale e misure del pezzo

- **App consegnata dal docente** (`Laboratorio TPMS.html`, mai pubblicata): rinominata `content/apps/laboratorio_tpms.html` prima del primo commit, quindi nessun URL rotto. Serve a «far vedere qualcosa di bello e affascinante» (parole del docente), non come argomento di studio: proposta a tutte le classi, nessun allenamento collegato. Calcoli, shader, elementi finiti e reticolo isostatico non sono cambiati.
- **Messa a norma**: via Google Fonts (font del kit), via i residui da artifact (`claude:search`, salvataggio `claude.use('downloads')`). Kit delle app con testata, tema `orfini_theme`, accento «laboratorio» (il rosso del pulsante principale non reggeva il contrasto AA). Vista 3D sempre scura nei due temi, come un banco di prova; sul telefono resta ferma sotto la testata (`.ok-scena`). Stato in `orfini_tpms_v1`; le chiavi della prima versione (`tpmsLab.v2`, `tpmsLab.v1`) si leggono ancora.
- **Stampante come nelle altre app con stampa 3D** (richiesta del docente): stessa tabella di Tavola pitagorica 3D, Tartaglia 3D, Tetracubi 3D e FullControl Studio (A1 mini 180, A1 256, P2S 238 × 256), scritta nella pagina, senza un modulo condiviso. Ingombro sempre in vista con «entra / non entra»; se non entra, 3MF e STL sono spenti, come nella Tavola. «Adatta al piatto» lascia 5 mm per lato.
- **Misure del pezzo stampato**, due strade (approvate dal docente): «Rigenera» (predefinita) ridimensiona davvero il modello (R in A, ogni elemento in B, fori e raccordi compresi) e lascia cella e pareti in mm; «Scala tutto» è un fattore k applicato solo all'esportazione, come la scala di Bambu Studio. Passando da Scala tutto a Rigenera la misura stampata resta e k entra nel modello. Le tre misure cambiano insieme (proporzioni bloccate): sui poliedri una scala diversa per asse deformerebbe il solido. L'ingombro in A viene dalle equazioni dei solidi (multipli di R), in B da `domainBox()`; nell'esportazione la superficie estratta, che sta circa mezzo voxel dentro, si riporta alla misura scritta se lo scarto è entro il 3 %.
- **Materiale** (PLA, PETG, TPU 95A, ABS, ASA): massa e metri di filo stimati dal volume pieno; parete minima 0,8 mm (1,2 per il TPU) con l'ugello da 0,4; ABS e ASA sconsigliati sulle A1 aperte; TPU dalla bobina esterna. PLA, PETG e ABS impostano anche il materiale dell'analisi strutturale.
- **Avvisi di stampabilità**: pareti sotto il minimo, voxel della griglia più grossi di 2/3 della parete (con la risoluzione che basta), solidi senza faccia d'appoggio. Nuova risoluzione 256³ per i pezzi grandi, solo computer.
- **3MF** con l'oggetto al centro del piatto della stampante scelta (trasformazione dell'elemento di `build`), base a quota zero, XML scritto a pezzi per le mesh da milioni di triangoli, stesso ZIP della Tavola. Nome del file: reticolo, solido, misure, stampante, materiale.
- WebGPU in headless arriva con Vulkan (`--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=vulkan`): così girano il test con l'esportazione vera e la miniatura fissa (`gpu: true` in `tools/miniature_fisse.cjs`). Scheda A4 con la figura `tpms_scala` (Rigenera contro Scala tutto, volumi per k³).
- Test: `npx playwright test tests/laboratorio_tpms.spec.js`.

## 2026-12-10 — Esponenziali e scale logaritmiche: un'app per le lezioni, accanto all'Esploratore

- **Origine**: bozza Gemini consegnata dal docente per una serie di lezioni («così mi fa schifo»). Rifatta da capo sul kit (tipo laboratorio), con lo stesso argomento: cinque tappe (esponente reale, righello, decade, tre carte, sfida «che legge è?»), indirizzo `?tappa=` e `?seme=` per la classe.
- **Strada A, scelta del docente**: l'app nuova non si fonde con `scale_logaritmiche.html`. L'Esploratore lavora su dati veri e rumorosi con R²; le tappe spiegano il perché con punti esatti e numeri da fare a mente. Le due si rimandano a vicenda (in fondo alla sfida verso i dati veri; dall'Esploratore alle tappe, da Moore al righello e da Kleiber alle tre carte); nell'app vecchia solo collegamenti, nessun calcolo toccato.
- **Nomi delle carte**: prima l'asse x, poi l'asse y (Lin-Log = x lineare, y logaritmico), come nell'Esploratore; la convenzione è scritta nel «Perché» delle tre carte.
- **Spiegazione «Perché cambia forma»** (richiesta del docente): la funzione resta la stessa, cambia il righello degli assi. Nell'animazione l'asse passa in modo continuo da lineare a logaritmico e i salti fra punti vicini (×2, ×4, +2) diventano uguali o si accorciano: l'esponenziale si raddrizza in Lin-Log, la potenza solo quando anche x è logaritmico, la retta si piega. Pulsante in testata e, nelle tappe, la scena adatta (righello e decade → righello; tre carte → la famiglia scelta; sfida → riepilogo).
- Test: `npx playwright test tests/esponenziali_scale_log.spec.js tests/spiegazioni_nuove.spec.js`.

## 2026-12-10 — Colab e GPU T4: ricette in `tools/colab/`, ciclo automatizzato da `invia.sh`

- **Origine**: la CLI di Colab era già documentata in `CLAUDE.md` per le «missioni difficili», ma l'uso era ad hoc. La disponibilità di GPU T4 (o superiore) diventa una risorsa di progetto: ricette riutilizzabili, ciclo automatico, regole scritte. Solo strato docente/agent: il sito resta statico e local-first, nessun notebook studentesco (eventuale eccezione da decidere in una nuova voce).
- **Ciclo**: `bash tools/colab/invia.sh --gpu T4 RICETTA [ARG...]` fa new → upload → exec → download → stop, con `trap EXIT` che ferma la sessione anche in caso di errore. I risultati tornano in `colab_uscita/` (ignorata da Git) e entrano nel sito solo dopo i consueti test.
- **Fatto verificato**: `colab run` non scarica i file di output (solo stdout/stderr, provato su VM reale il 2026-12-10); per questo le ricette passano da `upload`/`download` espliciti e `exec --env` per argomenti e percorsi.
- **Ricette**: `fumo.py` (verifica catena su CPU, nessun consumo), `render_manim.py`, `mesh_risoluzione.py` (TPMS → STL), `addestra_modello.py` (PyTorch, semi fissi), `simulazione_gpu.py` (CuPy + kernel CUDA). `comune.py` porta le convenzioni (argomenti in `ORFINI_ARGS`, output in `/content/uscita/`, zip finale).
- **Vincoli**: niente repository intero sulla VM, mai `.env`/chiavi/esiti della Quest; acceleratori a pagamento solo con permesso del docente; semi deterministici in ogni simulazione.
- Guida: `docs/COLAB_GPU.md`. Comandi: `npm run colab:stato|stop|fumo|manim|mesh|addestra|simulazione`.

## 2026-12-10 — Colab ottimizzato: CPU dove la GPU non serve, mesh stampabili, freni ai costi

- **Richiesta del docente**: «ottimizzala». Rivista l'integrazione Colab del giorno stesso, misurando in locale.
- **Costi**: `invia.sh` parte su CPU se non si chiede altro; L4, G4, H100 e A100 solo con `--si-paga` (il permesso del docente); `exec` ha un limite di inattività (1800 s) e il lavoro un tetto (120 min), così una ricetta bloccata non consuma unità all'infinito. Rifiuta di caricare `.env`, chiavi e esiti della Quest.
- **Prova locale**: `--locale` (`npm run colab:prova`) esegue la ricetta sul portatile in una cartella temporanea, al più 4 processi: si paga la VM solo per una ricetta che funziona.
- **Manim su CPU**: il renderer Cairo e ffmpeg non usano la GPU. La ricetta installa i pacchetti di sistema (TeX solo se la scena usa `MathTex`/`Tex`), i font caricati, rende più scene in parallelo, scarica solo i video finali e un provino a 12 fotogrammi per scena.
- **Mesh TPMS stampabile**: prima usciva una cella sola, in unità astratte, come superficie aperta di spessore zero. Ora gyroid, diamond, Schwarz P e Neovius in foglio (parete in mm, il campo diviso per il gradiente approssima la distanza) o rete, dentro un cubo di lato e celle scelti, chiusa (ogni spigolo in due facce, controllato in numpy), con volume e massa in PLA. Marching cubes a strati in parallelo (memoria limitata, cuciture esatte in indici di griglia); STL binario scritto da numpy. Su CPU: il lavoro vero non è della GPU.
- **Senza reinstallazioni**: `pip()` installa solo ciò che manca (su Colab torch e cupy ci sono già, con la CUDA giusta). Addestramento con i dati in GPU, senza `.item()` a ogni passo; tempi della simulazione con la sincronizzazione della GPU. Zip senza ricomprimere video e immagini.


## 2026-12-16 — Temi e grafica uniformi: chi resta scuro, chi passa al kit

- **Restano solo scure, per scelta del docente** (16/12, «hanno senso così come sono»): Il filo di Dedalo, La bicicletta poligonale e la catenaria, Le fasi della Luna. Si aggiungono ad AstroMath, Tetracubi 3D e Pen Plotter (4/12). Non aggiungere il tema chiaro a queste app.
- **Le altre app ancora fuori dal kit** passano a `app-kit.css`/`app-kit.js` con tema chiaro e nero AMOLED, a una a una, senza toccare calcoli, regole di gioco, chiavi salvate e URL. Obiettivo: esperienza, interfaccia e coerenza visiva uguali in tutto il sito.

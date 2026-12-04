# Piano di revisione del sito (dicembre 2026)

Fonte: nota del docente `note/2D0.md`. Regola guida: **non distruttivo**. Ogni passo è un ramo, un gruppo piccolo di app, test prima e dopo, URL invariati.

## Stato di partenza (censimento del 3/12/2026)

- 49 app in `content/apps/` (escluse le spiegazioni). **42 senza tema chiaro.**
- 35 caricano `content/assets/js/orfini-shared.js`, che **impone il tema scuro** ("Policy: Always Dark") e inietta un proprio pulsante di ritorno: è la causa principale della disomogeneità.
- 22 usano Tailwind da CDN con colori scritti a mano: per loro il tema chiaro non si ottiene con una variabile.
- Le app recenti (Proporzionalità, Sistemi lineari, Il Polinomio Ignoto) seguono già lo schema giusto: variabili CSS, `orfini_theme`, `theme-toggle.js`, testata «← Laboratori», nero AMOLED.

## Traccia A: kit comune delle app (base di tutto il resto)

Fatto il 3/12/2026 (prime app: Memory delle scomposizioni, Il Polinomio Ignoto).

- `content/assets/kit/app-kit.css`: variabili AMOLED e chiare con i nomi già usati dalle app recenti (`--bg`, `--surface`, `--text`, `--accento`, `--si`, `--no`, `--t1…--t8` per i gruppi), testata `.ok-testata`, pulsanti `.ok-btn`, scelta a segmenti, finestre `.ok-finestra`, avvisi, riduzione degli effetti.
- `content/assets/kit/app-kit.js`: script classico nella `<head>` senza `defer` (tema prima del primo disegno), pulsante tema `<button data-ok-tema>`, evento `ok:tema`; aiuti in `window.OK`: `kt`, `conFormule`, `adatta` (formula alla misura più grande che entra), `avviso`, `suono` (spenti finché non si accendono, chiave `orfini_suoni`), `coriandoli`, `mulberry32`.
- `tests/tema_app.spec.js` trova da solo le app che caricano il kit e misura il contrasto WCAG AA di ogni testo visibile nei due temi (verificato che boccia un grigio su nero).
- Migrare un'app: togliere `theme-toggle.js`/`orfini-shared.js`, le variabili e lo stile del pulsante tema; caricare il kit; usare `ok-testata` e `data-ok-tema`. `orfini-shared.js` resta finché un'app lo usa.

## Traccia B: costellazione in tema chiaro (punto 3) — fatto il 3/12/2026

In tema chiaro la nebulosa è un disegno **a grafite su carta** (`sito/costellazione.js`, funzioni `dipingiCarta`, `dipingiOmbre`, `dipingiOrbite`; stile in fondo a `sito/costellazione.css`):
- foglio color carta con lo **stesso cielo stellato del tema scuro a colori capovolti** (stelle d'inchiostro, nubi di grafite, stessa parallasse, scintillio e sfocatura: richiesta del docente, «le stelle devono vedersi»);
- parole in grafite, figlie un tono più chiaro, forme vuote; la profondità è prospettiva aerea (davanti nero, in fondo grigio);
- ogni parola proietta un'ombra morbida, più larga e spostata quanto più è vicina: sembra sollevata dal foglio; la parola puntata o scelta sale su un cartellino bianco con una molla;
- rami **sempre in scala di grigi** (anche quelli della parola puntata: più scuri e spessi, non colorati), raggi del Sole a puntini, perle come gocce d'inchiostro, due orbite che respirano attorno a Matematica;
- parole in penombra con la stessa luce del tema scuro (si leggono in grigio);
- colore solo per Matematica, le sezioni, la parola puntata/scelta, le trovate dalla ricerca, la forma delle visitate.
Il tema scuro è invariato. Costo di disegno misurato: ~1 ms per fotogramma (scuro ~1,4 ms). Test: `tests/costellazione.spec.js`, «tema chiaro: grafite su carta…».

## Spiegazioni, Journal e pagine: nero AMOLED e tema chiaro (3/12/2026)

- **Spiegazioni animate**: le 11 nate solo scure caricano `content/assets/kit/tema-spiegazione.js` (nella `<head>`, prima dello stile). Nel tema chiaro la pagina si capovolge (`invert(.96) hue-rotate(180deg)`): nero → carta, ogni colore tiene la tinta. Emoji e immagini si raddrizzano, anche quelle disegnate sulla tela (`fillText` a pezzi). Le 4 con un tema chiaro fatto a mano (φ, parabola, disequazioni, Snake) restano così. Fondi scuri portati a nero (Sistemi, Tavola, Snake); la serie Arcade tiene il viola del gioco. Test: `tests/spiegazioni_tema.spec.js` (pixel veri di pagina e tela).
- **Journal e pagine con `index.css`**: `--bg-dark` è nero (#000); nel chiaro link del piè di pagina e «Personalizza» dei cookie portati sopra 4,5:1 (26 pagine del Journal senza errori di contrasto nei due temi).
- **Sistemi lineari**: scuro nero AMOLED, accenti del chiaro scuriti per il contrasto, punto P disegnato sopra le rette (`order` dei dataset Chart.js).

## Traccia C: revisione delle app vecchie (punto 1)

Una revisione = migrazione al kit e tema chiaro, logica controllata da script (calcoli, casualità coerente, nessuna domanda irrisolvibile), testi senza LaTeX in chiaro, LIM e telefono. A lotti di 3-4 app vicine per argomento:

| Lotto | App | Perché prima |
|---|---|---|
| 1. Polinomi | ~~`cards_polinomi_memory004`~~ (fatto 3/12: Terzine con rettangolo delle aree, errori spiegati con lo sviluppo, combo, Raddoppio senza perdite), ~~`polinomi_challenge_v2_pro`~~ (fatto 3/12: kit e due temi, verifica della scomposizione completa con errore spiegato, lato «x − a» come lunghezza vera nel solido, niente accesso obbligatorio, suggerimento del metodo, tastierino, seme; test `tests/sfida3d.spec.js`), ~~`operazioni_polinomi_graph`~~ (fatto 3/12: aritmetica esatta con frazioni al posto di `nerdamer.simplify`, che sbagliava le frazioni; C.E. esatte anche con radici doppie e irrazionali; buchi e asintoti nel grafico; termini simili, prodotto termine per termine, quoziente e resto; Casuale; test `tests/operazioni_polinomi.spec.js`), ~~`visualizzatore polinomi 2d 3d 001`~~ (fatto 3/12: tessere algebriche sul kit, AMOLED e chiaro; scomposizione su interi verificata, con il motivo quando le tessere non formano il rettangolo (irriducibile, termine negativo); pezzi = coefficienti con legenda; cubo x³ nello spigolo in vista; vista esplosa; STL controllato; test `tests/tessere_algebriche.spec.js`), ~~`scomp_3d_grafica_002`~~ (fatto 3/12: AlgebraLab sul kit, AMOLED e chiaro, niente Tailwind né importmap; cursori legati davvero ai parametri e riportati nei limiti; legenda con il numero dei pezzi; conto sui numeri; somma per differenza con la striscia che si sposta; somma di cubi dentro (a+b)³ meno i blocchi misti; etichette 3D solo sui blocchi in vista; test `tests/algebralab.spec.js`) | si collegano al Polinomio Ignoto; il Memory ha difetti noti (pulsante sopra il titolo, «fattorizzazione corretta» per un irriducibile, timer) |
| 2. Numeri | ~~`fractions_lab_001`~~ (fatto 4/12: kit senza React né Tailwind; segno sempre al numeratore, denominatore 0, 0⁰ e divisione per 0 spiegati; equivalenza anche nella sottrazione, semplificazione in croce, prodotto come area, torte sul denominatore comune e al massimo 6; retta con tacche adattate; decimale periodico e numero misto; Casuale; test `tests/frazioni_lab.spec.js`; nota del Journal e immagini aggiornate), ~~`percentuali_001`~~ (fatto 4/12: kit senza React né Tailwind; tre laboratori, percentuale di, sconto e aumento con il moltiplicatore, che percentuale è, su griglia da cento e barra; allenamento di 8 domande a mente senza tempo, aiuto, errore tipico riconosciuto, spiegazione dopo due tentativi, nessuna penalità, prima numeri a virgola mobile sbagliati; test `tests/percentuali.spec.js`), ~~`memory_1el_numeri_004`~~ (fatto 4/12: kit senza Tailwind; mazzi con risultati sempre diversi e una sola trappola, carte conto e risultato distinte, coppia sbagliata spiegata con la regola; «A tempo» diventa «Prima guarda» senza timer; l'aiuto memoria non toglie più punti ed è segnato in classifica; chiavi `mm_*` invariate; test `tests/memory_numeri.spec.js`), ~~`card_frazioni_algebriche_005`~~ (fatto 4/12: C.E. Match sul kit senza React né Tailwind; ogni condizione nasce dalle radici del denominatore, mai due condizioni uguali nello stesso mazzo (prima 1/(x−3) e 1/(x−3)² davano due «x ≠ 3» e una coppia giusta poteva risultare sbagliata), una sola trappola; coppia sbagliata spiegata con la scomposizione, senza dare la risposta; ripasso delle sei famiglie; Raddoppio facoltativo senza perdite come nel Memory dei polinomi; chiavi `ce_*` invariate; test `tests/ce_match.spec.js`) | classe prima, uso frequente, Tailwind + scuro forzato |
| 3. Funzioni | ~~`functions_lab_008`~~ (fatto 4/12: è solo la cornice di FuncLab, che vive su Google AI Studio; testata del kit, tema chiaro, niente indaco, niente pulsante «casa» sovrapposto; consenso e caricamento invariati), ~~`gioco_sin_cos_01`~~ (fatto 4/12: GonioMatch sul kit senza React né Tailwind, AMOLED e chiaro (prima solo chiaro forzato); ogni carta nasce da funzione e angolo e il valore esatto è calcolato e controllato anche con Math.sin; coppia trovata con la circonferenza, l'angolo e la riduzione al primo quadrante; coppia sbagliata con il metodo, non la risposta; trappole spiegate; Raddoppio senza perdite (prima dimezzava); «−1,5» con la virgola; chiavi `gm_*` invariate; test `tests/goniomatch.spec.js`), ~~`corrente_4el_sincos`~~ (fatto 4/12: kit senza Tailwind né p5; prima 100 rad/s erano dati per «f ≈ 50 Hz» e l'onda scorreva col segno opposto al fasore: ora 314 rad/s = 50 Hz e la proiezione della punta disegna l'onda (fasori e oscilloscopio sulla stessa scala); ampiezza della corrente regolabile, sfasamento in gradi, i(t), valori efficaci, periodo, cos φ e potenza media; potenza istantanea col segno; passo a passo, rete di casa; moto rallentato 50 volte e dichiarato; test `tests/corrente_ca.spec.js`), ~~`scale_logaritmiche`~~ (fatto 4/12: kit senza Tailwind, Chart.js nei due temi; nella Sfida pendenza, tasso ed esponente cambiavano a ogni punto e nessuna scala raddrizzava i dati: ora un parametro per campione, e il campione si tiene solo se è in retta in una sola scala (R² ≥ 0,97, le altre ≤ 0,93; la retta scende quasi a zero o parte poco sopra, altrimenti sembrerebbe dritta anche in Log-Log); esito con gli R² delle quattro scale; retta dei minimi quadrati riletta come legge (tempo di raddoppio, esponente); avviso quando R² è alto per un solo punto lontano (Kleiber in Lin-Lin); tacche logaritmiche 1-2-5; testi riscritti senza enfasi, decibel spiegati; sul telefono assi e grafico prima dei testi; test `tests/scale_log.spec.js`) | grafici da leggere anche in chiaro sulla LIM |
| 4. Giochi | `math_pool_retta_pianocartesiano`, `math_underground003_4el`, `MCD_mcm_1el_001`, `arcade_challenge_*` | serie Arcade: un tema chiaro comune alla serie |
| 5. Esplorazioni | `albero_pitagorico_3d_gemini_001`, `attrattori_001_dec25`, `random_walk`, `sketch_to_pattern_gemini_005`, `mercatore_correzione_001_gemini_worksproperly`, `tavola_tart_canva0003`, `fibonacci_anim`, `phi_is_irrational_01` | più visive che didattiche: prima il tema, poi la logica |
| 6. Ultime | `insiemi004`, `logica_booleana`, `esaustione_01`, `voto_cosapevole.2.5`, `pen_plotter__23v2_8K`, `astromath`, `tetracubi_3d` | già curate: solo kit e tema chiaro |

## Traccia D: omogeneizzare UI/UX (punto 4)

Le stesse regole per ogni app, verificate dai test e non a occhio: testata e ritorno uguali; tab numerate come Proporzionalità (Laboratorio / Casi o Spiegazione / Allenati); pulsante **Casuale** che crea sempre un problema coerente; feedback immediato senza penalità e senza timer; misure minime dei bersagli 40 px; formule KaTeX locali; `?test` per i test. Il criterio entra in `docs/REGOLE_AGENTI.md` quando il kit esiste.

## Traccia E: Il Polinomio Ignoto (gioco nuovo)

Gioco a domande sì/no: tra 12, 16 o 24 polinomi uno è il colpevole. File `content/apps/polinomio_ignoto.html` + `polinomio_ignoto_js/`; test `tests/polinomio_ignoto.spec.js`.

- [x] **Fase 1, motore**: famiglie di sospetti costruite dai fattori (raccoglimento totale, differenza di quadrati, quadrato di binomio, trinomio somma e prodotto, raccoglimento parziale, irriducibili e «falsi quadrati», due metodi in fila, due lettere); validatore: scomposizione vera e completa, raccoglimento totale massimo, carte a due a due distinguibili, una sola confessione giusta. 4500 tabelloni senza errori.
- [x] **Fase 2, partita**: tre livelli, domande «a colpo d'occhio», «scomponi e guarda» e «(x − 3) è un fattore?»; lo studente scagiona toccando le carte e il gioco non accetta scagionati sbagliati (spiega perché); domanda a vuoto segnalata; Lente; accusa; confessione con distrattori tipici (segno, doppio prodotto, scomposizione non finita, «non si scompone»); rettangolo delle aree come prova; minimo teorico ⌈log₂ n⌉; album con soprannomi; Caso del giorno con seme comune; tema chiaro.
- [ ] **Fase 3, tessere**: le tessere algebriche (p5.js o SVG) sulle carte, da comporre in rettangolo per «provare» un sospetto.
- [ ] **Fase 4, duello**: contro il computer (anche lui ha un colpevole e fa domande; lo studente deve rispondere bene sul proprio polinomio) e squadre alla LIM.
- [ ] **Fase 5, telefono**: pannello delle domande come foglio dal basso, per non scorrere fra carte e domande.
- [ ] **Fase 6, sito**: Spiegami animato, nota del Journal, allenamento collegato nella Quest.

## Ordine proposto

1. ~~A (kit) e prima app migrata: il Memory dei polinomi.~~ 2. ~~B (costellazione chiara).~~ 3. Lotti C1 → C6, uno per volta. 4. Fasi 3-6 del Polinomio Ignoto intercalate ai lotti. Il punto 5 della nota è vuoto: da completare.

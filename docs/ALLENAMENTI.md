# Allenamenti di ogni attività

Il link "Allenati" di ogni app (catalogo, Journal, Mappa) viene da `<meta name="allenamento" content="id1, id2">`
nell'app: scelte approvate dal docente il 31 ottobre 2026. `nessuno` vuol dire che nessuna lezione della Quest
c'entra davvero (meglio nessun link che un link sbagliato). Senza il meta, il build li deduce dai codici MAT,
ma il controllo dei metadati lo segnala.

Per cambiarli: modificare il meta nell'app e rilanciare il build. Gli id delle lezioni sono in `allenamento/catalogo.json`.
Questa tabella è un promemoria rigenerabile, non la fonte.

| Attività | File | Allenamenti | Meta nell'app |
|---|---|---|---|
| $\pi$ is irrational: perché π non è una frazione | `pi_is_irrational.html` | Radicali, Frazioni | `radicali, frazioni` |
| $\sqrt{2}$ is irrational: la diagonale incommensurabile | `sqrt2_is_irrational.html` | Il teorema di Pitagora, Radicali | `pitagora, radicali` |
| Albero di Pitagora: Frattali 3D | `albero_pitagorico_3d_gemini_001.html` | Il teorema di Pitagora, Aree e perimetri | `pitagora, aree-perimetri` |
| AlgebraLab 3D: Scomposizione di polinomi attraverso prodotti notevoli e trinomio speciale | `scomp_3d_grafica_002.html` | Prodotti notevoli, Scomposizioni | `prodotti-notevoli, scomposizioni` |
| Arcade Challenge: MCM & MCD | `MCD_mcm_1el_001.html` | Frazioni, Dividi e sposta | `frazioni, calcolo-dividi-e-sposta` |
| Arcade Challenge: Scomposizioni & Parabola | `arcade_challenge_scomposizioni_parabola.html` | Prodotti notevoli, Scomposizioni, La parabola | `prodotti-notevoli, scomposizioni, parabola` |
| Arcade Challenge: Unità di misura | `arcade_challenge_unita_di_misura.html` | Notazione scientifica, Solidi e volumi, Proporzioni | `notazione-scientifica, solidi, proporzioni` |
| C.E. Match | `card_frazioni_algebriche_005.html` | Scomposizioni, Prodotti notevoli | `scomposizioni, prodotti-notevoli` |
| Caccia all'Errore: Memory su Operazioni in Z | `memory_1el_numeri_004.html` | Numeri relativi, Proprietà delle potenze | `numeri-relativi, potenze` |
| Challenge: Scomposizione di Polinomi (PRO) | `polinomi_challenge_v2_pro.html` | Scomposizioni, Prodotti notevoli, Monomi e polinomi | `scomposizioni, prodotti-notevoli, monomi` |
| Chaos Lab: Sistemi Dinamici | `attrattori_001_dec25.html` | nessuno | `nessuno` |
| Cinematismi 3D: ruota quadrata, Reuleaux e Cardano | `ruota_quadrata_cinematismi.html` | Goniometria, Esponenziali, Proporzioni, Il teorema di Pitagora, Solidi e volumi | `goniometria, esponenziali, proporzioni, pitagora, solidi` |
| Esploratore di Scale Logaritmiche | `scale_logaritmiche.html` | Logaritmi, Esponenziali, Notazione scientifica | `logaritmi, esponenziali, notazione-scientifica` |
| Esploratore Grafico: Operazioni con i Polinomi | `operazioni_polinomi_graph.html` | Monomi e polinomi, Prodotti notevoli | `monomi, prodotti-notevoli` |
| Esploratore Numerico: Pitagora & Tartaglia | `tavola_tart_canva0003.html` | Il triangolo dei coefficienti, Il teorema di Pitagora, Prodotti notevoli | `calcolo-triangolo-dei-coefficienti, pitagora, prodotti-notevoli` |
| Experience Fibonacci | `fibonacci_anim.html` | Successione di Fibonacci, Rapporto aureo e sezione aurea | `fibonacci, rapporto-aureo` |
| FullControl Studio | `fullcontrol_studio.html` | Goniometria, Trigonometria del triangolo rettangolo, Solidi e volumi | `goniometria, trigonometria, solidi` |
| FuncLab AI: Esploratore di Funzioni | `functions_lab_008.html` | Funzioni lineari, La parabola, Studio di funzione | `funzioni-lineari, parabola, studio-funzione` |
| GonioMatch: Memory su valori notevoli di funzioni goniometriche | `gioco_sin_cos_01.html` | Goniometria, Trigonometria del triangolo rettangolo | `goniometria, trigonometria` |
| Guida 3D: Scomposizione di Polinomi (Algebra Tiles) | `visualizzatore polinomi 2d 3d 001.html` | Scomposizioni, Prodotti notevoli | `scomposizioni, prodotti-notevoli` |
| Il Filo di Dedalo: Labirinto Matematico 2.5D | `il-filo-di-dedalo_2.5D_claude_2.html` | nessuno | `nessuno` |
| Il metodo di esaustione | `esaustione_01.html` | Aree e perimetri, Radicali | `aree-perimetri, radicali` |
| La Bicicletta Poligonale e la Strada a Catenaria | `la_bicicletta_poligonale_e_la_strada_a_catenaria.html` | Esponenziali, Goniometria, Aree e perimetri | `esponenziali, goniometria, aree-perimetri` |
| Laboratorio TPMS | `laboratorio_tpms.html` | nessuno | `nessuno` |
| Esponenziali e scale logaritmiche | `esponenziali_scale_log.html` | Esponenziali, Logaritmi, Potenze | `esponenziali, logaritmi, potenze` |
| Laboratorio di operazioni tra Frazioni | `fractions_lab_001.html` | Frazioni, Proprietà delle potenze | `frazioni, potenze` |
| Laboratorio Interattivo: Sistemi vs Disequazioni frazionarie | `disequazioni_frazionarie_vs_sistemi.html` | Disequazioni di primo grado, Disequazioni di secondo grado, Sistemi lineari | `disequazioni-1, disequazioni-2, sistemi-lineari` |
| Le fasi della Luna | `le_fasi_della_luna.html` | nessuno | `nessuno` |
| Logic Lab: Insiemi & Venn | `insiemi004.html` | Probabilità, Statistica | `probabilita, statistica` |
| Mappe & Distorsioni: Mercatore | `mercatore_correzione_001_gemini_worksproperly.html` | Proporzioni, Trigonometria del triangolo rettangolo | `proporzioni, trigonometria` |
| Math Bubble: la retta esplicita | `math_bubble_equazione_della_retta.html` | Funzioni lineari, Pendenza di una retta | `funzioni-lineari, retta-pendenza` |
| Math Pool: Biliardo Cartesiano e retta | `math_pool_retta_pianocartesiano.html` | Pendenza di una retta, Rette parallele e perpendicolari, La parabola | `retta-pendenza, rette-parallele, parabola` |
| Math Underground: Mappa per la classificazione di Funzioni | `math_underground003_4el.html` | Studio di funzione, Esponenziali, Logaritmi | `studio-funzione, esponenziali, logaritmi` |
| Palestra: Memory delle Scomposizioni | `cards_polinomi_memory004.html` | Scomposizioni, Prodotti notevoli | `scomposizioni, prodotti-notevoli` |
| Parabola Challenge: Disequazioni | `disequazioni grafiche 4el.html` | Disequazioni di secondo grado, La parabola | `disequazioni-2, parabola` |
| Parabola e disequazioni di secondo grado | `parabola e disequazioni di secondo grado maggio 2026.html` | Disequazioni di secondo grado, Equazioni di secondo grado, La parabola | `disequazioni-2, equazioni-2, parabola` |
| Percent Lab | `percentuali_001.html` | Percentuali, Percentuali che si scambiano, Guadagni e perdite in percentuale | `percentuali, calcolo-percentuali-scambiate, calcolo-ricarico-e-margine` |
| Pista di Funzioni 3D | `pista_funzioni.html` | Funzioni lineari, Pendenza di una retta, Rette parallele e perpendicolari, La parabola, Equazioni di secondo grado, Scomposizioni | `funzioni-lineari, retta-pendenza, rette-parallele, parabola, equazioni-2, scomposizioni` |
| Prodotti Notevoli: dimostrazioni geometriche 2D e 3D | `dimostrazione_geometrica_prodotti_notevoli.html` | Prodotti notevoli, Solidi e volumi | `prodotti-notevoli, solidi` |
| Proporzionalità diretta e inversa | `proporzionalita_diretta_inversa.html` | Proporzionalità diretta e inversa, Proporzioni | `proporzionalita, proporzioni` |
| Prospettiva: geometrie impossibili | `prospettiva_geometrie_impossibili.html` | Solidi e volumi | `solidi` |
| Random Walk 3D: Hypercaos & Chromatic Memory | `random_walk.html` | Probabilità | `probabilita` |
| Simulatore di Automi Cellulari e Particelle | `soglie_particelle_automa_cellulare.html` | nessuno | `nessuno` |
| Simulazione CA: Fasori & Onde | `corrente_4el_sincos.html` | Goniometria, Trigonometria del triangolo rettangolo | `goniometria, trigonometria` |
| Sketch to Pattern: Arte Generativa | `sketch_to_pattern_gemini_005.html` | nessuno | `nessuno` |
| Snake of Life | `snake_conway_self.html` | nessuno | `nessuno` |
| Studio Plotter CNC | `pen_plotter__23v2_8K.html` | nessuno | `nessuno` |
| Teoria dei giochi e valutazione consapevole | `voto_cosapevole.2.5.html` | Statistica, Probabilità, Problemi di scelta | `statistica, probabilita, problemi-scelta` |
| Tavola Pitagorica 3D · Modello stampabile | `tavola_pitagorica_3d.html` | Somma per differenza, Il quadrato del 5, Raddoppia e dimezza, Potenze, La parabola, Logaritmi | `calcolo-somma-per-differenza, calcolo-quadrato-del-5, calcolo-raddoppia-e-dimezza, potenze, parabola, logaritmi` |
| Tetracubi 3D: gioco e puzzle da stampare | `tetracubi_3d.html` | Solidi e volumi, Proporzionalità diretta e inversa | `solidi, proporzionalita` |
| Triangolo di Tartaglia 3D | `tartaglia_3d.html` | Il triangolo dei coefficienti, Prodotti notevoli, Calcolo combinatorio, Successione di Fibonacci, Proprietà delle potenze | `calcolo-triangolo-dei-coefficienti, prodotti-notevoli, combinatoria, fibonacci, potenze` |
| φ è irrazionale: il rapporto aureo | `phi_is_irrational_01.html` | Rapporto aureo e sezione aurea, Successione di Fibonacci | `rapporto-aureo, fibonacci` |

---
titolo: Caos frattali: una regola sola, un bordo senza fine
data: 2026-12-12
descrizione: Perché il frattale di Mandelbrot è così ricco pur nascendo da un'operazione quasi banale, e che cosa si vede quando si fa zoom.
attivita: caos_frattali
copertina: media/caos_frattali_due_motori.jpg
parole: caos, frattali
---

Chi apre l'app per la prima volta vede una forma nera a cuore, con una specie di corona di cerchi attaccati e, sul bordo, una foresta di filamenti. Basta tenere premuto per entrare e la forma non finisce: ogni dettaglio contiene un'altra forma, più piccola ma riconoscibile, e poi un'altra ancora. Non è un effetto grafico. È la struttura stessa dell'insieme.

## Una riga sola

L'intera figura nasce da un'unica regola: prendi un numero complesso $z$, elevalo al quadrato e aggiungi una costante $c$. Ripeti. Il punto $c$ del piano appartiene all'insieme se la successione così ottenuta non scappa mai verso l'infinito. Il colore del pixel dice quanti passi ci sono voluti prima della fuga.

Il fatto che colpisce è la sproporzione. Una formula di secondo grado, scritta in una riga, produce un oggetto che nessuna mano disegnerebbe. Non c'è nessun disegno da copiare: la figura emerge dal calcolo ripetuto, milioni di volte, uno per pixel.

## Che cosa si vede

- **Il corpo nero.** Dentro la figura principale stanno tutti i $c$ per cui la successione resta limitata. Sono i punti "stabili".
- **I cerchi attaccati.** Le forme tonde sono regioni in cui la successione si comporta in modo regolare, come un sistema che oscilla intorno a un punto.
- **Il bordo.** Qui c'è il caos vero: basta un piccolissimo cambiamento di $c$ perché il comportamento cambi. Il bordo è così intricato che, pur sembrando una linea, ha dimensione 2, come una superficie: è un risultato dimostrato da Mitsuhiro Shishikura.
- **Le copie.** Sul bordo si trovano piccoli insiemi di Mandelbrot in miniatura, con la loro forma intera, ma leggermente deformata. Ingrandire una zona significa trovare, prima o poi, una copia dell'intero.

## Julia: il punto di vista che cambia

L'app permette di passare dall'insieme di Mandelbrot a quello di Julia. La regola è la stessa, ma adesso $c$ è fisso e a variare è il punto di partenza. Ogni punto di Mandelbrot ha una sua Julia: se il $c$ sta dentro l'insieme, la Julia è un oggetto connesso in un pezzo solo; se sta fuori, di solito la Julia si sbriciola in un pulviscolo di punti. Mandelbrot è, in un certo senso, la mappa di tutte le Julia possibili.

Questo è forse il lato più bello del modello: una figura "globale" (la mappa) e infinite figure "locali" (le Julia) raccontano la stessa storia da angoli diversi.

## Newton, con tre colori

Con la formula $z^3 - 1 = 0$ e il metodo delle tangenti, ogni punto del piano viene assegnato alla radice dell'equazione verso cui converge. Le radici sono tre, e i confini fra le tre zone sono frattali. Il metodo è pensato per trovare soluzioni, e la sua fatica di convergenza diventa un disegno: un modo per vedere che cosa vuol dire "trovare una radice" quando si parte da un punto sbagliato.

## Perché ci ritroviamo le stesse forme fuori dal computer

Coste frastagliate, rami degli alberi, felci, bronchi, cavolfiori romanesco: sono oggetti che ripetono una forma a scale diverse, senza essere copie perfette. Il frattale di Mandelbrot non descrive nessuno di essi, ma mostra che una regola semplice, ripetuta, basta a produrre una complessità che sembra casuale e non lo è. Non serve spiegare ogni dettaglio per capire da dove viene.

## Una nota sul calcolo

Lo zoom dell'app arriva a circa $10^{30}$. A quel livello il calcolo ordinario in virgola mobile non basta: il centro viene tenuto con più cifre, e la scheda grafica lavora solo sullo scarto di ogni pixel da un'orbita di riferimento. È il metodo delle perturbazioni, usato anche dagli esploratori di frattali più seri. Il risultato è che il disegno resta fedele anche quando un ingrandimento ordinario lo farebbe diventare un rettangolo di colore uniforme.

Chi vuole provarlo può tenere premuto sul bordo per avvicinarsi, poi provare l'autopilota: scegliendo il pixel che scappa più lentamente, trova da solo dove c'è più dettaglio. La mini-mappa in alto mostra dove si è e, con un clic, sceglie un punto $c$ e apre la sua Julia.

## Le figure classiche, nella stessa pagina

Il selettore in alto apre anche le figure classiche: il triangolo e il tappeto di Sierpiński, la polvere di Cantor, le curve di Koch, Peano e Hilbert, la curva del drago. Qui non c'è una formula da iterare. Ogni pezzo viene sostituito da una copia più piccola dell'intera figura, e il numero di pezzi cresce mentre la loro dimensione scende. Ogni figura ha una dimensione, cioè un numero che dice quanto riempie il piano: il triangolo di Sierpiński ne ha circa 1,585, più di una linea e meno di una superficie.

Si naviga come nell'esploratore: si tiene premuto per avvicinarsi e la figura si costruisce mentre ci si entra, perché il disegno divide solo i pezzi abbastanza grandi da vedersi e salta quelli fuori dallo schermo. Anche qui c'è l'autopilota, che sceglie un pezzo vicino al centro e ci vola dentro. Lo zoom arriva a $10^{24}$: il centro della vista è tenuto con il doppio delle cifre di un numero ordinario, altrimenti verso $10^{15}$ i pezzi vicini si confonderebbero.

Nelle figure piene ogni buco ha il colore del livello in cui è stato tolto, come negli esploratori di frattali storici: entrando si attraversano strati di colori che si ripetono, e si vede a occhio a che profondità si è. Nelle curve i colori scorrono lungo il tratto e ricominciano a ogni pezzo grande come lo schermo. La palette predefinita è la stessa dell'esploratore, e il grigio uniforme è a una voce di distanza.

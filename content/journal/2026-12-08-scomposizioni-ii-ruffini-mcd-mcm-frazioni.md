---
titolo: Scomposizioni II: Ruffini, MCD, mcm e frazioni algebriche
data: 2026-12-08
descrizione: Un Arcade a passi guidati che porta dalla regola di Ruffini alle frazioni algebriche, con gli stessi esercizi nella Quest e tre spiegazioni animate.
attivita: arcade_challenge_scomposizioni_II
parole: scomposizione, mcm-mcd, frazione-algebrica
copertina: media/scomposizioni-ii-ruffini.png
---

## Cosa è

Arcade Challenge: Scomposizioni II continua il lavoro sulle scomposizioni oltre i prodotti notevoli. Gli otto livelli seguono l'ordine in cui gli argomenti si appoggiano l'uno sull'altro: richiamo delle tecniche, regola di Ruffini, scomposizione a catena, MCD e mcm di polinomi già scomposti, poi da scomporre, frazioni algebriche e due livelli finali che mescolano tutto. Servono quando le scomposizioni vanno oltre i prodotti notevoli e tornano utili più avanti, prima delle equazioni e disequazioni fratte e dello studio di funzione.

Ogni livello ha tre fasi. Nella prima gli strumenti sono in vista: la tabella di Ruffini, l'elenco dei candidati, i passaggi della catena. Nella seconda gli strumenti si aprono solo con l'Aiuto. Nella terza si lavora a mente e la risposta giusta vale un po' di più. Non c'è cronometro.

Nessuna domanda si risolve tirando a caso. Ogni esercizio è una fila di passi: si sceglie, poi si conferma. Per Ruffini si sceglie prima l'elenco dei candidati, poi si calcola $P(a)$ per i candidati in ordine fino al primo zero, poi si compila lo schema una casella alla volta. Un passo sbagliato mostra subito il valore giusto e il perché, poi si va avanti: non c'è un secondo tentativo, quindi non conviene provare a caso. Se la risposta finale è giusta la domanda conta lo stesso, con un quarto dei punti in meno per ogni passo sbagliato (al massimo la metà); un errore di conto non fa perdere tutto l'esercizio.

Gli esercizi cambiano a ogni partita restando della stessa difficoltà: il polinomio è diverso, il tipo di ragionamento è lo stesso. Gli stessi esercizi si trovano nella Quest, nelle lezioni **Scomposizioni** (livello 4) e **MCD, mcm e frazioni algebriche**, dove le risposte si scrivono.

![Regola di Ruffini nella prima fase: i candidati provati in ordine, P(−2) = 0 e lo schema compilato con il resto 0](media/scomposizioni-ii-ruffini.png)

Al centro dello schermo c'è una lavagna che mostra la scomposizione in figura. Prima di scomporre il polinomio è una fila di **tessere dei termini**, cioè una somma; a ogni passaggio diventa una fila di **tessere dei fattori**, cioè un prodotto. Ogni fattore ha il suo colore, uguale in tutti i polinomi dell'esercizio, e le tessere tratteggiate sono quelle ancora da scomporre. Nei livelli di MCD, mcm e frazioni i fattori sono incolonnati, una tessera per ogni unità di esponente: il minimo, il massimo e i fattori che si semplificano si contano a occhio. La figura non anticipa la risposta: in fase 1 c'è subito, in fase 2 si apre con l'Aiuto, in fase 3 compare insieme alla soluzione.

![Scomposizione a catena in figura: quattro termini, poi il raccoglimento totale con una tessera ancora da scomporre, poi il raccoglimento parziale](media/scomposizioni-ii-catena.png)

## L'idea matematica

**Ruffini.** Se $P(a) = 0$, allora $(x - a)$ è un fattore: dividendo $P(x)$ per $(x - a)$ il resto vale proprio $P(a)$. Le radici intere vanno cercate fra i divisori del termine noto, con i due segni. Per $x^3 + 2x^2 - 5x - 6$ i candidati sono $\pm 1, \pm 2, \pm 3, \pm 6$. $P(1) = 1 + 2 - 5 - 6 = -8$, mentre $P(-1) = -1 + 2 + 5 - 6 = 0$. Lo schema con $-1$ dà le somme $1, 1, -6$ e il resto $0$, quindi $x^3 + 2x^2 - 5x - 6 = (x + 1)(x^2 + x - 6) = (x + 1)(x + 3)(x - 2)$.

**MCD e mcm.** Si fanno come con i numeri: i fattori irriducibili prendono il posto dei fattori primi. Con $6x^2(x - 1)$ e $4x(x - 1)^2(x + 2)$ il MCD prende i fattori comuni con l'esponente minimo, $2x(x - 1)$. Il mcm prende tutti i fattori con l'esponente massimo, $12x^2(x - 1)^2(x + 2)$. Se compare $(1 - x)$, è $-(x - 1)$: è lo stesso fattore, e il segno passa al numero davanti.

![MCD e mcm con le tessere: 4a²(a − 3) e 3(a − 3)(a − 1) incolonnati, e la riga del mcm 12a²(a − 3)(a − 1)](media/scomposizioni-ii-mcd.png)

**Frazioni algebriche.** Si semplificano solo i fattori. $\frac{x^2 - 4}{x^2 + 2x} = \frac{(x - 2)(x + 2)}{x(x + 2)} = \frac{x - 2}{x}$, con $x \neq 0$ e $x \neq -2$. Le condizioni di esistenza si leggono sul denominatore di partenza, anche per il fattore $(x + 2)$ che poi sparisce. Il denominatore comune è il mcm dei denominatori scomposti.

![Frazione semplificata con le tessere: sopra −3x(x − 2)(x − 4), sotto 3(x − 4); il 3 e il fattore (x − 4) sono barrati, e la condizione di esistenza è x ≠ 4](media/scomposizioni-ii-frazione.png)

## Per prepararti alla verifica

- Le spiegazioni animate durano un minuto e hanno sempre un esempio nuovo: [Ruffini e teorema del resto](/content/apps/arcade_challenge_scomposizioni_II_ruffini_spiegazione.html), [MCD e mcm di polinomi](/content/apps/arcade_challenge_scomposizioni_II_mcd_mcm_spiegazione.html), [frazioni algebriche](/content/apps/arcade_challenge_scomposizioni_II_frazioni_spiegazione.html).
- Gioca la fase 1 finché i passi ti sembrano ovvi, poi la fase 2 usando l'Aiuto il meno possibile. In verifica la fase che conta è la terza: nessuno ti dà la tabella.
- Prima di Ruffini fai sempre il raccoglimento totale e conta i termini: Ruffini viene per ultimo.
- Scrivi i candidati con i due segni e provali in ordine. I negativi dimenticati sono l'errore più frequente.
- In una frazione, cancellare un addendo che compare sopra e sotto è sempre sbagliato. Per accorgertene, prova con un numero.

**Prova tu.** Scomponi $x^3 - 3x^2 - 4x + 12$ con la regola di Ruffini. Poi semplifica $\frac{x^2 - 9}{x^2 - 3x}$ e scrivi le condizioni di esistenza.

<details markdown="1"><summary>Soluzione</summary>

I candidati sono $\pm 1, \pm 2, \pm 3, \pm 4, \pm 6, \pm 12$. $P(1) = 1 - 3 - 4 + 12 = 6$, $P(-1) = -1 - 3 + 4 + 12 = 12$, $P(2) = 8 - 12 - 8 + 12 = 0$. Lo schema con $2$: scende $1$; $1 \cdot 2 = 2$ e $-3 + 2 = -1$; $-1 \cdot 2 = -2$ e $-4 - 2 = -6$; $-6 \cdot 2 = -12$ e $12 - 12 = 0$. Il quoziente è $x^2 - x - 6 = (x - 3)(x + 2)$, quindi $x^3 - 3x^2 - 4x + 12 = (x - 2)(x - 3)(x + 2)$.

Per la frazione: $\frac{(x + 3)(x - 3)}{x(x - 3)} = \frac{x + 3}{x}$, con $x \neq 0$ e $x \neq 3$.

</details>

## Come usarla in classe

- **Alla LIM, tutti sullo stesso esercizio**: a fine partita il resoconto riporta un indirizzo con livello, fase e seme. Aperto alla LIM o condiviso con la classe, dà a tutti gli stessi polinomi. La classe sceglie ad alta voce il passo prima di confermarlo.
- **Sul telefono**: ogni esercizio sta in una sola schermata, senza scorrere, e le risposte restano ferme in basso. Si gioca anche senza tastiera.
- **Ripasso rapido**: sei domande, una per livello. Serve come controllo d'ingresso: il percorso si apre fino al primo errore.
- **Tutti i livelli aperti**: nel Percorso, la voce «Docente: apri tutti i livelli» chiede il codice docente e apre tutti i livelli e tutte le fasi su quel dispositivo, per esempio sul computer della LIM. Le stelle si guadagnano comunque giocando, e il blocco si può rimettere.
- **Codice di verifica**: a fine partita lo studente riceve un codice. Nell'Area Docente della pagina si inseriscono nome, punteggio, data e codice per controllare livello e fase svolti.
- Dopo il gioco: la Quest, dove le stesse scomposizioni si scrivono per intero.

## A cosa fare attenzione

- Il rimando alla Quest serve per passare dalla scelta alla scrittura: in verifica la risposta si scrive.
- La regola di Ruffini trova solo le radici intere. Se nessun candidato dà zero, il polinomio non ha fattori del tipo $(x - a)$ con $a$ intero.
- Nelle condizioni di esistenza capita di dimenticare il fattore che si semplifica: la frazione di partenza in quel punto non esiste comunque.

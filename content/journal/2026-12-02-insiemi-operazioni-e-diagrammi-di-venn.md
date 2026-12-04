---
titolo: Insiemi, operazioni logiche e diagrammi di Venn
data: 2026-12-02
descrizione: Definizioni di base, rappresentazione sui diagrammi di Venn e principali operazioni tra insiemi (unione, intersezione, differenza, differenza simmetrica, complemento e leggi di De Morgan) illustrate con Logic Lab: Insiemi & Venn.
attivita: insiemi004
parole: insiemi
copertina: media/insiemi-venn-copertina.png
---

## Che cos'è un insieme e come si rappresenta

Un **insieme** è una collezione ben definita di elementi: per ogni oggetto dell'insieme di riferimento — chiamato **insieme universo** $U$ — deve essere chiaro senza ambiguità se appartiene all'insieme ($x \in A$) oppure no ($x \notin A$). Il numero di elementi contenuti in $A$ si chiama **cardinalità** e si scrive $|A|$; un insieme privo di elementi è l'**insieme vuoto** ($\emptyset$, con $|\emptyset| = 0$).

Esistono tre modi principali per descrivere lo stesso insieme:

1. **Per elencazione**: si scrivono tutti gli elementi tra parentesi graffe, senza ripetizioni e senza che l'ordine conti, ad esempio $A = \{1, 2, 3, 4, 10\}$.
2. **Per proprietà caratteristica**: si indica la regola (o la qualità) che seleziona gli elementi dentro $U$, ad esempio $A = \{x \in U \mid x \text{ è pari}\}$.
3. **Con i diagrammi di Venn**: ogni insieme è racchiuso in una curva chiusa dentro il rettangolo dell'universo $U$; le zone in cui i cerchi si sovrappongono mostrano subito quali elementi appartengono a più insiemi contemporaneamente.

![Tre insiemi A, B e C rappresentati dentro l'universo U in Logic Lab: i colori si mescolano nelle intersezioni e il numero 9 resta esterno ai tre cerchi](media/insiemi-venn-copertina.png)

In **Logic Lab: Insiemi & Venn**, all'apertura i tre insiemi $A$ (rosso), $B$ (verde) e $C$ (blu) mostrano tutte le sovrapposizioni cromatiche dentro $U$. Gli elementi compaiono come pillole trascinabili da una regione all'altra: spostando un numero fuori o dentro un cerchio si aggiornano subito gli elenchi e le cardinalità.

## Le operazioni fondamentali

Partendo da due o tre insiemi dentro $U$, cinque operazioni bastano per costruire quasi tutte le espressioni che si incontrano in matematica e in logica.

| Operazione | Simbolo | Significato in parole | Definizione |
|---|---|---|---|
| **Unione** | $A \cup B$ | Almeno uno dei due (*o*) | $\{x \in U \mid x \in A \text{ o } x \in B\}$ |
| **Intersezione** | $A \cap B$ | Tutti e due (*e*) | $\{x \in U \mid x \in A \text{ e } x \in B\}$ |
| **Differenza** | $A \setminus B$ | Solo $A$ (*ma non* $B$) | $\{x \in U \mid x \in A \text{ e } x \notin B\}$ |
| **Differenza simmetrica** | $A \mathbin{\Delta} B$ | Uno solo dei due | $(A \cup B) \setminus (A \cap B)$ |
| **Complemento** | $A'$ | Tutto ciò che in $U$ sta fuori da $A$ (*non*) | $U \setminus A = \{x \in U \mid x \notin A\}$ |

### Unione, intersezione e differenza con tre insiemi

Con tre insiemi $A, B, C$ l'ordine delle parentesi decide quali zone restano accese. Nell'esempio qui sotto, $(A \cap B) \setminus C$ prende gli elementi comuni ad $A$ e $B$ (cioè $\{3, 4\}$) e toglie quelli che appartengono anche a $C$ (il $4$), lasciando solo $\{3\}$.

![Espressione composta (A ∩ B) \ C su tre insiemi: si illumina la sola lente superiore tra A e B escluso il cerchio blu C, con risultato {3}](media/insiemi-venn-unione-intersezione.png)

Fai attenzione a una differenza che genera molti errori nei compiti: **$A \setminus B$ non è uguale a $B \setminus A$**. La differenza tra insiemi, proprio come la sottrazione tra numeri, non è commutativa.

### Differenza simmetrica

Quando vuoi prendere gli elementi che appartengono a **uno solo** dei due insiemi — escludendo la parte in comune — si usa la differenza simmetrica $A \mathbin{\Delta} B = (A \setminus B) \cup (B \setminus A)$. Qui l'ordine invece non conta: $A \mathbin{\Delta} B = B \mathbin{\Delta} A$.

![Differenza simmetrica A Δ B su due insiemi: restano accese le due mezzelune esterne {1, 2} e {5, 6}, mentre l'intersezione {3, 4} resta spenta](media/insiemi-venn-differenza-simmetrica.png)

### Complemento e leggi di De Morgan

Il complemento ha senso solo rispetto a un insieme universo $U$ fissato: se $U = \{1, 2, 3, 4, 5, 6, 7, 8\}$, allora $(A \cup B)'$ raccoglie gli elementi di $U$ che non stanno né in $A$ né in $B$, cioè $\{7, 8\}$.

![Complemento dell'unione (A ∪ B)': si illumina l'intera regione esterna ai due cerchi dentro l'universo U, contenente {7, 8}](media/insiemi-venn-complemento-demorgan.png)

Da questo schema nascono le due **leggi di De Morgan**, che legano complemento, unione e intersezione:

$$(A \cup B)' = A' \cap B' \qquad\qquad (A \cap B)' = A' \cup B'$$

In parole: *non appartenere né ad $A$ né a $B$* (esterno di $A \cup B$) equivale ad *essere fuori da $A$ **e** fuori da $B$*; allo stesso modo, *non appartenere a entrambi* (esterno di $A \cap B$) equivale ad *essere fuori da $A$ **oppure** fuori da $B$*.

## Insiemi come oggetti e qualità

I diagrammi di Venn non servono solo per i numeri. Se ogni cerchio rappresenta una **qualità** (o un criterio di scelta), ciascuna regione individua la combinazione esatta di proprietà possedute dagli oggetti:

- in **Logic Lab: Insiemi & Venn**, passando alla modalità **Oggetti e qualità**, i cerchi prendono nomi di proprietà modificabili (come *Vola*, *Nuota*, *Piume*, oppure *Ti piace*, *Sei bravo*, *Ti pagano* nello schema della carriera);
- cliccando una regione, tutte le altre si attenuano per mettere a fuoco solo gli oggetti che soddisfano esattamente quelle qualità; con `Ctrl + clic` puoi sommare più regioni e leggere subito l'operazione logica corrispondente.

![Modalità Oggetti e qualità con lo scenario Animali (Vola, Nuota, Piume): lo spotlight sul centro A ∩ B ∩ C isola l'Anatra, unico elemento con tutte e tre le proprietà](media/insiemi-venn-oggetti-qualita.png)

**Aggiornamento di dicembre 2026: le emoji.** La modalità **Emoji** mette in gioco i macrotemi *Facce*, *Gesti*, *Animali*, *Trasporti* e *Bandiere*. Ogni giro sceglie due o tre proprietà, una per insieme, e un gruppo di emoji da sistemare nella zona giusta; poi si preme **Controlla**.
- Alcune proprietà **si vedono** nel disegno, per esempio *Con lacrime* o *Con le mani*.
- Altre, come *Da boomer* o *Per ridere*, dipendono da chi usa l'emoji: per queste la regola è scritta accanto.

È un buon punto di partenza per discutere che cosa rende un insieme **ben definito**: se in classe non si è d'accordo su un'emoji, il criterio non era chiaro.

## Contare senza contare due volte: inclusione–esclusione

Quando si conoscono le cardinalità di $A$ e di $B$ e si vuole contare $|A \cup B|$, sommare semplicemente $|A| + |B|$ conta **due volte** gli elementi della parte comune $A \cap B$. Per correggere il conto si sottrae una volta l'intersezione:

$$|A \cup B| = |A| + |B| - |A \cap B|$$

Con tre insiemi il ragionamento si estende togliendo le tre intersezioni a coppie e riaggiungendo il centro comune a tutti e tre (che era stato aggiunto tre volte e poi tolto tre volte):

$$|A \cup B \cup C| = |A| + |B| + |C| - |A \cap B| - |A \cap C| - |B \cap C| + |A \cap B \cap C|$$

## Per prepararti alla verifica

- Nell'app attiva la vista **Conteggi** e prova il preset **Classe 25 (calcio/nuoto)**: controlla come i numeri nelle quattro regioni sommano sempre a $|U| = 25$.
- Passa alla modalità **Sfida** per esercitarti a selezionare sul diagramma le regioni di espressioni come $(A \cap B) \setminus C$ o $(A \cup B)'$ prima di guardare la soluzione.
- Ricorda di controllare sempre se un elemento appartiene a $U \setminus (A \cup B)$: nei problemi con il complemento, gli elementi esterni ai cerchi fanno la differenza.

**Prova tu.** In un gruppo di $30$ studenti, $18$ usano la stampa 3D, $14$ lavorano sulla robotica e $6$ fanno entrambe le attività. Quanti fanno **solo** stampa 3D? Quanti non fanno **nessuna** delle due?

<details markdown="1"><summary>Soluzione</summary>

- Solo stampa 3D: $|A \setminus B| = 18 - 6 = 12$.
- Almeno una delle due attività: $|A \cup B| = 18 + 14 - 6 = 26$.
- Nessuna delle due: $|(A \cup B)'| = 30 - 26 = 4$.

</details>

## Come usarla in classe

In laboratorio conviene partire senza alcuna espressione scritta nella barra logica: si guardano i tre cerchi colorati e si sposta a mano una pillola da `Solo A` in `A ∩ B` o fuori in `U`, chiedendo alla classe quali elenchi cambiano. Subito dopo, la modalità **Oggetti e qualità** aiuta a far passare l'idea che $\cap$, $\cup$, $\setminus$ e $'$ sono connettivi del linguaggio (*e*, *o*, *ma non*, *non*) prima ancora che simboli su numeri.

Per il lavoro su carta c'è la [scheda da stampare](/schede/insiemi004.html) con regole ed esercizi coordinati; per l'allenamento guidato a casa o in classe, nella **Orfini Math Quest** è disponibile la sezione **Insiemi e logica** con i due percorsi **Operazioni tra insiemi** e **Logica, qualità e regioni**.

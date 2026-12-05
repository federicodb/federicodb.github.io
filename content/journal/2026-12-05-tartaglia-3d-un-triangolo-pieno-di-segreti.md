---
titolo: Tartaglia 3D: un triangolo di numeri pieno di segreti
data: 2026-12-05
descrizione: Il triangolo di Tartaglia diventa un plastico di colonne alte quanto i numeri: una regola sola e dentro le strade, le potenze di 2, il binomio, le monete, la mazza da hockey, Fibonacci e il triangolo di Sierpiński.
attivita: tartaglia_3d, tavola_pitagorica_3d, fibonacci_anim
copertina: media/tartaglia-3d-hockey.png
stato: bozza
---

## Cosa è

[Tartaglia 3D](/content/apps/tartaglia_3d.html) costruisce il triangolo di Tartaglia da $4$ a $32$ righe: ogni numero è una colonna alta quanto il suo valore, in **scala lineare** o in **scala logaritmica** (la stessa della [Tavola pitagorica 3D](../2026-12-05-tavola-pitagorica-3d-scala-lineare-e-logaritmica/)). Si tocca una colonna, o la si sceglie con i cursori *Riga* e *Posto*, e il percorso scelto accende le colonne che contano:

- **La regola**: la colonna in oro e le due che ha sopra, in azzurro;
- **Righe**: una riga intera, la sua somma e lo sviluppo di $(a+b)^n$;
- **Hockey**: il manico lungo una diagonale e la lama;
- **Fibonacci**: le diagonali poco inclinate;
- **Pari e dispari**: restano piene solo le colonne non multiple di $2$, $3$ o $5$.

Le celle si colorano con cinque palette (ciano, fuoco, mare e sole, grafite, una tinta per riga). Il modello si esporta in 3MF o STL; con *Pari e dispari* si stampa il triangolo di Sierpiński. La [spiegazione animata](/content/apps/tartaglia_3d_spiegazione.html) racconta in poco più di un minuto storia, regola e segreti del triangolo.

![La mazza da hockey: 1 + 3 + 6 + 10 + 15 = 35, la colonna in oro.](media/tartaglia-3d-hockey.png)

## L'idea matematica: una regola, molte conseguenze

Le righe si contano da $0$. Ai lati c'è sempre $1$; dentro, ogni numero è la somma dei due sopra: dalla riga $1\ 3\ 3\ 1$ nasce $1\ 4\ 6\ 4\ 1$, perché $3 + 3 = 6$. Il numero della riga $n$ al posto $k$ si scrive $\binom{n}{k}$.

Quel $6$ **conta le strade**: partendo dalla punta e scendendo ogni volta a sinistra o a destra, le strade che arrivano al $6$ sono proprio $6$. Conta anche le **scelte**: lanciando $4$ monete, i risultati con due teste sono $6$ su $2^4 = 16$, cioè il $37{,}5\%$. Per questo ogni riga somma a una potenza di $2$ ($1 + 4 + 6 + 4 + 1 = 16$) e contiene i coefficienti del binomio:

$$(a+b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$$

Il triangolo è anche **simmetrico**: scegliere $2$ oggetti su $4$ è come scegliere i $2$ da lasciare, quindi $\binom{4}{1} = \binom{4}{3}$. E nasconde regolarità che non ti aspetti: scendendo lungo una diagonale $1 + 3 + 6 + 10 + 15 = 35$ (la mazza da hockey), sulle diagonali poco inclinate $1 + 4 + 3 = 8$ (Fibonacci), e i numeri dispari disegnano triangoli dentro triangoli.

![Le prime 32 righe in scala logaritmica, solo i dispari: il triangolo di Sierpiński.](media/tartaglia-3d-sierpinski.png)

## Per prepararti alla verifica

- Esercitati a scrivere una riga partendo da quella sopra, poi controlla con il percorso *La regola*.
- Ricorda che la riga $n$ ha $n + 1$ numeri e somma a $2^n$: la riga $5$ ha sei numeri e somma a $32$.
- Per sviluppare $(a+b)^n$ prendi la riga $n$: gli esponenti di $a$ scendono da $n$ a $0$, quelli di $b$ salgono da $0$ a $n$.

**Prova tu.** Scrivi la riga $5$. Poi: lanciando $5$ monete, in quanti risultati escono esattamente $2$ teste, su quanti possibili? Infine calcola $1 + 2 + 3 + 4 + 5$ e trova nel triangolo il numero che la mazza da hockey indica come risultato.

<details markdown="1"><summary>Soluzione</summary>

La riga $5$ è $1\ 5\ 10\ 10\ 5\ 1$ (per esempio $10 = 4 + 6$).

Con $5$ monete i risultati possibili sono $2^5 = 32$; quelli con $2$ teste sono $\binom{5}{2} = 10$.

$1 + 2 + 3 + 4 + 5 = 15$: sono i numeri della diagonale del posto $1$, dalla riga $1$ alla riga $5$, e la lama è $\binom{6}{2} = 15$.

</details>

## Come usarla in classe

Alla LIM si può partire dalla spiegazione animata, poi lasciare il triangolo a $8$ righe e chiedere di prevedere la riga $8$ prima di aumentare le righe. Il percorso *Righe* collega il triangolo ai prodotti notevoli; *Pari e dispari* a $16$ e $32$ righe fa nascere la domanda «perché si ripete?», e con la palette *Per riga* si contano bene le righe sul plastico stampato.

Per allenarsi nella Quest: **Il triangolo dei coefficienti**, **Prodotti notevoli**, **Calcolo combinatorio**, **Successione di Fibonacci**, **Proprietà delle potenze**. La versione piana del triangolo, con i numeri triangolari e le potenze di $11$, è nell'[Esploratore numerico](/content/apps/tavola_tart_canva0003.html); la spirale e i conigli di Fibonacci nel [laboratorio aureo](/content/apps/fibonacci_anim.html). C'è anche la [scheda da stampare](/schede/tartaglia_3d.html).

## A cosa fare attenzione

- L'errore più comune è contare le righe da $1$: la riga $1\ 4\ 6\ 4\ 1$ è la riga $4$, non la $5$, e somma a $2^4$.
- $(a+b)^4$ non è $a^4 + b^4$: i termini in mezzo sono quelli che il triangolo fa vedere.
- In scala lineare, con molte righe, i lati che valgono $1$ quasi spariscono: per confrontare numeri molto diversi conviene la scala logaritmica, dove ogni $\times 10$ sale di $2$ unità.

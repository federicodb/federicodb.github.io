---
titolo: Tavola Pitagorica 3D: moltiplicazioni che diventano un plastico
data: 2026-11-28
descrizione: Una tavola pitagorica in tre dimensioni in cui l'altezza di ogni colonna è un decimo del prodotto: per vedere la proprietà commutativa, la parabola dei quadrati perfetti e stampare il modello in 3MF o STL.
attivita: tavola_pitagorica_3d
copertina: media/tavola-pitagorica-3d-diagonale.png
---

## Cosa è

*Aggiornamento del 5 dicembre 2026: la tavola ha anche la **scala logaritmica**, raccontata nella nota [Scala lineare e scala logaritmica](../2026-12-05-tavola-pitagorica-3d-scala-lineare-e-logaritmica/).*

Un modello 3D della tavola pitagorica regolabile da $5 \times 5$ fino a $20 \times 20$. Ogni casella $(x, y)$ è una colonna alta esattamente $\frac{x \cdot y}{10}$: passando con il cursore o toccando una colonna sullo schermo si leggono i due fattori, il prodotto e l'altezza, mentre si illumina anche la sua gemella $(y, x)$. Sulla diagonale si accendono anche le due colonne accanto, $(n-1, n+1)$ e $(n+1, n-1)$, il cui prodotto è il quadrato meno uno.

Con **Solo metà ($Y \ge X$)** restano piene soltanto le colonne sopra la diagonale: le altre diventano sagome trasparenti, perché la proprietà commutativa le ricostruisce. Anche il modello da stampare perde quella metà, e usa meno filamento.

Sotto ai controlli di vista c'è il pannello **Stampa 3D**: si scelgono la stampante (Bambu Lab A1 mini, A1 o P2S), il passo della cella ($8$, $10$ o $12\text{ mm}$) e la scala verticale (da $0{,}25\times$ a $1{,}5\times$). Se il modello non entra, l'app dice se è troppo alto o troppo largo, blocca l'export e propone **Adatta al piatto**. Il file `.3mf` per Bambu Studio o lo `.stl` è un solido unico e chiuso, con le colonne unite e separate solo da un leggero solco di $1\text{ mm}$: a ogni strato lo slicer vede una sola figura a gradini e stampa le pareti sul contorno, non attorno a ogni colonna.

## L'idea matematica: leggere le superfici dai numeri

Sulla tavola piatta le tabelline sembrano tutte uguali. In tre dimensioni la forma cambia e racconta quattro proprietà diverse:

- **Simmetria commutativa**: le colonne $(3, 8)$ e $(8, 3)$ valgono entrambe $3 \cdot 8 = 8 \cdot 3 = 24$, quindi sono alte uguali: $24 \div 10 = 2{,}4$ unità nella vista 3D, $24\text{ mm}$ nel modello stampato a scala $1\times$. La superficie è simmetrica rispetto alla diagonale.
- **Crescita lineare lungo una riga**: se si scorre una sola riga (per esempio la tabellina del $7$), ogni passo fa salire la colonna della stessa quantità ($\frac{7}{10}$). Gli scalini formano una scala dritta.
- **Crescita quadratica sulla diagonale**: attivando *Evidenzia quadrati perfetti ($X = Y$)*, le colonne lungo la diagonale valgono $\frac{x^2}{10}$ e disegnano una **parabola**.
- **Somma per differenza**: accanto alla diagonale, $(n-1)(n+1) = n^2 - 1$. Per esempio $6 \cdot 8 = 48$, una colonna appena più bassa di $7 \cdot 7 = 49$: è il trucco per calcolare a mente $19 \cdot 21 = 400 - 1$.

## Per prepararti alla verifica

- Prova a trovare senza leggere l'ispettore due colonne diverse (fuori dalla diagonale) che abbiano la stessa altezza.
- Confronta uno scalino lungo la riga del $6$ con il salto tra $(5, 5)$ e $(6, 6)$ sulla diagonale.

**Prova tu.** Con griglia $10 \times 10$, passo cella $10\text{ mm}$ e scala altezza $1\times$, quanto è alta la colonna $10 \times 10$ sopra la base da $2\text{ mm}$? E se dimezzi la scala altezza a $0{,}5\times$, la base cambia?

<details markdown="1"><summary>Soluzione</summary>

A scala $1\times$ la colonna $10 \times 10$ è alta $10 \cdot 10 = 100\text{ mm}$; aggiungendo la base da $2\text{ mm}$ l'altezza totale è $102\text{ mm}$. Dimezzando la scala altezza a $0{,}5\times$, la colonna scende a $50\text{ mm}$ ($52\text{ mm}$ totali), mentre la base resta di $10 \cdot 10 + 4 = 104\text{ mm}$ di lato.

</details>

## Come usarla in classe

Alla LIM conviene partire dalla griglia $10 \times 10$ senza i numeri sulle colonne: si ruota il modello di lato e si chiede alla classe dove si trova il punto più alto, perché i due bordi scendono allo stesso modo e che curva disegna la diagonale. Poi si riaccendono i numeri per verificare.

Il modello stampato in 3D con la scala compatta ($0{,}5\times$, circa $52\text{ mm}$ di altezza massima) si tocca con mano in officina ed è il ponte naturale verso i volumi di [Tetracubi 3D](../2026-11-23-tetracubi-un-cubo-in-pezzi-da-quattro/) e i percorsi di [FullControl Studio](../2026-11-23-fullcontrol-studio-il-vaso-e-un-percorso/). Le regole ed esercizi sono nella [scheda da stampare](/schede/tavola_pitagorica_3d.html). Per allenarsi nella Quest: **Somma per differenza**, **Il quadrato del 5**, **Raddoppia e dimezza**, **Potenze** e **La parabola**; i trucchi sono spiegati anche nella pagina del [calcolo mentale](/calcolo-mentale.html#somma-per-differenza).

Per vederla in un minuto c'è la [spiegazione animata](/content/apps/tavola_pitagorica_3d_spiegazione.html), che si apre anche dal pulsante **Spiegami come funziona** nel pannello: l'altezza delle colonne, la simmetria, la diagonale dei quadrati e la stampa con **Adatta al piatto**.

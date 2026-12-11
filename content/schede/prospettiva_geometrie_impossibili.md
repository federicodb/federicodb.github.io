---
attivita: prospettiva_geometrie_impossibili
figura: prospettiva_vista
didascalia: A sinistra quattro cubi in assonometria isometrica sembrano una sola fila; di fianco si vede che la coppia arancio sta una quota più in alto e un passo più in là, sulla stessa linea di vista.
---

## Ripasso

L'**assonometria isometrica** disegna lo spazio con tre assi a 120° e la stessa unità. Il disegno perde una dimensione: i punti sulla stessa **linea di vista**, la direzione $(1;\,1;\,1)$, cadono nello stesso punto. Così un cubo può sembrare attaccato a un altro che sta più in alto e più lontano: nel gioco vale ciò che si vede.

## Regole

- proiezione ($y$ verso l'alto, $Y$ dello schermo verso il basso): $X = (x - z)\cos 30^\circ$, $\;Y = (x + z)\sin 30^\circ - y$, con $\cos 30^\circ \approx 0{,}866$
- $(x;\,y;\,z)$ e $(x + t;\,y + t;\,z + t)$ hanno la stessa immagine
- chiave di una casella: $(x - y;\; z - y)$; due caselle sembrano attaccate se le chiavi differiscono di 1 in una sola coordinata
- rotazione di 90° attorno all'asse verticale: $(x;\,y;\,z) \to (z;\,y;\,-x)$

## Esercizi

1. Calcola la chiave dei cubi $A(2;\,0;\,1)$, $B(3;\,1;\,2)$ e $C(4;\,1;\,1)$. Quali due cadono nello stesso punto dello schermo?
2. Sullo schermo i cubi $P(1;\,0;\,0)$ e $Q(3;\,1;\,1)$ sembrano attaccati? Quanto distano davvero nello spazio?
3. Trova il punto dello schermo $(X;\,Y)$ in cui finisce $(2;\,1;\,0)$.
4. Il braccio di un ponte girevole parte da $(1;\,0;\,0)$. Applica quattro volte la rotazione di 90°: quali posizioni tocca e dove torna?

## Soluzioni

1. $A \to (2;\,1)$, $B \to (2;\,1)$, $C \to (3;\,0)$: $A$ e $B$ si sovrappongono, perché $B = A + (1;\,1;\,1)$.
2. Chiavi $(1;\,0)$ e $(2;\,0)$: differiscono di 1, quindi sì. $Q - P = (2;\,1;\,1)$, distanza $\sqrt{4 + 1 + 1} = \sqrt{6} \approx 2{,}45$.
3. $X = 2 \cdot 0{,}866 \approx 1{,}73$; $\;Y = 2 \cdot 0{,}5 - 1 = 0$.
4. $(1;\,0;\,0) \to (0;\,0;\,-1) \to (-1;\,0;\,0) \to (0;\,0;\,1) \to (1;\,0;\,0)$: torna all'inizio, perché $4 \cdot 90^\circ = 360^\circ$.

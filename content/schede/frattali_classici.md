---
attivita: frattali_classici
figura: sierpinski_triangolo
didascalia: Il triangolo di Sierpiński al livello 3: ogni triangolo ha tre copie di sé più piccole, e il triangolo di mezzo è vuoto.
---

## Ripasso

Un **frattale** si costruisce per livelli. Al livello $0$ c'è una figura semplice; a ogni livello ogni pezzo viene sostituito da copie più piccole della figura intera. Due numeri descrivono quasi tutto: quanti pezzi ci sono e di quanto si riduce ciascuno.

Se a ogni passo la figura viene divisa in $N$ copie, ciascuna ridotta di un fattore $s$ (cioè con lato $1/s$ del precedente), la **dimensione** è
$$D = \frac{\log N}{\log s}.$$
Per una retta divisa in tre parti uguali, $N = 3$ e $s = 3$: $D = 1$. Per un quadrato diviso in nove, $N = 9$ e $s = 3$: $D = 2$. Per un frattale $D$ non è un numero intero: la figura è più di una linea e meno di una superficie piena.

Nell'app ogni frattale ha il suo livello. Con lo zoom il livello sale da solo, così a ogni ingrandimento compaiono dettagli nuovi.

## Regole

- triangolo di Sierpiński: $N = 3$, $s = 2$, quindi $D = \frac{\log 3}{\log 2} \approx 1{,}585$
- tappeto di Sierpiński (Menger nel piano): $N = 8$, $s = 3$, quindi $D = \frac{\log 8}{\log 3} \approx 1{,}893$
- polvere di Cantor nel piano: $N = 4$, $s = 3$, quindi $D = \frac{\log 4}{\log 3} \approx 1{,}262$
- curva di Koch: $N = 4$, $s = 3$, quindi $D = \frac{\log 4}{\log 3} \approx 1{,}262$; a ogni livello la lunghezza si moltiplica per $\frac{4}{3}$
- curve di Peano e Hilbert: riempiono il quadrato, quindi $D = 2$

## Esercizi

1. Quanti triangoli ha il triangolo di Sierpiński al livello $4$?
2. Il triangolo iniziale ha lato $8$. Quanto vale il lato dei suoi triangoli al livello $3$?
3. Quanti quadrati ha il tappeto di Sierpiński al livello $2$? Quanta area resta piena dopo il primo livello, se il quadrato iniziale vale $1$?
4. Un segmento di lunghezza $1$ diventa, al primo livello della curva di Koch, quattro segmenti di lunghezza $\frac{1}{3}$. Quanto misura la curva al livello $2$?
5. La dimensione del triangolo di Sierpiński è più vicina a $1$ o a $2$? E quella della curva di Peano?

## Soluzioni

1. $3^4 = 81$ triangoli.
2. Ogni livello dimezza il lato: $8 \cdot \frac{1}{2^3} = 1$.
3. $8^2 = 64$ quadrati. Dopo il primo livello restano $8$ quadrati di lato $\frac{1}{3}$: area $8 \cdot \frac{1}{9} = \frac{8}{9}$, cioè il centro è vuoto per $\frac{1}{9}$.
4. Al livello $1$ la lunghezza è $4 \cdot \frac{1}{3} = \frac{4}{3}$. Al livello $2$ ogni segmento diventa quattro segmenti di un terzo: $\frac{4}{3} \cdot \frac{4}{3} = \frac{16}{9}$.
5. Il triangolo di Sierpiński ha $D \approx 1{,}585$: è più vicino a $2$ che a $1$ (distanze $0{,}415$ e $0{,}585$), ma non arriva a $2$. La curva di Peano ha $D = 2$.

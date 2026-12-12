---
attivita: caos_frattali
figura: orbita_complessa
didascalia: Ogni pixel è un numero complesso $c$: il colore dice dopo quanti passi la successione $z \to z^2 + c$ esce dal cerchio di raggio $2$.
---

## Ripasso

Un **numero complesso** si scrive $a + bi$, con $i^2 = -1$. Il piano complesso ha in orizzontale la parte reale $a$ e in verticale la parte immaginaria $b$. Il **modulo** è la distanza dall'origine: $|a + bi| = \sqrt{a^2 + b^2}$.

Un **processo iterativo** parte da un valore e applica sempre la stessa regola al risultato precedente. Nel frattale di Mandelbrot la regola è $z \to z^2 + c$, con $z_0 = 0$ e $c$ fissato per ogni pixel. Se il modulo di $z$ resta limitato per sempre, il punto $c$ sta nell'insieme e si colora di nero; se supera $2$, la successione è scappata e il colore dice dopo quanti passi.

Da questo nasce la **autosimilarità**: ingrandendo un bordo si ritrova una forma simile a quella di partenza, e così a ogni scala. Lo zoom dell'app arriva a circa $10^{30}$ volte, ma ogni ingrandimento richiede più passi per decidere se un punto scappa.

## Regole

- prodotto: $(a+bi)(c+di) = (ac - bd) + (ad + bc)i$
- modulo: $|z|^2 = a^2 + b^2$
- Mandelbrot: $z_{n+1} = z_n^2 + c$, con $z_0 = 0$
- Julia: $c$ è fisso e il pixel è il punto di partenza $z_0$
- radici di $z^3 = 1$: $1$, $\ -\tfrac{1}{2} + \tfrac{\sqrt{3}}{2}i$, $\ -\tfrac{1}{2} - \tfrac{\sqrt{3}}{2}i$

## Esercizi

1. Calcola $(1 + i)^2$.
2. Qual è il modulo di $3 + 4i$?
3. Con $c = 1$ e $z_0 = 0$ calcola $z_1, z_2, z_3$. A quale passo il modulo supera $2$?
4. Con $c = -1$ e $z_0 = 0$ calcola i primi quattro valori. Il punto $c = -1$ appartiene all'insieme di Mandelbrot? Perché?
5. Verifica che $1$ è una soluzione di $z^3 = 1$, poi che $-\tfrac{1}{2} + \tfrac{\sqrt{3}}{2}i$ lo è anche.

## Soluzioni

1. $(1+i)^2 = 1 + 2i + i^2 = 1 + 2i - 1 = 2i$.
2. $|3 + 4i| = \sqrt{9 + 16} = 5$.
3. $z_0 = 0$, $z_1 = 0^2 + 1 = 1$, $z_2 = 1^2 + 1 = 2$, $z_3 = 2^2 + 1 = 5$. Al passo $3$ il modulo supera $2$: il punto $c = 1$ esce dall'insieme.
4. $z_0 = 0$, $z_1 = -1$, $z_2 = (-1)^2 - 1 = 0$, $z_3 = -1$, e così via. I valori restano tra $-1$ e $0$: il modulo non supera mai $2$, quindi $c = -1$ appartiene all'insieme (è il centro di una zona nera della figura).
5. $1^3 = 1$. Per $z = -\tfrac{1}{2} + \tfrac{\sqrt{3}}{2}i$: $z^2 = \tfrac{1}{4} - \tfrac{\sqrt{3}}{2}i - \tfrac{3}{4} = -\tfrac{1}{2} - \tfrac{\sqrt{3}}{2}i$, poi $z^3 = z^2 \cdot z = \tfrac{1}{4} + \tfrac{3}{4} = 1$ (i termini immaginari si annullano).

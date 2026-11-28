---
attivita: sistemi_lineari_interattivi
figura: retta_pendenza
didascalia: Un sistema lineare 2×2 cerca i punti comuni a due rette: uno (incidenti), nessuno (parallele distinte) o infiniti (coincidenti).
---

## Ripasso

Un **sistema lineare** di due equazioni in due incognite,
$$\begin{cases} ax + by = c \\ a'x + b'y = c' \end{cases}$$
rappresenta due rette $r$ ed $s$ nel piano cartesiano. Risolvere il sistema significa trovare le coordinate $(x; y)$ dei punti che appartengono a entrambe le rette.

I tre casi possibili si riconoscono sia dal grafico sia dai determinanti $D = ab' - a'b$, $D_x = cb' - c'b$, $D_y = ac' - a'c$:

- **Determinato** ($D \neq 0$): le rette hanno pendenze diverse e si incontrano in un solo punto $P\left(\frac{D_x}{D}; \frac{D_y}{D}\right)$.
- **Impossibile** ($D = 0$ e almeno uno tra $D_x, D_y$ diverso da $0$): le rette sono parallele distinte, non si incontrano mai ($S = \varnothing$).
- **Indeterminato** ($D = D_x = D_y = 0$): le due equazioni descrivono la stessa retta ($\infty^1$ soluzioni).

## Regole

- determinanti: $D = ab' - a'b$, $\;D_x = cb' - c'b$, $\;D_y = ac' - a'c$
- criterio dei rapporti (con denominatori non nulli): $\frac{a}{a'} \neq \frac{b}{b'}$ determinato; $\frac{a}{a'} = \frac{b}{b'} \neq \frac{c}{c'}$ impossibile; $\frac{a}{a'} = \frac{b}{b'} = \frac{c}{c'}$ indeterminato

## Esercizi

1. Classifica e risolvi il sistema $\begin{cases} 2x + y = 1 \\ x + 3y = -7 \end{cases}$ con il metodo di Cramer e verifica con la sostituzione.
2. Per quale valore di $k$ il sistema $\begin{cases} x - 2y = 2 \\ 2x + ky = 5 \end{cases}$ è impossibile?
3. Perché il sistema $\begin{cases} 2x - y = 1 \\ 4x - 2y = 2 \end{cases}$ ha infinite soluzioni? Che cosa vedi sul piano cartesiano?
4. Se due rette hanno equazioni $y = 3x - 1$ e $y = 3x + 4$, senza fare conti: quante soluzioni ha il sistema?

## Soluzioni

1. $D = 2\cdot 3 - 1\cdot 1 = 5$, $D_x = 1\cdot 3 - (-7)\cdot 1 = 10$, $D_y = 2\cdot(-7) - 1\cdot 1 = -15$. Quindi $x = 2$, $y = -3$, punto $P(2; -3)$.
2. Serve $D = 1\cdot k - 2\cdot(-2) = k + 4 = 0$, cioè $k = -4$ (con $k = -4$, i termini noti danno $2/5 \neq 1/2$, quindi rette parallele distinte).
3. La seconda equazione è il doppio della prima: le due rette coincidono, ogni punto della retta è soluzione.
4. Nessuna ($S = \varnothing$): hanno lo stesso coefficiente angolare $m = 3$ e intercette diverse ($-1 \neq 4$), quindi sono parallele distinte.

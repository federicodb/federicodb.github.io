---
attivita: arcade_challenge_scomposizioni_ii
figura: ruffini_schema
didascalia: Lo schema di Ruffini con la radice $1$: il primo coefficiente scende, poi si moltiplica per la radice e si somma in colonna. Il resto $0$ dice che $x - 1$ è un fattore.
---

## Ripasso

Quando nessuna tecnica rapida funziona e il grado è $3$ o più, si cerca una radice intera fra i divisori del termine noto, provandoli in ordine. Se $P(a) = 0$, allora $x - a$ è un fattore e lo schema di Ruffini dà l'altro. Con i polinomi già scomposti, MCD e mcm si fanno come con i numeri; nelle frazioni algebriche il denominatore comune è il mcm, e le condizioni di esistenza si leggono sul denominatore di partenza.

## Regole

- Candidati: i divisori del termine noto, con il segno $+$ e con il segno $-$
- $P(a) = 0 \iff (x - a)$ è un fattore di $P(x)$
- MCD: fattori comuni, ciascuno con l'esponente minore
- mcm: tutti i fattori, ciascuno con l'esponente maggiore
- Si semplificano solo i fattori, mai i termini di una somma

## Esercizi

1. Scomponi $x^3 - 7x + 6$ con la regola di Ruffini.
2. Calcola MCD e mcm di $2(x - 1)^2(x + 2)$ e $6(x - 1)(x + 2)^2$.
3. Semplifica $\dfrac{x^2 - 4}{x^2 + x - 6}$ e scrivi le condizioni di esistenza.

## Soluzioni

1. $P(1) = 1 - 7 + 6 = 0$. Con lo schema (coefficienti $1, 0, -7, 6$) si ottiene $x^2 + x - 6$, quindi $(x - 1)(x - 2)(x + 3)$.
2. MCD $= 2(x - 1)(x + 2)$, mcm $= 6(x - 1)^2(x + 2)^2$.
3. $\dfrac{(x - 2)(x + 2)}{(x - 2)(x + 3)} = \dfrac{x + 2}{x + 3}$ con $x \neq 2$ e $x \neq -3$.

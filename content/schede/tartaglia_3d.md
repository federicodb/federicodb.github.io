---
attivita: tartaglia_3d
figura: tartaglia
didascalia: Ogni numero del triangolo è la somma dei due che ha sopra; la riga n contiene i coefficienti di (a + b)ⁿ e la sua somma è 2ⁿ.
---

## Ripasso

Nel **triangolo di Tartaglia** le righe si contano da $0$, e così i posti dentro ogni riga. Il numero della riga $n$ al posto $k$ si scrive $\binom{n}{k}$. Ai lati c'è sempre $1$; dentro, ogni numero è la somma dei due che ha sopra.

Nella versione 3D ogni numero diventa una colonna. In **scala lineare** l'altezza è proporzionale al numero; in **scala logaritmica** ogni $\times 10$ fa salire la colonna di $2$ unità, così si vedono insieme i numeri piccoli dei lati e quelli grandi al centro.

Dal triangolo si leggono molte regolarità:

- la riga $n$ contiene i coefficienti di $(a+b)^n$: per esempio $(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$;
- la somma della riga $n$ è $2^n$, perché $(1+1)^n = 2^n$;
- $\binom{n}{k}$ conta in quanti modi si scelgono $k$ oggetti fra $n$;
- scendendo lungo una diagonale dal lato, la somma dei numeri è il numero appena sotto, spostato di un posto (la **mazza da hockey**);
- sommando lungo le diagonali poco inclinate si ottengono i numeri di **Fibonacci**;
- colorando solo i numeri dispari compare il **triangolo di Sierpiński**.

## Regole

- regola della somma: $\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}$
- simmetria: $\binom{n}{k} = \binom{n}{n-k}$
- somma di una riga: $\binom{n}{0} + \binom{n}{1} + \dots + \binom{n}{n} = 2^n$
- binomio: $(a+b)^n = \binom{n}{0}a^n + \binom{n}{1}a^{n-1}b + \dots + \binom{n}{n}b^n$

## Esercizi

1. Scrivi la riga $5$ del triangolo partendo dalla riga $4$: $1\ 4\ 6\ 4\ 1$.
2. Quanto vale la somma della riga $6$? Rispondi senza scrivere la riga.
3. Sviluppa $(a+b)^4$ usando la riga giusta del triangolo.
4. Calcola $1 + 2 + 3 + 4$ e trova nel triangolo il numero che la mazza da hockey indica come risultato.
5. Fra $5$ compagni se ne scelgono $2$ per portare il registro. In quanti modi diversi?

## Soluzioni

1. $1\ 5\ 10\ 10\ 5\ 1$: per esempio $10 = 4 + 6$.
2. $2^6 = 64$.
3. $(a+b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$.
4. $1 + 2 + 3 + 4 = 10$: sono i numeri della diagonale del posto $1$, dalla riga $1$ alla riga $4$; la somma è $\binom{5}{2} = 10$.
5. $\binom{5}{2} = 10$ modi.

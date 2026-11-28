---
attivita: tavola_pitagorica_3d
figura: multipli_mcm
didascalia: Ogni prodotto x · y è simmetrico rispetto alla diagonale dei quadrati x²: cambiare l'ordine dei fattori non cambia l'altezza della colonna.
---

## Ripasso

Nella **tavola pitagorica 3D**, ogni casella $(x, y)$ diventa una colonna di altezza proporzionale al prodotto: $h = \frac{x \cdot y}{10}$. Questa scelta rende visibili nello spazio tre fatti algebrici che sulla griglia piatta restano nascosti:

- **Proprietà commutativa**: le celle $(x, y)$ e $(y, x)$ hanno sempre la stessa altezza, perché $x \cdot y = y \cdot x$. La tavola è simmetrica rispetto alla diagonale principale.
- **Crescita lineare su una riga**: se si fissa $x$ (una singola tabellina), l'altezza cresce a gradini costanti di $\frac{x}{10}$.
- **Crescita quadratica sulla diagonale**: lungo la diagonale $x = y$, l'altezza vale $\frac{x^2}{10}$ e disegna una parabola nello spazio.

Per la stampa 3D in millimetri, con passo cella $p$ e scala verticale $s$, la base misura $(N \cdot p + 4)\text{ mm}$ di lato e la colonna più alta raggiunge $(N^2 \cdot s)\text{ mm}$ sopra la base.

## Regole

- altezza della colonna nel modello: $h(x,y) = \frac{x \cdot y}{10}$
- simmetria rispetto alla diagonale: $h(x,y) = h(y,x)$
- diagonale principale ($x = y$): $h(x,x) = \frac{x^2}{10}$ (crescita quadratica)

## Esercizi

1. Nella tavola $10 \times 10$, quali due colonne diverse dalla diagonale hanno entrambe altezza $2{,}4$ unità?
2. Di quanto sale l'altezza passando da $(7, 5)$ a $(7, 6)$? E passando da $(5, 5)$ a $(6, 6)$ sulla diagonale?
3. Imposti l'esportazione 3MF con griglia $12 \times 12$, passo cella $10\text{ mm}$ e scala altezza $1\times$. Qual è l'altezza della colonna $12 \times 12$ sopra la base da $2\text{ mm}$? Entra sul piatto della Bambu Lab A1 mini ($180 \times 180 \times 180\text{ mm}$)?
4. Perché su una riga fissata gli scalini sono tutti uguali, mentre sulla diagonale diventano sempre più alti?

## Soluzioni

1. Tutte le coppie con prodotto $24$: ad esempio $(3, 8)$ e $(8, 3)$, oppure $(4, 6)$ e $(6, 4)$.
2. Sulla riga del $7$ sale di $\frac{7}{10} = 0{,}7$ unità. Sulla diagonale passa da $2{,}5$ a $3{,}6$: sale di $1{,}1$ unità.
3. La colonna vale $12 \cdot 12 \cdot 1 = 144\text{ mm}$; con la base da $2\text{ mm}$ l'altezza totale è $146\text{ mm}$. Il lato è $12 \cdot 10 + 4 = 124\text{ mm}$, quindi entra nella A1 mini.
4. Perché su una riga fissata $y = k \cdot x$ è una funzione lineare con pendenza costante $k$, mentre sulla diagonale $y = x^2$ cresce con il quadrato di $x$.

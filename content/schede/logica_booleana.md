---
attivita: logica_booleana
figura: logica_tavola
didascalia: Tavola di verità dei tre connettivi principali: nota che l'implicazione p ⇒ q è falsa solo nel caso (V, F).
---

## Ripasso

Una **proposizione logica** è una frase di cui si può stabilire con certezza se è **vera** ($V$) oppure **falsa** ($F$). I connettivi collegano più proposizioni dentro regolamenti, ricerche digitali (`AND`, `OR`, `NOT`), circuiti di sicurezza e ragionamenti matematici.

## Regole

- $\neg p$: negazione (*non* $p$), inverte $V \leftrightarrow F$
- $p \land q$: congiunzione (*e*), vera solo se entrambe sono vere
- $p \lor q$: disgiunzione (*o*), vera se almeno una è vera
- $p \Rightarrow q$: implicazione (*se $p$, allora $q$*), falsa solo se $p = V$ e $q = F$; equivale a $\neg q \Rightarrow \neg p$
- Leggi di De Morgan: $\neg(p \land q) \equiv \neg p \lor \neg q$ e $\neg(p \lor q) \equiv \neg p \land \neg q$

## Esercizi

1. Con $p$ **vera** e $q$ **falsa**, calcola il valore di $\neg p \lor q$, $p \land \neg q$ e $p \Rightarrow q$.
2. Scrivi la negazione della frase: «Tutti gli studenti hanno consegnato il progetto e superato la prova».

## Soluzioni

1. $\neg p \lor q = F \lor F = F$; $\ p \land \neg q = V \land V = V$; $\ p \Rightarrow q = F$.
2. «Almeno uno studente non ha consegnato il progetto oppure non ha superato la prova».

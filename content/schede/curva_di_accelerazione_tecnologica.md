---
attivita: curva_di_accelerazione_tecnologica
figura: scala_log
didascalia: In scala logaritmica ogni tacca moltiplica per 10: fenomeni che coprono milioni di anni e pochi mesi diventano leggibili sullo stesso grafico.
---

## Ripasso

Quando si rappresentano eventi che vanno da milioni di anni fa a pochi mesi fa, una **scala lineare** schiaccia quasi tutta la storia in un punto vicino all'origine. Una **scala logaritmica** invece assegna la stessa distanza a ogni fattore $10$ (da $1$ a $10$, da $10$ a $100$, da $100$ a $1000$).

Se sia l'asse orizzontale (tempo trascorso $t$) sia l'asse verticale (intervallo $\Delta t$ tra un salto e il successivo) sono in scala logaritmica (**grafico log-log**), una relazione a legge di potenza $\Delta t \propto t^b$ appare come una **retta**:

$$\log_{10}(\Delta t) = a + b \log_{10}(t)$$

Il coefficiente $R^2$ misura quanto i punti reali si avvicinano a quella retta (più $R^2$ è vicino a $1$, più l'andamento è regolare).

## Regole

- scala logaritmica in base $10$: aumentare di $1$ unità sul grafico significa moltiplicare per $10$ il valore reale
- legge di potenza in log-log: $\Delta t = 10^a \cdot t^b \iff \log_{10}(\Delta t) = a + b\log_{10}(t)$

## Esercizi

1. Su un asse logaritmico in base $10$, qual è la distanza in decadi tra $100$ anni fa e $100\,000$ anni fa? E tra $1$ anno fa e $1000$ anni fa?
2. Perché passando dalla vista *Log* alla vista *Lineare* tutte le tappe dall'era digitale a oggi sembrano sovrapposte?
3. Se in un modello $\Delta t$ si dimezza a ogni salto ($1000$, $500$, $250$, $125$ anni), dopo quanti salti l'intervallo scende sotto i $100$ anni?
4. In una regressione log-log ottieni $R^2 = 0{,}92$. Significa che i punti seguono esattamente una legge matematica o che c'è una tendenza molto forte ma con scarti reali?

## Soluzioni

1. $\log_{10}(100\,000) - \log_{10}(100) = 5 - 2 = 3$ decadi. Tra $1$ e $1000$ anni fa sono ancora $3$ decadi ($\log_{10} 1000 - \log_{10} 1 = 3$).
2. Perché rispetto a $2{,}6$ milioni di anni, gli ultimi $80$ anni occupano circa lo $0{,}003\%$ della larghezza totale del grafico.
3. Dopo $4$ salti: $1000 \to 500 \to 250 \to 125 \to 62{,}5$ anni.
4. Indica una tendenza molto forte, ma non esatta: i dati storici hanno sempre oscillazioni e rumore rispetto al modello ideale.

---
titolo: Pista di Parabole: la formula diventa una rotaia
data: 2026-12-05
descrizione: Un gioco in cui ogni numero della parabola sposta, apre o taglia la pista delle biglie, fino a prendere tutte le stelle.
attivita: pista_parabole
copertina: media/pista-parabole-volo.png
stato: bozza
---

## Cosa è

**Pista di Parabole** è un gioco nuovo. Sul piano cartesiano c'è una rotaia a forma di parabola; premendo **Lancia** una cascata di biglie cade da un portale, rotola sulla rotaia e deve passare su tutte le stelle. Per riuscirci si cambiano i numeri dell'equazione.

I dodici livelli sono divisi in quattro capitoli:

- **forma del vertice**: si muovono $k$, poi $h$, poi $a$;
- **forma classica**: $c$ sull'asse $y$, il vertice calcolato a mente, le radici con la scomposizione;
- **domini e salti**: la pista si taglia e le biglie volano;
- **sfide**: due piste insieme, lo spartiacque, due cascate da guidare.

In alcuni livelli, prima di lanciare, si risponde a una domanda: «se diminuisci $k$ di 3, che cosa succede?». Un grafico segue la quota e la velocità della prima biglia. Con **Nuovo set** i numeri cambiano e la difficoltà resta la stessa. **Spiegami** apre una spiegazione animata di poco più di un minuto, anche solo per il capitolo del livello in corso.

## L'idea matematica

La stessa parabola si scrive in tre modi, e ognuno risponde a una domanda diversa. Prendiamo $y = 0{,}5(x-2)^2 - 1$:

- dalla **forma del vertice** si legge $V(2;\,-1)$: è la parabola $y = 0{,}5x^2$ spostata di 2 a destra e di 1 in giù;
- sviluppando si ottiene la **forma classica** $y = 0{,}5x^2 - 2x + 1$: per $x = 0$ resta $c = 1$, il punto in cui la pista taglia l'asse $y$, e il vertice torna da $x_V = -\frac{b}{2a} = \frac{2}{1} = 2$;
- la **forma scomposta** serve quando le stelle sono sull'asse $x$: $y = 0{,}5(x+2)(x-4)$ vale zero in $x = -2$ e in $x = 4$.

Il gioco aggiunge un po' di fisica. Dove il **dominio** finisce, la biglia prosegue per inerzia e in volo disegna un'altra parabola, come ogni corpo lanciato. Sulla rotaia la biglia rotola: una parte dell'energia la fa girare, e così accelera i $\frac{5}{7}$ di quanto farebbe scivolando. Nel grafico la velocità è massima proprio quando la quota è minima: l'altezza persa diventa velocità.

## Per prepararti alla verifica

- Prima di toccare un numero, **prevedi** dove andrà la pista e poi controlla con **Lancia**. Ripeti con la forma classica: è lì che servono $-\frac{b}{2a}$ e $c$.
- Da sapere: leggere il vertice dalla forma $a(x-h)^2 + k$, passare dalla forma scomposta a quella classica, riconoscere dal segno di $a$ se la parabola è una coppa o un tetto.
- **Attenzione al segno di $h$**: in $(x+3)^2$ il vertice è in $x = -3$, non in $x = 3$.

**Prova tu.** Due stelle stanno sull'asse $x$, in $x = -1$ e in $x = 3$. Scrivi in forma classica la parabola con $a = 0{,}5$ che passa di lì e trova il suo vertice.

<details markdown="1"><summary>Soluzione</summary>

$y = 0{,}5(x+1)(x-3) = 0{,}5(x^2 - 2x - 3) = 0{,}5x^2 - x - 1{,}5$.

Il vertice sta a metà fra le radici: $x_V = \frac{-1+3}{2} = 1$, e $y_V = 0{,}5 \cdot 2 \cdot (-2) = -2$. Quindi $V(1;\,-2)$.

</details>

## Come usarla in classe

- **Alla LIM**, il livello 1 con la domanda «prevedi»: la classe vota la risposta prima del lancio.
- **A coppie**, i capitoli 1 e 2: uno sceglie i numeri e l'altro deve dire, prima del lancio, dove sarà il vertice.
- **Sul telefono**, i livelli dal 7 in poi, per chi ha già sicure le due forme.
- Con lo stesso set (stesso numero di set per tutti) le parabole sono uguali per tutta la classe e i risultati si possono confrontare.

Per allenarsi: **La parabola**, **Equazioni di secondo grado**, **Scomposizioni**.

## A cosa fare attenzione

- **Il segno dentro la parentesi**: $(x-h)$ con $h$ negativo diventa $(x+|h|)$. È il primo errore del capitolo 1.
- **Provare a caso con i cursori** porta lontano nei primi livelli, ma non nel capitolo 2: lì conviene chiedere il conto a mente prima del lancio.
- **Più piccolo $|a|$, più larga la coppa**: molti si aspettano il contrario.

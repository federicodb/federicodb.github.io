---
titolo: Pista di Funzioni: la formula diventa una rotaia
data: 2026-12-07
descrizione: Un gioco in cui ogni numero di una retta, di una parabola o di un'altra funzione sposta, apre o taglia la pista delle biglie, fino a prendere tutte le stelle.
attivita: pista_funzioni
copertina: media/pista-funzioni-volo.png
---

## Cosa è

**Pista di Funzioni** è un gioco. Sul piano cartesiano c'è una rotaia che è il grafico di una funzione; premendo **Lancia** una cascata di biglie cade da un portale, rotola sulla rotaia e deve passare su tutte le stelle. Per riuscirci si cambiano i numeri della formula.

È nata da Pista di Parabole: alle parabole si sono aggiunti i livelli sulle rette prima e quelli sulle altre funzioni dopo. Il percorso è unico, 25 livelli in tre mondi:

- **rette**: la pendenza $m$, la quota $q$, la retta per due punti, un trampolino con il dominio, due rampe parallele;
- **parabole**: forma del vertice, forma classica, radici con la scomposizione, domini e salti, due piste insieme;
- **funzioni**: modulo, razionali intere e fratte, irrazionali intere e fratte, seno e coseno, e un ultimo livello in cui vale tutto.

Il percorso va in ordine, ma da **Vai a** si salta subito a un argomento, e **Un altro così** dà un altro livello dello stesso tipo per approfondire. I livelli sono **sempre nuovi**: i numeri si estraggono a ogni partita e il gioco ricorda quelli già visti per non riproporli. Per dare a tutta la classe gli stessi livelli si apre il gioco con `?seme=` seguito da un numero.

Nel mondo delle funzioni si può scrivere qualsiasi formula: `abs(x - 2)`, `3/sqrt(x + 1)`, `2 sin(x) - 1`. Il gioco usa **nerdamer**, una libreria di calcolo simbolico, per riconoscere di che funzione si tratta e trasformare i suoi numeri in cursori: $a$, $h$ e $k$ per le famiglie, i coefficienti per i polinomi. **Spiegami** apre una spiegazione animata di un minuto e mezzo, anche solo per l'argomento del livello in corso.

## L'idea matematica

Lo stesso schema vale per tutte le piste: $y = a \cdot f(x - h) + k$. Il numero $h$ sposta la curva in orizzontale (con il segno al contrario), $k$ in verticale, $a$ la allunga o la ribalta. Una parabola $y = 0{,}5(x-2)^2 - 1$, un modulo $y = 0{,}5|x-2| - 1$ e una radice $y = 0{,}5\sqrt{x-2} - 1$ partono tutte dal punto $(2;\,-1)$.

Nella retta $y = mx + q$ la pendenza dice quanto si sale a ogni passo in avanti, e $q$ è la quota in cui la pista taglia l'asse $y$. La parabola si scrive in tre modi, e ognuno risponde a una domanda diversa: la **forma del vertice** dà $V(h;\,k)$, la **forma classica** dà $c$ sull'asse $y$ e $x_V = -\frac{b}{2a}$, la **forma scomposta** dà le radici.

Le altre funzioni portano il **dominio** dentro la formula. In $y = \frac{4}{x+2}$ la pista si spezza in $x = -2$, dove il denominatore vale zero; in $y = 2\sqrt{5-x}$ esiste solo per $x \le 5$. Dove il dominio finisce, la biglia prosegue per inerzia e in volo disegna una parabola, come ogni corpo lanciato. Sulla rotaia la biglia rotola: una parte dell'energia la fa girare, e così accelera i $\frac{5}{7}$ di quanto farebbe scivolando.

## Per prepararti alla verifica

- Prima di toccare un numero, **prevedi** dove andrà la pista e poi controlla con **Lancia**. Con **Un altro così** ripeti lo stesso tipo di livello finché lo risolvi al primo lancio.
- Da sapere: calcolare la pendenza da due punti; leggere il vertice dalla forma $a(x-h)^2 + k$; passare dalla forma scomposta a quella classica; scrivere le condizioni di esistenza di una frazione e di una radice.
- **Attenzione al segno di $h$**: in $(x+3)^2$, in $|x+3|$ e in $\sqrt{x+3}$ il punto di partenza è in $x = -3$, non in $x = 3$.

**Prova tu.** Una stella sta in $(1;\,2)$ e un'altra in $(5;\,3)$. La pista è $y = a\sqrt{x-h} + k$ e parte dalla prima stella. Quanto vale $a$?

<details markdown="1"><summary>Soluzione</summary>

La pista parte dal punto $(h;\,k)$, quindi $h = 1$ e $k = 2$: $y = a\sqrt{x-1} + 2$.

Passa per $(5;\,3)$: $3 = a\sqrt{5-1} + 2$, cioè $2a = 1$, quindi $a = 0{,}5$. La pista è $y = 0{,}5\sqrt{x-1} + 2$.

</details>

## Come usarla in classe

- **Alla LIM**, il primo livello di ogni mondo con la domanda «prevedi»: la classe vota la risposta prima del lancio.
- **A coppie**, con **Vai a** sull'argomento della lezione: uno sceglie i numeri e l'altro deve dire, prima del lancio, dove passerà la pista.
- **Sul telefono** la pista resta ferma in alto e i cursori stanno subito sotto: si gioca senza scorrere fra sezioni lontane.
- Con lo stesso `?seme=` i livelli sono uguali per tutta la classe e i risultati si possono confrontare.

Per allenarsi: **Funzioni lineari**, **Pendenza di una retta**, **Rette parallele e perpendicolari**, **La parabola**, **Equazioni di secondo grado**, **Scomposizioni**.

## A cosa fare attenzione

- **Il segno dentro la parentesi**: $(x-h)$ con $h$ negativo diventa $(x+|h|)$. È l'errore più frequente, in tutti e tre i mondi.
- **Provare a caso con i cursori** porta lontano nei primi livelli, ma non nelle funzioni fratte: lì conviene trovare prima dove la pista si spezza.
- **Più piccolo $|a|$, più larga la coppa**: molti si aspettano il contrario.

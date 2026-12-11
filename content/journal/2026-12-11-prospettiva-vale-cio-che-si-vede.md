---
titolo: Prospettiva: vale ciò che si vede
data: 2026-12-11
descrizione: Un gioco di geometrie impossibili in proiezione isometrica, dove due cubi lontani si toccano sullo schermo, e quello che allena nel curricolo.
attivita: prospettiva_geometrie_impossibili
copertina: media/prospettiva-vespro-a-meta.png
---

## Cosa è

Un gioco a livelli: si porta una viandante e la sua lucciola fino al varco di luce, sopra architetture sospese nel cielo. La regola è una sola: **vale ciò che si vede**. Due blocchi che sullo schermo sembrano attaccati sono collegati, anche se nello spazio stanno a quote diverse; se una faccia ne copre un'altra, di lì non si passa.

Per aprire la strada si girano manovelle (ponti girevoli, ponti lunghi, ascensori, carrelli) e si sale su piastre a pressione. Ci sono nove set, dal Prologo disegnato a mano fino a Zenit, più una modalità infinita. Ogni livello è costruito da un algoritmo e controllato da un risolutore, che conta il numero minimo di azioni: il gioco lo mostra accanto alle azioni usate. Ci sono anche **Annulla**, un **Suggerimento** che indica la prossima mossa giusta e il pulsante **Spiegami**, con un'animazione di un minuto sulla matematica del gioco.

## L'idea matematica

Lo schermo disegna lo spazio in **assonometria isometrica**: il punto $(x;\,y;\,z)$, con $y$ verso l'alto, finisce in $X = (x - z)\cos 30^\circ$, $Y = (x + z)\sin 30^\circ - y$. Se un cubo avanza di $(1;\,1;\,1)$, $X$ e $Y$ non cambiano: sale e si allontana, ma sullo schermo resta fermo. La profondità si perde.

Per questo il gioco dà a ogni casella una **chiave** $(x - y;\; z - y)$. Il cubo $(1;\,0;\,0)$ ha chiave $(1;\,0)$, il cubo $(3;\,1;\,1)$ ha chiave $(3 - 1;\; 1 - 1) = (2;\,0)$. Le chiavi differiscono di 1: sullo schermo i due cubi si toccano, e la viandante passa.

![La chiave delle caselle nella spiegazione animata: (1; 0) e (2; 0) si toccano, di fianco si vedono le due quote](media/prospettiva-spiegazione-chiave.png)

## Per prepararti alla verifica

- Prima di girare una manovella prevedi dove andrà il ponte: ogni giro è una rotazione di $90^\circ$, $(x;\,y;\,z) \to (z;\,y;\,-x)$, e dopo quattro giri si torna all'inizio.
- Prova a battere il minimo: se usi più azioni, rigioca e cerca quella che hai sprecato. **Annulla** ti riporta indietro di una mossa.
- Nella **Guida**, alla voce «Perché funziona», trovi le formule della proiezione; con **Spiegami** le vedi in movimento.

**Prova tu.** Il cubo $A(2;\,0;\,0)$ e il cubo $B(4;\,1;\,2)$ sullo schermo si toccano? E quale cubo a quota $1$ cade esattamente sopra $A$?

<details markdown="1"><summary>Soluzione</summary>

Chiave di $A$: $(2 - 0;\; 0 - 0) = (2;\,0)$. Chiave di $B$: $(4 - 1;\; 2 - 1) = (3;\,1)$. Le chiavi differiscono di 1 in **tutte e due** le coordinate: i cubi si toccano solo per uno spigolo, quindi non sono collegati.

Sopra $A$ cade il cubo spostato di $(1;\,1;\,1)$: $(3;\,1;\,1)$, che ha la stessa chiave $(2;\,0)$.

</details>

## Come usarla in classe

Alla LIM si può partire dal Prologo: tre livelli brevi, uno per meccanismo. Prima di toccare, la classe dice ad alta voce quale manovella girare e quante volte; poi si confronta con il minimo. Per giocare tutti gli stessi livelli basta aggiungere all'indirizzo `?seme=` con un numero, oppure `?set=alba&livello=3` per aprire un livello preciso. In coppia, sul telefono, uno gioca e l'altro tiene il conto delle azioni e propone quella dopo: chi arriva al minimo spiega la strada all'altra coppia. Regole ed esercizi sono nella [scheda da stampare](/schede/prospettiva_geometrie_impossibili.html); per allenarsi nella Quest c'è **Solidi e volumi**. Chi vuole passare dai cubi disegnati a quelli stampati trova [Tetracubi 3D](/content/apps/tetracubi_3d.html).

## Che cosa allena, nel curricolo

Il gioco tocca più competenze di quelle che si aspettano da un puzzle. Le voci sono quelle del profilo del professionale (D.Lgs. 61/2017) usate nella pagina delle competenze.

- **Modelli geometrici e configurazioni spaziali** (MAT_C4): leggere un solido da un disegno in assonometria, la stessa vista dei disegni tecnici, dei manuali di montaggio e dei programmi CAD.
- **Geometria euclidea e analitica** (MAT_K3) e **proprietà geometriche in contesti operativi** (MAT_A4): coordinate nello spazio, quote, rotazioni di $90^\circ$ attorno a un asse.
- **Linguaggio e metodi della matematica** (MAT_C1): una formula, quella della proiezione, spiega perché l'illusione funziona; la chiave $(x - y;\; z - y)$ riassume in due numeri un intero allineamento di cubi.
- **Pensiero razionale per risolvere problemi** (MAT_C2) e **problem solving** (SOFT_2): pianificare una sequenza di azioni, scartare i congegni esca, confrontarsi con il minimo.
- **Competenza digitale** e **coding e simulazioni** (CIT_4, IND_C2): il risolutore è una ricerca in ampiezza su un grafo, i livelli nascono da un algoritmo con un seme.
- **Imparare a imparare** (CIT_5): Annulla, Suggerimento e il minimo dichiarato invitano a riprovare invece di tirare a indovinare.
- **Consapevolezza culturale** (CIT_8): le stesse illusioni stanno nelle stampe di M. C. Escher, come *Belvedere* e *Cascata*, e nel triangolo di Penrose.

## A cosa fare attenzione

- Due caselle «in diagonale» sullo schermo non sono collegate: serve un lato in comune, non uno spigolo.
- Una casella coperta anche solo in parte da un blocco davanti non si raggiunge, anche se sembra a un passo.
- Le piastre si azionano salendoci: non si attraversano, e ogni volta valgono un'azione.
- Il minimo conta manovelle e piastre, non i passi: camminare tanto non è un errore.

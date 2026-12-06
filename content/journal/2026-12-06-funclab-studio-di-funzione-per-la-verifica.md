---
titolo: FuncLab cambia: lo studio di funzione si controlla da solo
data: 2026-12-06
descrizione: La nuova versione di FuncLab disegna le formule all'istante, trova da sola asintoti, zeri ed estremi, ha derivate, integrali e una modalità sfida con la formula nascosta: ecco come usarla per ripassare prima di una verifica.
attivita: functions_lab_008, math_underground003_4el
copertina: media/funclab-asintoti-e-sfida.png
---

## Cosa è cambiato

**FuncLab** si è rinnovato. Le novità principali:

- **Le formule si disegnano subito.** Si scrive `(x^2-4)/(x-1)` e il grafico compare all'istante, senza aspettare l'intelligenza artificiale. Le descrizioni a parole («una parabola con vertice in…») passano ancora dall'AI.
- **Studio automatico.** La scheda della funzione elenca gli asintoti (verticali, orizzontali, obliqui) e, nella vista, gli zeri, i massimi, i minimi, i flessi e le intersezioni. Un clic su un punto lo centra; **Chiedi al tutor di questo punto** apre una domanda proprio lì.
- **Parametri.** Con `a*x^2+b*x+c` compaiono tre cursori, e la parabola cambia mentre si muovono.
- **Funzioni a tratti e domini**: `x^2 per x<0; x+1 per x>=0`, oppure `sin(2x) con x compreso fra -5 e 5`.
- **Calcolo**: derivata prima e seconda, primitiva, integrale definito, somme di Darboux, rapporto incrementale (la secante che diventa tangente), polinomio di Taylor, area tra due curve.
- **Modalità sfida**: la formula sparisce dalla scheda, resta il grafico. Il tutor chiede di dedurla e dà indizi su richiesta.
- **Link e immagine**: la configurazione si copia in un link, il grafico si scarica in PNG.
- Il tema chiaro o scuro segue quello del sito.

![FuncLab con $f(x) = \frac{x^2 - 4}{x - 1}$: lo studio automatico trova l'asintoto verticale $x = 1$, l'asintoto obliquo $y = x + 1$, gli zeri e l'intersezione con l'asse $y$](media/funclab-asintoti-e-sfida.png)

## L'idea matematica

Prendiamo $f(x) = \frac{x^2 - 4}{x - 1}$.

- **Dominio**: il denominatore non può valere zero, quindi $x \neq 1$.
- **Zeri**: $x^2 - 4 = 0$, cioè $x = -2$ e $x = 2$. **Asse $y$**: $f(0) = \frac{-4}{-1} = 4$.
- **Asintoto verticale**: in $x = 1$ il denominatore si annulla e il numeratore no ($1 - 4 = -3$): il grafico sale o scende senza limite.
- **Asintoto obliquo**: il numeratore ha grado uno in più del denominatore. Si divide: $x^2 - 4 = (x - 1)(x + 1) - 3$, quindi $f(x) = x + 1 - \frac{3}{x - 1}$. Quando $x$ è grande, la frazione diventa piccolissima e il grafico si avvicina alla retta $y = x + 1$.

FuncLab trova le stesse quattro cose. Il punto è arrivarci prima con i conti.

## Per prepararti alla verifica

- **Prima i conti, poi il grafico.** Fai lo studio sul quaderno: dominio, zeri, intersezione con l'asse $y$, asintoti, segno. Poi scrivi la formula in FuncLab e confronta con la scheda: ogni differenza è un errore da capire, tuo o della macchina.
- **Gioca alla sfida.** Fatti mandare da un compagno un link in modalità sfida e ricostruisci la formula guardando zeri, asintoti e simmetrie. Chiedi indizi al tutor solo quando sei bloccato.
- **Usa i cursori** con `a*x^2+b*x+c`: prevedi dove andrà il vertice quando cambi $b$, poi controlla.
- **Attenzione**: l'asintoto verticale c'è solo se il numeratore **non** si annulla nello stesso punto. In $\frac{x^2 - 1}{x - 1}$ in $x = 1$ c'è un buco, non un asintoto.

**Prova tu.** Studia $g(x) = \frac{x^2 - 1}{x - 2}$: dominio, zeri, intersezione con l'asse $y$, asintoti. Poi controlla con FuncLab.

<details markdown="1"><summary>Soluzione</summary>

Dominio: $x \neq 2$. Zeri: $x^2 - 1 = 0$, cioè $x = -1$ e $x = 1$. Asse $y$: $g(0) = \frac{-1}{-2} = \frac{1}{2}$.

Asintoto verticale $x = 2$ (il numeratore vale $4 - 1 = 3$, non zero). Asintoto obliquo: $x^2 - 1 = (x - 2)(x + 2) + 3$, quindi $g(x) = x + 2 + \frac{3}{x - 2}$ e l'asintoto è $y = x + 2$.

</details>

## Come usarla in classe

- **Alla LIM**, in modalità sfida: il docente scrive la formula senza mostrarla, la classe vede solo il grafico e propone ipotesi a voce. Il tutor si interroga a turno.
- **A coppie**: uno prepara una funzione e manda il link in modalità sfida, l'altro la ricostruisce sul quaderno.
- **Prima di una verifica**: ognuno studia una funzione su carta, poi la controlla in FuncLab e annota le differenze.
- Il **rapporto incrementale** si mostra trascinando $h$ verso zero: la secante diventa la tangente sotto gli occhi della classe.

Per classificare la funzione prima di studiarla c'è **Math Underground**. Per allenarsi: **Funzioni lineari**, **La parabola**, **Studio di funzione**.

## A cosa fare attenzione

- **In modalità sfida la formula resta scritta nel campo in basso** e nel primo messaggio del tutor: alla LIM conviene aprire la sfida da un link già preparato, non scrivendo la formula davanti alla classe.
- **I punti notevoli sono solo quelli nella vista**: un massimo fuori dallo schermo non compare. Bisogna allargare o spostare il piano.
- **L'AI può sbagliare** quando la funzione è descritta a parole: la formula che propone va letta e verificata. Con la formula scritta a mano il problema non c'è.
- FuncLab ha bisogno della rete.

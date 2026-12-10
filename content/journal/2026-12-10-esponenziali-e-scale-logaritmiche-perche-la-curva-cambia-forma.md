---
titolo: Esponenziali e scale logaritmiche: perché la curva cambia forma
data: 2026-12-10
descrizione: Cinque tappe per le lezioni, da che cosa vuol dire 2 elevato a π fino alla carta che raddrizza una legge, e un'animazione sul righello degli assi.
attivita: esponenziali_scale_log, scale_logaritmiche
copertina: media/esponenziali-righello-segnato.png
---

## Cosa è

Un laboratorio in cinque tappe, pensato per una serie di lezioni:

1. **Esponente reale**: che cosa vuol dire $2^\pi$. L'esponente si avvicina a $\pi$ con frazioni sempre più precise e il risultato smette di cambiare, una cifra dopo l'altra.
2. **Il righello**: due righelli lunghi uguali, uno sull'asse lineare e uno su quello logaritmico. Sopra il tratto vale sempre $+100$, sotto sempre $\times 2$, ovunque lo si metta.
3. **Una decade**: perché fra $1$ e $10$ le tacche si stringono.
4. **Tre carte**: la stessa funzione su carta Lin-Lin, Lin-Log e Log-Log. Si può anche scrivere una formula propria e vedere quale carta la raddrizza.
5. **Che legge è?**: una legge misteriosa sulle tre carte. Si trova la carta dritta, poi si legge la legge da due punti.

Il pulsante **Spiegami** apre un'animazione di un minuto: gli assi passano piano piano da lineari a logaritmici e si vede la curva raddrizzarsi o piegarsi.

![Le tre carte: y = 2^x è dritta solo su Lin-Log](/content/assets/thumbnails/esponenziali_scale_log.webp)

## L'idea matematica

La carta non cambia la funzione: cambia il righello con cui si misurano le distanze. Su un asse logaritmico tratti uguali sono moltiplicazioni uguali. In $y = 2^x$ i valori $1, 2, 4, 8, 16$ si raddoppiano a ogni passo, quindi su quell'asse fanno salti tutti uguali e i punti vanno in fila. È lo stesso che scrivere $\log y = x \cdot \log 2$: una retta in $x$.

Con $y = x^2$ non basta: se $x$ raddoppia, $y$ diventa $4$ volte. Diventa dritta solo quando anche l'asse $x$ è logaritmico, con pendenza $2$. Una retta come $y = 2x + 1$ fa il contrario: sull'asse logaritmico i suoi salti di $+2$ si accorciano e lei si piega.

## Per prepararti alla verifica

- Nella tappa **Il righello** segna il righello in tre posti diversi e leggi che cosa vale sopra e sotto.
- Nelle **Tre carte** prova le tre famiglie. Ricorda il nome della carta: prima l'asse $x$, poi l'asse $y$.
- Nella sfida trova prima la carta dritta (ti dice la famiglia), poi leggi i due punti.

**Prova tu.** Una legge sta in fila sulla carta Lin-Log e passa per $(1, 6)$ e $(2, 18)$. Qual è?

<details markdown="1"><summary>Soluzione</summary>

In fila su Lin-Log vuol dire esponenziale, $y = k \cdot a^x$. Da $x = 1$ a $x = 2$, $y$ passa da $6$ a $18$: si moltiplica per $3$, quindi $a = 3$. Tornando indietro di un passo, $6 : 3 = 2$, quindi $k = 2$ e $y = 2 \cdot 3^x$.

</details>

## Come usarla in classe

Le tappe si aprono dal loro indirizzo, così ogni lezione parte da quella giusta. La sfida ha anche un seme, per dare a tutta la classe le stesse leggi. Alla LIM si può far vedere l'animazione prima delle tre carte e poi chiedere alle coppie di indovinare la carta dritta prima di girare il telefono. Per i dati veri, con il rumore e $R^2$, si passa all'[Esploratore di scale logaritmiche](/content/apps/scale_logaritmiche.html), che rimanda a queste tappe dalla legge di Moore e da quella di Kleiber. Regole ed esercizi sono nella [scheda da stampare](/schede/esponenziali_scale_log.html). Per allenarsi nella Quest: **Esponenziali**, **Logaritmi** e **Potenze**.

## A cosa fare attenzione

- Su carta logaritmica lo zero non c'è: l'asse parte da $1$, da $0{,}1$ o da un'altra potenza di $10$.
- «Dritta» non vuol dire «crescita lenta»: sulla carta Lin-Log anche una crescita velocissima è una retta.
- La retta $y = 5x$ è dritta anche in Log-Log, perché è una potenza con esponente $1$. Una retta che non passa per l'origine, invece, lì si piega.

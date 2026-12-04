---
titolo: Arcade Challenge: quando serve il mcm e quando il MCD
data: 2026-10-25
descrizione: Luci che lampeggiano insieme, teglie da tagliare, casi da detective: il primo gioco della serie Arcade Challenge allena m.c.m., M.C.D. e fattori primi.
attivita: MCD_mcm_1el_001
copertina: media/mcd-teglia-spaziale.png
---

## Cosa è

Il primo gioco della serie **Arcade Challenge**, con quattro missioni:

- **Sincronia** (m.c.m.): quando succederanno di nuovo due cose insieme?
- **Teglia Spaziale** (M.C.D.): taglia la teglia in quadrati tutti uguali, i più grandi possibile;
- **Detective**: leggi il caso e decidi tu se serve il mcm o il MCD;
- **Factor Blaster**: scomponi i numeri in fattori primi.

Si risponde con un tastierino sempre in vista, anche sul telefono, e il pulsante **Spiegami** apre una spiegazione animata di ogni missione.

**Aggiornamento di dicembre 2026.** Il gioco ha il **tema chiaro** comune alla serie. Quando i casi di una missione finiscono, le ultime $16$ domande non tornano subito. Factor Blaster, al livello Base, scompone numeri fino a $100$. Il tastierino e i riquadri restano fermi anche quando si chiedono gli aiuti.

## L'idea matematica

Due luci lampeggiano ogni $6$ e ogni $8$ secondi: si riaccendono insieme dopo $\text{mcm}(6, 8) = 24$ secondi. Una teglia di $40 \times 20$ cm si taglia in quadrati di lato $\text{MCD}(40, 20) = 20$ cm.

Entrambi nascono dai fattori primi:

$$360 = 2^3 \cdot 3^2 \cdot 5$$

**Il filo rosso.** Il MCD è la **tacca comune** più grande che misura due grandezze: da lì nascono la frazione, il numero razionale, la proporzione e la percentuale, che sono [quattro facce dello stesso discorso](../2026-11-01-fractions-lab-frazioni-in-torte-e-sulla-retta/). E l'algoritmo di Euclide, che toglie il numero piccolo dal grande, lo trova senza scomporre.

## Per prepararti alla verifica

- Nella missione **Detective**, prima di calcolare, sottolinea la domanda: "di nuovo insieme" e "ogni quanto si ripete" chiedono il mcm; "il più grande possibile" e "in parti uguali senza avanzi" chiedono il MCD.
- Da sapere: scomporre in fattori primi, poi MCD = fattori comuni con l'esponente più piccolo, mcm = tutti i fattori con l'esponente più grande.
- **Attenzione**: il mcm non è mai più piccolo del numero più grande; il MCD non è mai più grande del più piccolo. È un controllo veloce sul risultato.

**Prova tu.** Calcola $\text{MCD}(12, 18)$ e $\text{mcm}(12, 18)$.

<details markdown="1"><summary>Soluzione</summary>

$12 = 2^2 \cdot 3$ e $18 = 2 \cdot 3^2$. $\text{MCD} = 2 \cdot 3 = 6$, $\text{mcm} = 2^2 \cdot 3^2 = 36$. Controllo: $6 \cdot 36 = 216 = 12 \cdot 18$.

</details>

## Come usarla in classe

La **Teglia** e la **Sincronia** si prestano a essere fatte prima alla LIM, chiedendo alla classe di prevedere la risposta e solo dopo di calcolarla. Il **Detective** è il cuore del gioco: lì si vede chi ha capito *quando* usare l'uno o l'altro, che in verifica è la domanda più difficile. Per allenarsi a casa: **Frazioni** (dove il mcm torna come denominatore comune) e **Dividi e sposta**.

## A cosa fare attenzione

- **Confondere i due** è l'errore tipico: conviene chiedere sempre "che cosa stai cercando?" prima del calcolo.
- **I fattori primi a mente**: con numeri piccoli si possono fare a mente; scriverli serve quando i numeri crescono, non prima.

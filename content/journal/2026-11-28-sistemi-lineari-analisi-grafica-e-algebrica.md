---
titolo: Sistemi lineari: due rette sul piano e quattro metodi a confronto
data: 2026-11-28
descrizione: Modificare i coefficienti di un sistema 2×2 e vedere nello stesso istante le due rette sul piano cartesiano, i determinanti e i passaggi algebrici in LaTeX con sostituzione, confronto, riduzione e Cramer.
attivita: sistemi_lineari_interattivi
copertina: media/sistemi-lineari-cramer.png
---

## Cosa è

Un banco di lavoro per i sistemi lineari $2 \times 2$ in forma implicita ($ax + by = c$). A sinistra si modificano i sei coefficienti o si scelgono quattro sistemi pronti (**Incidenti**, **Parallele**, **Coincidenti**, **Frazioni**), e due cursori permettono di animare qualsiasi parametro di $r$ o di $s$.

Al centro c'è il piano cartesiano con pan e zoom (anche a due dita su LIM e smartphone), con la forma esplicita di entrambe le rette e il pulsante **P** per centrare la vista sul punto di intersezione. A destra compaiono la classificazione tramite determinanti ($D, D_x, D_y$) e lo svolgimento passo-passo in **Sostituzione**, **Confronto**, **Riduzione** o **Cramer**.

## L'idea matematica: collegare algebra e geometria

L'errore più frequente nei sistemi è applicare una regola meccanica senza sapere che cosa sta succedendo alle due rette. Muovendo un solo cursore si vede subito il legame:

- **Determinato ($D \neq 0$)**: le rette hanno coefficienti angolari diversi e si tagliano in un solo punto $P$.
- **Impossibile ($D = 0$, $D_x \neq 0$ o $D_y \neq 0$)**: le rette sono parallele distinte; l'app mostra anche la distanza $d(r, s)$ tra le due rette.
- **Indeterminato ($D = D_x = D_y = 0$)**: le due equazioni descrivono la stessa retta sovrapposta, quindi ogni suo punto è soluzione.

## Per prepararti alla verifica

- Accendi **Prima indovina**: il riquadro della soluzione resta coperto finché non scegli se il sistema è determinato, impossibile o indeterminato, e poi l'app ti dice perché.
- Confronta lo stesso sistema nei quattro metodi: il risultato $P(x; y)$ non cambia, ma cambia la strada (con $b = 0$ una retta è verticale: il confronto si fa sulle $x$ invece che sulle $y$).
- Metti $a = b = 0$ in una equazione: $0x + 0y = c$ non è una retta. Se $c \neq 0$ non è mai vera e il sistema è impossibile; se $c = 0$ è sempre vera e resta solo l'altra retta.

**Prova tu.** Nel sistema $\begin{cases} 2x + y = 1 \\ 4x + 2y = 5 \end{cases}$, senza fare tutto il conto: le due rette si incontrano?

<details markdown="1"><summary>Soluzione</summary>

No, sono parallele distinte ($S = \varnothing$). I coefficienti di $x$ e $y$ raddoppiano ($\frac{2}{4} = \frac{1}{2}$), quindi $D = 2\cdot 2 - 4\cdot 1 = 0$, ma il termine noto non raddoppia ($\frac{1}{5} \neq \frac{1}{2}$).

</details>

## Come usarla in classe

In classe funziona bene partendo dal preset **Parallele** e lasciando fissa una retta mentre si sposta il termine noto dell'altra con il cursore: le due rette restano parallele finché non si sovrappongono esattamente nel punto in cui il sistema passa da impossibile a indeterminato.

Si collega direttamente al lavoro sulla pendenza di [Math Pool: la retta come tiro di sponda](../2026-10-29-math-pool-la-retta-come-tiro-di-sponda/) e al confronto con le disequazioni frazionarie in [Frazionaria o sistema?](../2026-10-30-frazionaria-o-sistema/). Esercizi e regole sono nella [scheda da stampare](/schede/sistemi_lineari_interattivi.html). Per allenarsi nella Quest: **Sistemi lineari**, **Funzioni lineari**, **Pendenza di una retta** e **Rette parallele e perpendicolari**.

---
attivita: laboratorio_tpms
figura: tpms_scala
didascalia: Lo stesso pezzo al doppio del lato. Con «Rigenera» le celle restano uguali e diventano $2^3 = 8$ volte di più; con «Scala tutto» ogni misura raddoppia, celle e pareti comprese.
---

## Ripasso

Una **TPMS** (superficie minima triplamente periodica) è una superficie che si ripete uguale nelle tre direzioni dello spazio, come le piastrelle di un pavimento ma in 3D. Il **giroide** è la più famosa: divide lo spazio in due labirinti intrecciati che non si toccano mai. Si trova nelle ali di alcune farfalle e si usa per alleggerire i pezzi stampati in 3D.

Nel laboratorio la superficie riempie un solido (cubo, sfera, poliedri regolari) e diventa una **lamina** con un suo spessore. Due misure la descrivono: la **cella**, cioè il lato del cubo che si ripete, e lo **spessore** della lamina.

Quando si cambia la grandezza del pezzo da stampare ci sono due strade:

- **Rigenera**: il solido cresce, ma cella e spessore restano in millimetri. Un pezzo con il lato doppio contiene $2^3 = 8$ volte più celle;
- **Scala tutto**: come una fotocopia ingrandita. Ogni lunghezza è moltiplicata per lo stesso numero $k$, il **rapporto di scala**: cella, spessore e lati.

Con un rapporto di scala $k$ le lunghezze si moltiplicano per $k$, le superfici per $k^2$, i volumi (e quindi la plastica e la massa) per $k^3$.

## Regole

- lunghezze: $\ell' = k \cdot \ell$
- superfici: $S' = k^2 \cdot S$
- volumi: $V' = k^3 \cdot V$
- massa del pezzo: $m = \rho \cdot V$ (per il PLA $\rho \approx 1{,}24\ \text{g/cm}^3$)
- parete minima con ugello da $0{,}4\ \text{mm}$: due passate, cioè $0{,}8\ \text{mm}$

## Esercizi

1. Un cubo a giroide ha il lato di $60\ \text{mm}$ e la cella di $12\ \text{mm}$. Quante celle stanno lungo uno spigolo? E in tutto il cubo?
2. Lo stesso cubo si porta a $120\ \text{mm}$ con «Rigenera». Quante celle contiene ora?
3. Il cubo da $60\ \text{mm}$ si porta a $120\ \text{mm}$ con «Scala tutto». Quanto diventano cella e spessore, se lo spessore era $1{,}6\ \text{mm}$?
4. Il pezzo di partenza pesa $40\ \text{g}$. Quanto pesa la versione con il lato doppio, in uno qualunque dei due modi?
5. Un pezzo con pareti da $1{,}6\ \text{mm}$ si rimpicciolisce con «Scala tutto» e $k = 0{,}4$. Si può ancora stampare con l'ugello da $0{,}4\ \text{mm}$?

## Soluzioni

1. $60 : 12 = 5$ celle per spigolo, $5^3 = 125$ celle in tutto.
2. $10$ celle per spigolo, $10^3 = 1000$ celle: $8$ volte di più.
3. $k = 2$: cella di $24\ \text{mm}$ e spessore di $3{,}2\ \text{mm}$.
4. Il volume diventa $2^3 = 8$ volte più grande: circa $320\ \text{g}$.
5. Le pareti diventano $1{,}6 \cdot 0{,}4 = 0{,}64\ \text{mm}$: meno di $0{,}8\ \text{mm}$, quindi escono male. Meglio «Rigenera».

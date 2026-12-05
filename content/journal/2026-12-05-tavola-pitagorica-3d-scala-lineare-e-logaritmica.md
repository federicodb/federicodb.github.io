---
titolo: Tavola Pitagorica 3D: scala lineare e scala logaritmica
data: 2026-12-05
descrizione: La tavola pitagorica in 3D ora si può alzare in due modi: in scala lineare l'altezza conta le differenze, in scala logaritmica conta i rapporti e ogni colonna diventa la somma delle due colonne di bordo, come in un regolo.
attivita: tavola_pitagorica_3d, scale_logaritmiche
copertina: media/tavola-log-regolo.png
stato: bozza
---

## Cosa è cambiato

Nella [Tavola Pitagorica 3D](/content/apps/tavola_pitagorica_3d.html) c'è un nuovo comando, **Scala delle altezze**, con due pulsanti: **Lineare** (la tavola di sempre, altezza $\frac{x \cdot y}{10}$) e **Logaritmica**. Passando da una all'altra le colonne crescono o si abbassano piano, così si vede quali cambiano di più. Con la casella **Confronta con la scala lineare** (o logaritmica) compaiono in trasparenza le sagome delle colonne nell'altra scala, sopra o dentro quelle piene.

In scala logaritmica, toccando una colonna si vede che è fatta di due pezzi colorati impilati: la colonna di bordo del primo fattore e quella del secondo. Il pannello lo scrive anche in numeri, per esempio $\log 16 = \log 2 + \log 8$.

Anche il modello da stampare segue la scala scelta: in logaritmica la tavola $10 \times 10$ diventa un plastico basso e compatto, che si stampa in fretta. La [spiegazione animata](/content/apps/tavola_pitagorica_3d_spiegazione.html#logaritmica) ha una scena nuova, *Lineare o log*.

![In scala logaritmica la colonna di 2 × 8 è fatta della colonna di 2 (arancio) e di quella di 8 (viola) una sopra l'altra.](media/tavola-log-regolo.png)

## L'idea matematica: differenze o rapporti

Una scala dice **che cosa significa un passo in altezza**.

- **Scala lineare**: passi uguali vogliono dire *differenze* uguali. Ogni $+10$ nel prodotto fa salire la colonna di $1$ unità. La colonna di $100$ è alta $100$ volte quella di $1$: in una tavola $10 \times 10$ l'angolo in fondo è una torre e le tabelline del $2$ e del $3$ quasi spariscono.
- **Scala logaritmica**: passi uguali vogliono dire *rapporti* uguali. Ogni volta che il prodotto si moltiplica per $10$, la colonna sale di $2$ unità: il prodotto $1$ è alto $0{,}2$ (lo scalino di base), $10$ è alto $2{,}2$, $100$ è alto $4{,}2$. Raddoppiare fa salire sempre dello stesso tratto, da $1$ a $2$ come da $50$ a $100$.

La regola dell'app è $h = 0{,}2 + 2 \log_{10}(x \cdot y)$. Siccome $\log(x \cdot y) = \log x + \log y$, sopra lo scalino la colonna $(x, y)$ è alta quanto la colonna $(x, 1)$ più la colonna $(1, y)$: **moltiplicare diventa sommare**. È l'idea del regolo calcolatore, che prima delle calcolatrici faceva le moltiplicazioni affiancando due righelli in scala logaritmica.

Una conseguenza che si vede subito: $2 \times 8$ e $4 \times 4$ fanno $16$ tutte e due, quindi sono alte uguali anche se non sono gemelle; in scala lineare succede lo stesso, ma in logaritmica si vede *perché*: $\log 2 + \log 8 = \log 4 + \log 4$.

![La tavola in scala logaritmica con le sagome della scala lineare: i prodotti grandi, in lineare, escono di molto.](media/tavola-log-confronto.png)

## Per prepararti alla verifica

- Accendi le sagome e cerca dove le due scale danno quasi la stessa altezza e dove sono più lontane: in lineare la tavola è una rampa che si impenna, in logaritmica una collina che si appiattisce.
- In logaritmica tocca colonne con lo stesso prodotto ($3 \times 4$, $2 \times 6$, $1 \times 12$): l'altezza è la stessa, ma i due pezzi colorati cambiano.
- Ricorda: in scala logaritmica lo zero non c'è (non esiste un esponente che dia $0$), per questo la tavola parte da $1$.

**Prova tu.** In scala logaritmica la colonna $1 \times 1$ è alta $0{,}2$ e la colonna $2 \times 5$ è alta $2{,}2$. Quanto è alta la colonna $10 \times 10$? Quali altre colonne sono alte esattamente quanto $2 \times 5$? E di quanto sale una colonna se raddoppi uno dei due fattori, rispetto a quanto sale passando da $1 \times 1$ a $1 \times 2$?

<details markdown="1"><summary>Soluzione</summary>

$10 \times 10 = 100 = 10 \cdot 10$: due volte $\times 10$, quindi $0{,}2 + 2 + 2 = 4{,}2$ unità.

Sono alte $2{,}2$ tutte le colonne con prodotto $10$: $1 \times 10$, $10 \times 1$, $2 \times 5$ e $5 \times 2$.

Raddoppiare un fattore raddoppia il prodotto, e in scala logaritmica ogni raddoppio aggiunge lo stesso tratto: esattamente quanto si sale da $1 \times 1$ a $1 \times 2$ (circa $0{,}6$ unità). In scala lineare invece il salto dipende da dove sei: da $1$ a $2$ si sale di $0{,}1$, da $50$ a $100$ di $5$.

</details>

## Come usarla in classe

Alla LIM si parte dalla scala lineare di lato, poi si preme **Logaritmica** e si chiede alla classe che cosa è successo alle colonne alte e a quelle basse, prima di dare la regola. Poi si toccano $2 \times 8$ e $4 \times 4$ e si guardano i pezzi colorati.

Per dati veri, dove la scala logaritmica è l'unica che fa vedere qualcosa, c'è l'[Esploratore di scale logaritmiche](/content/apps/scale_logaritmiche.html), raccontato nella nota sull'[accelerazione tecnologica](../2026-11-28-accelerazione-tecnologica-e-scale-logaritmiche/). La tavola in scala lineare, con la simmetria e la parabola dei quadrati, è nella nota [Tavola Pitagorica 3D](../2026-11-28-tavola-pitagorica-3d-stampabile/). Per allenarsi nella Quest: **Logaritmi** ed **Esponenziali**.

Le due tavole stampate, una per scala, messe una accanto all'altra fanno vedere con le mani la differenza tra contare le differenze e contare i rapporti.

## A cosa fare attenzione

- Molti pensano che in scala logaritmica la colonna di $100$ sia alta il doppio di quella di $10$ "perché $\log 100 = 2 \log 10$": vale solo misurando dallo scalino di base, non da terra. È un buon momento per parlare di dove si mette lo zero di un grafico.
- La somma dei pezzi funziona per i logaritmi, non per le altezze in scala lineare: in lineare $2 \times 8$ non è alta quanto $2 \times 1$ più $1 \times 8$.
- Le altezze logaritmiche nell'ispettore sono arrotondate ($2 \times 8$ è alta circa $2{,}61$): le uguaglianze esatte sono quelle tra i logaritmi, non tra le cifre lette.

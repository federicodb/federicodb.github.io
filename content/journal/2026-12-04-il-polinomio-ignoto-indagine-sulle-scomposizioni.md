---
titolo: Il Polinomio Ignoto: indagine sulle scomposizioni
data: 2026-12-04
descrizione: Un gioco a domande sì/no tra polinomi sospetti: si scagiona chi non c'entra, si prova la scomposizione con le tessere e si sfida il computer o un'altra squadra.
attivita: polinomio_ignoto
parole: polinomi, scomposizione, prodotti-notevoli
copertina: media/polinomio-ignoto-tessere.png
stato: bozza
---

## Cosa è

Sul tavolo ci sono 12, 16 o 24 polinomi sospetti (livelli Recluta, Ispettore, Commissario): uno solo è il colpevole. Si fanno domande a cui il gioco risponde sì o no, come «Ha un fattore comune a tutti i termini?» o «Dopo l'eventuale raccoglimento totale, è una differenza di quadrati?». Poi si scagionano, toccandoli, i sospetti che risponderebbero in modo diverso. La **lente** indica un sospetto rimasto in piedi per errore e la domanda che lo scagiona. Quando ne resta uno si accusa, e il colpevole confessa: bisogna scegliere la sua scomposizione completa.

In questa revisione sono arrivati:

- il **banco delle tessere**: ogni sospetto di secondo grado in $x$ si può provare componendo un rettangolo con tessere $x^2$, $x$ e $1$. Quelle negative sono rosse; una striscia $x$ e una $-x$ si annullano;
- il **duello** contro il computer, che fa le sue domande sul tuo polinomio, e la modalità **squadre** per la lavagna;
- sul telefono, le domande in un foglio che si apre dal basso;
- una spiegazione animata di un minuto;
- a fine caso, il collegamento alle lezioni della Quest.

I polinomi cambiano a ogni partita; con lo stesso codice di partita, tutta la classe ha lo stesso tavolo.

![Banco delle tessere: il rettangolo di lati x − 2 e x + 5 ha area x² + 3x − 10, con due strisce x e due −x che si annullano](media/polinomio-ignoto-tessere.png)

## L'idea matematica

Scomporre vuol dire trovare i lati di un rettangolo di cui si conosce l'area. Per $x^2 + 3x - 10$ servono due numeri con somma $3$ e prodotto $-10$: sono $-2$ e $5$. Quindi $x^2 + 3x - 10 = (x - 2)(x + 5)$. Nel rettangolo ci sono $5$ strisce $x$ verdi e $2$ rosse: due coppie si annullano e ne restano $3$.

C'è anche un'idea di strategia. Una buona domanda divide i sospetti a metà: con $16$ sospetti bastano $4$ domande, perché $16 \to 8 \to 4 \to 2 \to 1$. A fine caso il gioco confronta le tue domande con questo minimo.

## Per prepararti alla verifica

- Prima di ogni domanda chiediti: quanti sospetti scagiona se la risposta è sì, e quanti se è no? Le domande migliori dividono a metà.
- L'ordine dei controlli è sempre lo stesso: prima il fattore comune, poi i prodotti notevoli o il trinomio, poi di nuovo: c'è ancora qualcosa da scomporre?
- Attenzione all'Incorruttibile. $x^2 + 4$ è una *somma* di quadrati e non si scompone con coefficienti interi. $x^2 + 3x + 9$ sembra un quadrato di binomio, ma il doppio prodotto dovrebbe essere $6x$.

**Prova tu.** Scomponi $x^2 - x - 12$. Poi: con $24$ sospetti, qual è il numero minimo di domande che basta sempre?

<details markdown="1"><summary>Soluzione</summary>

Servono due numeri con somma $-1$ e prodotto $-12$: sono $-4$ e $3$. Quindi $x^2 - x - 12 = (x - 4)(x + 3)$. Controllo: $-4x + 3x = -x$ e $-4 \cdot 3 = -12$.

Con $24$ sospetti ne servono $5$: dimezzando si passa da $24$ a $12$, $6$, $3$, $2$ e infine $1$. Quattro domande bastano solo fino a $16$ sospetti.

</details>

## Come usarla in classe

- **Alla LIM, a squadre**: due squadre si passano il turno; prima di chiedere, la squadra dice ad alta voce quanti sospetti pensa di scagionare.
- **In coppia sul telefono**: il duello contro il computer. Il computer fa domande sul tuo polinomio segreto; se rispondi male, il gioco ti corregge e ti dice perché.
- **Al banco delle tessere**, prima delle regole: si cerca il rettangolo di un trinomio e solo dopo si scrive la regola di somma e prodotto.
- Per allenarsi dopo il gioco: nella Quest, le attività **Scomposizioni** e **Prodotti notevoli**.

## A cosa fare attenzione

- Domande sul raccoglimento: il fattore comune può essere una lettera, non solo un numero.
- Banco delle tessere: un rettangolo con lato $2x + 4$ dà l'area giusta, ma la scomposizione non è completa, perché il $2$ va portato nel fattore comune. Il gioco lo segnala.
- I sospetti con la $y$ o di terzo grado non vanno sul banco: per loro restano le domande.

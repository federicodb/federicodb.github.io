---
titolo: Logica booleana delle proposizioni: dal testo alle tavole di verità
data: 2026-12-02
descrizione: Proposizioni vere o false, connettivi booleani (¬, ∧, ∨, ⊕, ⇒, ⇔), tavole di verità, leggi di De Morgan e applicazioni trasversali in comprensione del testo, cittadinanza, DigComp e laboratorio.
attivita: logica_booleana
parole: insiemi, algoritmi
copertina: media/logica-booleana-copertina.png
---

## Che cos'è una proposizione logica

In matematica, in informatica e nella lettura dei testi di ogni giorno, una **proposizione** è una frase dichiarativa di cui si può stabilire con certezza se è **VERA** ($V$, oppure $1$) oppure **FALSA** ($F$, oppure $0$).

- *«$17$ è un numero dispari»* → proposizione **vera**.
- *«$12$ è multiplo di $5$»* → proposizione **falsa** (è falsa, ma resta una proposizione logica perché è decidibile).
- *«Chiudi la porta!»* oppure *«Questa verifica è lunga»* → **non** sono proposizioni logiche, perché non sono né vere né false.

![Schermata principale di Logic Lab Proposizioni con le due frasi atomiche, il flusso del segnale e la tavola di verità completa](media/logica-booleana-copertina.png)

In **Logic Lab: Proposizioni & Tavole** puoi assegnare a $p$, $q$ (ed eventualmente $r$) frasi reali, cambiare i loro valori di verità con un clic e vedere nello stesso istante il valore della frase composta, la riga corrispondente nella **tavola di verità** e il percorso del segnale fino alla lampada finale.

## I connettivi nel linguaggio, in DigComp e in matematica

| Connettivo | Simbolo | Nel testo italiano | In DigComp / Circuiti | Quando è VERO |
|---|---|---|---|---|
| **Negazione** | $\neg p$ | *non* $p$ | `NOT` | Quando $p$ è falso |
| **Congiunzione** | $p \land q$ | $p$ *e* $q$, *sia… sia…* | `AND` (in serie) | Solo se **entrambi** sono veri |
| **Disgiunzione** | $p \lor q$ | $p$ *o* $q$, *almeno uno* | `OR` (in parallelo) | Se **almeno uno** è vero |
| **OR esclusivo** | $p \oplus q$ | *o solo* $p$ *o solo* $q$ | `XOR` | Quando i due valori sono **diversi** |
| **Implicazione** | $p \Rightarrow q$ | *se* $p$, *allora* $q$ | Regola condizionale | Sempre, tranne quando $p = V$ e $q = F$ |
| **Doppia implicazione** | $p \Leftrightarrow q$ | $p$ *se e solo se* $q$ | Equivalenza | Quando $p$ e $q$ hanno lo **stesso** valore |

Nell'app la scheda **I connettivi** riprende questa tabella una carta per connettivo: come si legge in italiano, quando è vero, la tavola di verità calcolata dall'app, un esempio di tutti i giorni e il circuito equivalente. Il pulsante *Provalo nel laboratorio* porta la formula nella scheda principale.

### Nel lavoro: un caso per ogni indirizzo

La scheda **Nel lavoro** raccoglie casi reali da accendere e spegnere, come i *Casi reali* di Proporzionalità diretta e inversa:

- **Meccanico**: la fresa CNC parte solo con riparo chiuso, pezzo serrato ed emergenza disinserita ($p \land q \land r$, contatti in serie).
- **Elettrico-Elettronico**: la luce delle scale con due deviatori è un O esclusivo ($p \oplus q$); la centralina d'allarme è $r \land (p \lor q)$.
- **Fashion Factory**: un capo si scarta se $\neg(p \land q \land r)$, cioè, per De Morgan, se basta un difetto qualsiasi.
- **Graphic Design**: il controllo prima della stampa è una congiunzione; gli strumenti di forma del software vettoriale sono connettivi (Unisci $= \lor$, Interseca $= \land$, Escludi $= \oplus$).
- **Odontotecnico**: il forno si ferma se $p \lor q$; il protocollo «se la corona è cotta, allora si controlla il colore» è un'implicazione.
- **Servizi Socio-Sanitari**: l'assistenza domiciliare spetta se $(p \lor q) \land r$: età o invalidità, e residenza.

### Il nodo più delicato: l'implicazione $p \Rightarrow q$

Nel linguaggio comune *«Se piove, allora prendo l'ombrello»* viene spesso confuso con l'inverso. In logica, l'implicazione funziona come una **promessa**: l'unico caso in cui la promessa viene rotta (quindi $p \Rightarrow q$ è **falsa**) è quando la premessa $p$ è vera, ma la conseguenza $q$ è falsa.

![Scenario dell'implicazione p ⇒ q con p vero e q falso: la riga attiva nella tavola evidenzia l'unico caso falso della promessa](media/logica-booleana-implicazione.png)

Un'implicazione $p \Rightarrow q$ equivale sempre alla sua **contronominale** $\neg q \Rightarrow \neg p$ (*«Se non prendo l'ombrello, allora non piove»*), mentre **non** equivale a $q \Rightarrow p$.

### Leggi di De Morgan nella comprensione del testo

Quando si nega una frase composta, i connettivi $\land$ e $\lor$ si scambiano:

$$\neg(p \land q) \equiv \neg p \lor \neg q \qquad\qquad \neg(p \lor q) \equiv \neg p \land \neg q$$

- Dire *«Non è vero che ho consegnato il file **e** superato il test»* significa *«Non ho consegnato il file **oppure** non ho superato il test»*.
- Dire *«Non è né firmato né protocollato»* significa $\neg p \land \neg q$: devono mancare entrambe le condizioni.

## Spiegazione animata (`/spiegami`)

Dall'app, il pulsante **▶ Spiegami** apre l'animazione in sei capitoli ([Logica booleana in un minuto](/content/apps/logica_booleana_spiegazione.html)) con i passaggi da proposizione atomica a connettivi, implicazione, tavola di verità e leggi di De Morgan.

![Scena dell'implicazione nella spiegazione animata Logica booleana in un minuto](media/logica-booleana-spiegami.png)

## Per prepararti alla verifica

- Prova i casi della scheda **Nel lavoro**, partendo da quello del tuo indirizzo, e aprili nel laboratorio per vedere tavola e circuito. Il pulsante **Casuale** ne sceglie uno a sorpresa.
- Clicca sulle righe della tavola di verità per verificare subito come cambia la lampada di uscita.
- Ricorda: il contrario di *«tutti»* non è *«nessuno»*, ma *«almeno uno non…»*.

**Prova tu.** Un bando prevede: *«Il contributo spetta se hai la media $\ge 8$ **e** hai consegnato l'ISEE in tempo»*. Uno studente ha la media $8{,}5$, ma ha consegnato l'ISEE in ritardo. Gli spetta il contributo?

<details markdown="1"><summary>Soluzione</summary>

No. La regola usa la congiunzione $p \land q$: con $p = V$ (media $\ge 8$) e $q = F$ (ISEE in ritardo), il valore di $p \land q$ è **FALSO**.

</details>

## Come usarla in classe

La logica booleana è un ponte naturale tra **matematica**, **comprensione del testo**, **educazione civica** (lettura di bandi e regolamenti), **DigComp** (query `AND`/`OR`/`NOT` e regole sulle password) e **sicurezza nei laboratori di indirizzo** (sensori in serie $\land$ vs allarmi in parallelo $\lor$).

Per il lavoro su carta c'è la [scheda da stampare](/schede/logica_booleana.html); per allenarsi a piccoli passi nella **Orfini Math Quest** è attiva la nuova sezione trasversale **Logica delle proposizioni** con i percorsi **Proposizioni, connettivi e tavole** e **Logica: cittadinanza, DigComp e lavoro**, in dialogo con l'attività gemella sugli [Insiemi e diagrammi di Venn](../2026-12-02-insiemi-operazioni-e-diagrammi-di-venn/).

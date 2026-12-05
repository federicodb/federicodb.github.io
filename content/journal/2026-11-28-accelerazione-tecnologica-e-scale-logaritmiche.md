---
titolo: Accelerazione tecnologica: dalla scala lineare al grafico log-log
data: 2026-11-28
descrizione: Quattordici salti tecnologici dalla scheggiatura della selce all'intelligenza artificiale per confrontare scala lineare e logaritmica sull'asse del tempo e leggere una legge di potenza nei dati reali.
attivita: curva_di_accelerazione_tecnologica
copertina: media/accelerazione-racconto.png
---

## Cosa è

Una timeline interattiva in 14 tappe, dalla lavorazione della selce (~2,6 milioni di anni fa) agli strumenti digitali e all'intelligenza artificiale degli ultimi anni. Si possono filtrare quattro finestre storiche (*Tutta la storia*, *1750 →*, *1940 →*, *2022 →*), scegliere tra la vista **Racconto** (con un indice illustrativo, non misurato) e la vista **Dati log-log**, oppure cambiare l'asse orizzontale da **Log** a **Lineare**.

## L'idea matematica: perché la scala cambia quello che vedi

Il nodo matematico dell'attività non è la tecnologia in sé, ma il modo in cui rappresentiamo il tempo su un grafico:

- **Il bias della scala lineare**: se si mette l'asse $X$ in scala lineare su 2,6 milioni di anni, tutta l'era industriale, l'elettronica e Internet si schiacciano in un punto indistinguibile vicino a oggi.
- **La scala logaritmica**: dando lo stesso spazio a ogni potenza di $10$ (1 anno, 10 anni, 100 anni, 1000 anni…), le tappe tornano leggibili sullo stesso foglio.
- **Il grafico log-log**: nella vista *Dati log-log*, sia il tempo trascorso $t$ sia l'intervallo $\Delta t$ dal salto precedente sono su scala logaritmica. I punti si dispongono quasi lungo una retta: è la firma di una **legge di potenza** $\log_{10}(\Delta t) = a + b\log_{10}(t)$, accompagnata dal coefficiente $R^2$ calcolato sui dati reali.
- **Chi sceglie le tappe sceglie la retta**: ogni tappa si può escludere dalla regressione con **Escludi dalla retta**. L'intervallo della tappa successiva si allunga e la pendenza $b$ cambia. Le tre tappe dal 2022 sono le più incerte: non sappiamo ancora quanto conteranno.

## Per prepararti alla verifica

- Passa dalla scala **Log** alla scala **Lineare** e osserva che cosa succede alle tappe dal 1946 a oggi.
- Nella vista **Dati log-log**, cambia finestra temporale (*Tutta la storia* vs *1750 →*) e guarda come cambiano la pendenza della retta di regressione e il valore di $R^2$.
- Escludi le tappe dal 2022 in poi: la retta regge anche senza di loro?

**Prova tu.** Su un asse orizzontale in scala logaritmica in base $10$, quante unità (decadi) separano un evento di $100$ anni fa da uno di $1\,000\,000$ di anni fa?

<details markdown="1"><summary>Soluzione</summary>

$\log_{10}(1\,000\,000) - \log_{10}(100) = 6 - 2 = 4$ decadi.

</details>

## Come usarla in classe

In aula è efficace avviare la riproduzione automatica in **Racconto** con scala logaritmica per seguire la compressione dei tempi, e poi chiedere agli studenti di passare alla scala **Lineare** per vedere l'effetto di schiacciamento sull'ultimo secolo. Da lì si passa ai **Dati log-log** per collegare il grafico alle proprietà dei logaritmi ed esponenziali.

Questa attività si affianca all'[Esploratore di scale logaritmiche](/content/apps/scale_logaritmiche.html), alla [tavola pitagorica 3D in scala logaritmica](../2026-12-05-tavola-pitagorica-3d-scala-lineare-e-logaritmica/) e al percorso sulla crescita di [Proporzionalità diretta e inversa](../2026-11-23-proporzionalita-che-cosa-resta-uguale/). Le regole ed esercizi sono nella [scheda da stampare](/schede/curva_di_accelerazione_tecnologica.html). Per allenarsi nella Quest: **Logaritmi**, **Esponenziali** e **Notazione scientifica**.

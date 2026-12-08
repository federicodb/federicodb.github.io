# Report di polygen.js

Generato da `cd allenamento && node tests/polygen.test.mjs --report` (non modificare a mano).
Ogni esercizio ha un seme diverso; i primi 120 di ogni livello e fase sono ricontrollati anche con nerdamer.

**Spazio stimato** = N(N−1) / (2 · coppie di esercizi uguali): è il numero di esercizi «equiprobabili» che darebbe
le stesse collisioni. Requisito: almeno 100.000 per ogni livello e fase.
Con nessuna collisione si può dire solo che lo spazio supera N²/2.

## Livelli e fasi

| Livello | Fase | Tipi | Esercizi | Distinti | Coppie uguali | Spazio stimato | Con errori | ms/esercizio |
|---|---|---|---|---|---|---|---|---|
| 0 | 1 | riconosci | 10.000 | 9834 | 177 | 282.458 | 0 | 0.09 |
| 0 | 2 | riconosci | 10.000 | 9881 | 124 | 403.185 | 0 | 0.08 |
| 0 | 3 | riconosci | 10.000 | 9921 | 81 | 617.222 | 0 | 0.08 |
| 1 | 1 | ruffini | 10.000 | 9672 | 346 | 144.494 | 0 | 0.40 |
| 1 | 2 | ruffini | 10.000 | 9767 | 248 | 201.593 | 0 | 0.38 |
| 1 | 3 | ruffini | 10.000 | 9823 | 183 | 273.197 | 0 | 0.38 |
| 2 | 1 | catena | 10.000 | 9751 | 280 | 178.554 | 0 | 0.60 |
| 2 | 2 | catena | 10.000 | 9907 | 95 | 526.263 | 0 | 0.75 |
| 2 | 3 | catena | 10.000 | 9901 | 100 | 499.950 | 0 | 0.81 |
| 3 | 1 | mcdmcm-vista | 10.000 | 10.000 | 0 | oltre 50.000.000 | 0 | 0.76 |
| 3 | 2 | mcdmcm-vista | 10.000 | 10.000 | 0 | oltre 50.000.000 | 0 | 0.85 |
| 3 | 3 | mcdmcm-vista | 10.000 | 10.000 | 0 | oltre 50.000.000 | 0 | 0.97 |
| 4 | 1 | mcdmcm | 10.000 | 9925 | 77 | 649.286 | 0 | 0.43 |
| 4 | 2 | mcdmcm | 10.000 | 9976 | 24 | 2.083.125 | 0 | 0.49 |
| 4 | 3 | mcdmcm | 10.000 | 9999 | 1 | 49.995.000 | 0 | 0.60 |
| 5 | 1 | dominio, denominatore, ce-equazione, disequazione, semplifica | 10.000 | 9984 | 16 | 3.124.688 | 0 | 0.36 |
| 5 | 2 | disequazione, ce-equazione, dominio, semplifica, denominatore | 10.000 | 9984 | 17 | 2.940.882 | 0 | 0.34 |
| 5 | 3 | disequazione, denominatore, ce-equazione, semplifica, dominio | 10.000 | 9987 | 13 | 3.845.769 | 0 | 0.36 |
| 6 | 3 | catena, dominio, denominatore, ruffini, semplifica | 10.000 | 9989 | 11 | 4.545.000 | 0 | 0.42 |
| 7 | 3 | dominio, mcdmcm, semplifica, denominatore, catena | 10.000 | 9827 | 177 | 282.458 | 0 | 0.63 |

## Livello 5, tipo per tipo (5000 esercizi ciascuno, solo informativo)

| Livello | Fase | Tipi | Esercizi | Distinti | Coppie uguali | Spazio stimato | Con errori | ms/esercizio |
|---|---|---|---|---|---|---|---|---|
| 5 | 1 | semplifica | 5000 | 4956 | 45 | 277.722 | 0 | 0.28 |
| 5 | 1 | denominatore | 5000 | 4995 | 5 | 2.499.500 | 0 | 0.48 |
| 5 | 1 | dominio | 5000 | 4965 | 35 | 357.071 | 0 | 0.15 |
| 5 | 1 | ce-equazione | 5000 | 5000 | 0 | oltre 50.000.000 | 0 | 0.23 |
| 5 | 1 | disequazione | 5000 | 4995 | 5 | 2.499.500 | 0 | 0.49 |
| 5 | 2 | semplifica | 5000 | 4976 | 24 | 520.729 | 0 | 0.28 |
| 5 | 2 | denominatore | 5000 | 4998 | 2 | 6.248.750 | 0 | 0.48 |
| 5 | 2 | dominio | 5000 | 4970 | 30 | 416.583 | 0 | 0.15 |
| 5 | 2 | ce-equazione | 5000 | 5000 | 0 | oltre 50.000.000 | 0 | 0.23 |
| 5 | 2 | disequazione | 5000 | 4996 | 4 | 3.124.375 | 0 | 0.48 |
| 5 | 3 | semplifica | 5000 | 4984 | 16 | 781.094 | 0 | 0.27 |
| 5 | 3 | denominatore | 5000 | 4998 | 2 | 6.248.750 | 0 | 0.49 |
| 5 | 3 | dominio | 5000 | 4989 | 11 | 1.136.136 | 0 | 0.21 |
| 5 | 3 | ce-equazione | 5000 | 5000 | 0 | oltre 50.000.000 | 0 | 0.25 |
| 5 | 3 | disequazione | 5000 | 4995 | 5 | 2.499.500 | 0 | 0.49 |

## Anti-ripetizione (40 partite da 25 esercizi, memoria condivisa)

| Livello | Fase | Esercizi | Doppioni nella partita | Isomorfi a meno di 5 | Tornati dagli ultimi 500 | Memoria |
|---|---|---|---|---|---|---|
| 0 | 1 | 1000 | 0 | 0 | 0 | 500 |
| 1 | 1 | 1000 | 0 | 0 | 0 | 500 |
| 2 | 1 | 1000 | 0 | 0 | 0 | 500 |
| 3 | 1 | 1000 | 0 | 0 | 0 | 500 |
| 4 | 1 | 1000 | 0 | 0 | 0 | 500 |
| 5 | 1 | 1000 | 0 | 0 | 0 | 500 |
| 6 | 3 | 1000 | 0 | 0 | 0 | 500 |
| 7 | 3 | 1000 | 0 | 0 | 0 | 500 |

## Criteri

- Spazio ≥ 100 000 in ogni livello e fase: sì.
- Difficoltà sempre nella fascia, soluzioni intere e non ambigue, distrattori tutti sbagliati: sì (275.000 esercizi).
- Somma e differenza di cubi solo nel livello 7 (e lì sempre): sì.
- Anti-ripetizione: sì.
- Tempo medio per esercizio: al massimo 0.97 ms su questo portatile.

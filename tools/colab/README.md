# Ricette Colab — Orfini Math Lab

Lavori pesanti che scaldano il portatile, su una VM Colab. Il ciclo è gestito da
`invia.sh`: **new → upload → exec → download → stop**, con la sessione fermata
anche se qualcosa fallisce. Guida completa: [`docs/COLAB_GPU.md`](../../docs/COLAB_GPU.md).

```
bash tools/colab/invia.sh [--gpu CPU|T4|L4|G4|H100|A100] [--high-mem] [--si-paga]
                          [--inattivita SEC] [--max-min MIN] [--locale]
                          [--upload LOCALE[:REMOTO]]... RICETTA [ARG...]
```

Senza `--gpu` si lavora su CPU. Le opzioni valgono anche dopo il nome della ricetta,
quindi funzionano con npm: `npm run colab:manim -- --upload scena.py Scena -qh`.

| Ricetta | A cosa serve | Macchina | Esempio |
|---|---|---|---|
| `fumo.py` | verifica della catena (~2 min) | CPU | `npm run colab:fumo` |
| `render_manim.py` | render Manim, più scene in parallelo, provino | CPU | `npm run colab:manim -- --upload scena.py Intro Finale -qh` |
| `mesh_risoluzione.py` | TPMS stampabile ad alta risoluzione → STL in mm | CPU (`--high-mem` oltre ris 800) | `npm run colab:mesh -- gyroid ris=600 celle=3 lato=60 spessore=1.2` |
| `addestra_modello.py` | esperimenti di AI (PyTorch), seme fisso | T4 | `npm run colab:addestra -- 200 64` |
| `simulazione_gpu.py` | simulazioni lunghe (CuPy + kernel CUDA) | T4 | `npm run colab:simulazione -- 16384 2000` |

**Prima di pagare una VM**: `npm run colab:prova -- RICETTA argomenti-piccoli` esegue la
ricetta sul portatile (al più 4 processi), per esempio
`npm run colab:prova -- mesh_risoluzione.py gyroid ris=120`. Le ricette che chiedono la GPU
lì si fermano subito.

Convenzioni delle ricette (vedi `comune.py`):
- argomenti in `ORFINI_ARGS`, file caricati in `ORFINI_INPUT` (`input_files()` toglie `comune.py`);
- `pip({"pacchetto": "modulo"})` installa solo ciò che manca (su Colab torch, cupy,
  scikit-image ci sono già); `apt([...])` per i pacchetti di sistema;
- ogni output in `USCITA`; `fine_lavoro()` crea lo zip che torna in `colab_uscita/<sessione>/`
  (video e immagini senza ricompressione);
- `print(..., flush=True)` a ogni fase e `with segnale("passo lungo"):` per i passi muti:
  `exec` si ferma dopo `--inattivita` secondi di silenzio;
- semi fissi: le simulazioni devono riprodursi, come nel resto del progetto.

Le ricette sono **punti di partenza**: si copiano, si adattano al lavoro vero e si
committa solo ciò che torna utile di nuovo. I risultati in `colab_uscita/` non si
committano mai: passano dai consueti test prima di entrare nel sito.

Attenzione: `colab run` **non** scarica i file di output (verificato il 2026-12-10):
scarica solo stdout/stderr. Per questo le ricette passano da `invia.sh`.

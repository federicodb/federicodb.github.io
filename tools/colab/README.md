# Ricette Colab — Orfini Math Lab

GPU T4 (o superiore) per i lavori pesanti che scaldano il portatile. Il ciclo è
gestito da `invia.sh`: **new → upload → exec → download → stop**, con rete di
sicurezza che ferma la sessione anche se qualcosa fallisce.

```
bash tools/colab/invia.sh [--gpu T4|L4|G4|H100|A100|CPU] [--high-mem] [--timeout SEC]
                          [--upload LOCALE:REMOTO]... RICETTA [ARG...]
```

| Ricetta | A cosa serve | Esempio |
|---|---|---|
| `fumo.py` | verifica della catena (CPU, ~2 min, nessun consumo) | `npm run colab:fumo` |
| `render_manim.py` | render Manim lunghi, anche `-qh` | `invia.sh --upload scena.py render_manim.py ScenaIntro -qh` |
| `mesh_risoluzione.py` | mesh TPMS/implicite ad alta risoluzione → STL | `invia.sh mesh_risoluzione.py gyroid 600` |
| `addestra_modello.py` | esperimenti di AI (PyTorch) con checkpoint | `invia.sh addestra_modello.py 200 64` |
| `simulazione_gpu.py` | simulazioni lunghe (CuPy + kernel CUDA) | `invia.sh simulazione_gpu.py 16384 2000` |

Convenzioni delle ricette (vedi `comune.py`):
- argomenti in `ORFINI_ARGS` (lista JSON), file caricati in `ORFINI_INPUT`;
- ogni output in `/content/uscita/`; `fine_lavoro()` crea lo zip che torna in
  `colab_uscita/<sessione>/`;
- `print(..., flush=True)` a ogni fase: l'`exec` ha un timeout di inattività;
- niente `Math.random` dell'entropia: semi fissi (le simulazioni devono
  riprodursi), come nel resto del progetto.

Le ricette sono **punti di partenza**: si copiano, si adattano al lavoro vero e
si committa solo ciò che torna utile di nuovo. I risultati in `colab_uscita/`
non si committano mai: passano dai consueti test prima di entrare nel sito.

Attenzione: `colab run` **non** scarica i file di output (verificato il
2026-12-10): scarica solo stdout/stderr. Per questo le ricette passano da
`invia.sh`, che fa l'`upload`/`download` espliciti e ferma la sessione.

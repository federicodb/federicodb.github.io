"""Addestra un piccolo modello PyTorch su GPU T4, con seme fisso e checkpoint.

Uso:
  bash tools/colab/invia.sh --gpu T4 addestra_modello.py 200 64
Argomenti: [epoche] [batch]
Uscita: modello.pt (pesi) + metriche.json (curva di loss/acc, tempi, versione CUDA).
Impostato come esperimento giocattolo (regressione di una curva con rumore
deterministico): sostituire dataset e architettura per l'esperimento vero.
"""

import sys

sys.path.insert(0, "/content")
from comune import USCITA, args, fine_lavoro, gpu_info, pip  # noqa: E402

import json  # noqa: E402
import os  # noqa: E402
import platform  # noqa: E402


def main() -> None:
    a = args()
    epoche = int(a[0]) if a else 200
    batch = int(a[1]) if len(a) > 1 else 64

    pip(["torch"])

    import torch
    import torch.nn as nn

    seme = 20261210
    torch.manual_seed(seme)
    dispositivo = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"[ricetta] GPU: {gpu_info()}", flush=True)
    print(f"[ricetta] torch {torch.__version__}, dispositivo {dispositivo}, "
          f"seme {seme}", flush=True)
    if dispositivo == "cpu":
        sys.exit("GPU non disponibile sulla sessione: controllare il comando di new")

    # --- dati sintetici deterministici: y = sin(2x) + eps, eps da generatore con seme
    g = torch.Generator().manual_seed(seme)
    n = 4096
    x = torch.rand(n, 1, generator=g) * 6.2831853
    y = torch.sin(2 * x) + 0.1 * torch.randn(n, 1, generator=g)
    dataset = torch.utils.data.TensorDataset(x, y)
    carico = torch.utils.data.DataLoader(dataset, batch_size=batch, shuffle=True,
                                         generator=torch.Generator().manual_seed(seme))

    # --- modello giocattolo: MLP 1-64-64-1
    modello = nn.Sequential(nn.Linear(1, 64), nn.Tanh(),
                            nn.Linear(64, 64), nn.Tanh(),
                            nn.Linear(64, 1)).to(dispositivo)
    ottimizzatore = torch.optim.Adam(modello.parameters(), lr=1e-3)
    perdita = nn.MSELoss()

    curva = []
    for epoca in range(epoche):
        tot = 0.0
        for xb, yb in carico:
            xb, yb = xb.to(dispositivo), yb.to(dispositivo)
            ottimizzatore.zero_grad()
            errore = perdita(modello(xb), yb)
            errore.backward()
            ottimizzatore.step()
            tot += errore.item() * len(xb)
        if epoca % 10 == 0 or epoca == epoche - 1:
            print(f"[ricetta] epoca {epoca:4d}  mse {tot / n:.5f}", flush=True)
            curva.append({"epoca": epoca, "mse": tot / n})

    os.makedirs(USCITA, exist_ok=True)
    torch.save(modello.state_dict(), os.path.join(USCITA, "modello.pt"))
    with open(os.path.join(USCITA, "metriche.json"), "w") as f:
        json.dump({"seme": seme, "epoche": epoche, "batch": batch,
                   "dispositivo": torch.cuda.get_device_name(0) if dispositivo == "cuda" else "cpu",
                   "torch": torch.__version__, "python": platform.python_version(),
                   "curva": curva}, f, indent=2)
    fine_lavoro("addestramento completato")


if __name__ == "__main__":
    main()

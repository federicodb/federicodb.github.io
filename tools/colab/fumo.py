"""Prova di funzionamento della catena invia.sh -> VM -> download -> stop.

Uso:
  npm run colab:fumo          # equivale a: bash tools/colab/invia.sh --gpu CPU fumo.py
Verifica in 1-2 minuti e senza consumi: sessione CPU, scrive un file con un
hash calcolato sulla VM, lo zippa; se il file torna identico in colab_uscita/
la catena e' a posto. Serve il permesso del docente solo per le GPU a pagamento.
"""

import sys

sys.path.insert(0, "/content")
from comune import USCITA, args, fine_lavoro, gpu_info  # noqa: E402

import hashlib  # noqa: E402
import json  # noqa: E402
import os  # noqa: E402
import platform  # noqa: E402
import time  # noqa: E402


def main() -> None:
    os.makedirs(USCITA, exist_ok=True)
    dati = json.dumps({
        "sessione": os.environ["ORFINI_SESSIONE"],
        "args": args(),
        "gpu": gpu_info(),
        "python": platform.python_version(),
        "epoca_vm": time.time(),
    }, sort_keys=True).encode()
    with open(os.path.join(USCITA, "fumo.json"), "wb") as f:
        f.write(dati)
    with open(os.path.join(USCITA, "fumo.json.sha256"), "w") as f:
        f.write(hashlib.sha256(dati).hexdigest() + "\n")
    print("[ricetta] file di prova scritti", flush=True)
    fine_lavoro("fumo completato")


if __name__ == "__main__":
    main()

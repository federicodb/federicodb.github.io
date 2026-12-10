"""Comune a tutte le ricette tools/colab/. Si importa con:

    import sys; sys.path.insert(0, "/content")
    from comune import ...

Convenzioni:
- gli argomenti arrivano come lista JSON in ORFINI_ARGS (sys.argv non e' affidabile via exec);
- i file caricati dall'host sono elencati in ORFINI_INPUT (percorsi remoti separati da spazio);
  il primo e' sempre comune.py: input_files() lo toglie;
- ogni output va in /content/uscita/; a fine lavoro fine_lavoro() crea l'archivio che
  invia.sh scarica in colab_uscita/;
- print sempre con flush=True (o segnale()): il timeout di exec e' di inattivita'.
"""

import importlib.util
import json
import os
import subprocess
import sys
import threading
import time
import zipfile

# sulla VM tutto sta in /content; invia.sh --locale usa una cartella temporanea
RADICE = os.environ.get("ORFINI_RADICE", "/content")
USCITA = os.path.join(RADICE, "uscita")
# formati gia' compressi: nello zip si salvano senza ricomprimerli (mp4 e png da centinaia di MB)
GIA_COMPRESSI = (".mp4", ".webm", ".png", ".jpg", ".webp", ".zip", ".gz", ".pt", ".3mf")


def args() -> list:
    return json.loads(os.environ.get("ORFINI_ARGS", "[]"))


def input_files() -> list:
    """File caricati con --upload (senza comune.py)."""
    return [f for f in os.environ.get("ORFINI_INPUT", "").split() if os.path.basename(f) != "comune.py"]


def pip(pacchetti: dict) -> None:
    """Installa solo cio' che manca. pacchetti = {nome_pip: modulo_da_importare}.
    Su Colab torch, cupy, numpy, scikit-image e matplotlib ci sono gia': reinstallarli
    vuol dire scaricare gigabyte e rischiare una build CUDA diversa da quella della VM."""
    mancanti = [p for p, modulo in pacchetti.items() if importlib.util.find_spec(modulo) is None]
    if not mancanti:
        print(f"[ricetta] gia' presenti: {', '.join(pacchetti)}", flush=True)
        return
    print(f"[ricetta] installo {', '.join(mancanti)}", flush=True)
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", *mancanti], check=True)
    importlib.invalidate_caches()


def apt(pacchetti: list) -> None:
    """Pacchetti di sistema (la VM e' Ubuntu, si e' root). In prova locale (non root) si salta."""
    if hasattr(os, "geteuid") and os.geteuid() != 0:
        print(f"[ricetta] apt saltato (non root): servono {', '.join(pacchetti)}", flush=True)
        return
    print(f"[ricetta] apt: {', '.join(pacchetti)}", flush=True)
    env = dict(os.environ, DEBIAN_FRONTEND="noninteractive")
    subprocess.run(["apt-get", "update", "-qq"], check=True, env=env, stdout=subprocess.DEVNULL)
    subprocess.run(["apt-get", "install", "-y", "-qq", "--no-install-recommends", *pacchetti],
                   check=True, env=env, stdout=subprocess.DEVNULL)


def gpu_info() -> str:
    try:
        r = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total",
                            "--format=csv,noheader"], capture_output=True, text=True, timeout=30)
        return r.stdout.strip() if r.returncode == 0 else "nessuna GPU"
    except FileNotFoundError:
        return "nessuna GPU"


class segnale:
    """Battito per i passi lunghi e muti (marching cubes, render): stampa ogni `ogni` secondi,
    cosi' il timeout di inattivita' di exec non scatta.

        with segnale("marching cubes"):
            ...
    """

    def __init__(self, cosa: str, ogni: float = 60):
        self.cosa, self.ogni, self._stop = cosa, ogni, threading.Event()

    def __enter__(self):
        t0 = time.time()

        def batti():
            while not self._stop.wait(self.ogni):
                print(f"[ricetta] {self.cosa}: {time.time() - t0:.0f} s", flush=True)
        self._t = threading.Thread(target=batti, daemon=True)
        self._t.start()
        return self

    def __exit__(self, *_):
        self._stop.set()


def fine_lavoro(descrizione: str) -> None:
    """Comprime /content/uscita/ nell'archivio che invia.sh scarica."""
    nome = os.environ["ORFINI_SESSIONE"]
    archivio = os.path.join(RADICE, f"{nome}-uscita.zip")
    with zipfile.ZipFile(archivio, "w", zipfile.ZIP_DEFLATED, compresslevel=1) as z:   # 1: STL di GB in secondi, peso quasi uguale
        for radice, _, files in os.walk(USCITA):
            for f in sorted(files):
                p = os.path.join(radice, f)
                modo = zipfile.ZIP_STORED if f.lower().endswith(GIA_COMPRESSI) else zipfile.ZIP_DEFLATED
                z.write(p, os.path.relpath(p, USCITA), compress_type=modo)
    print(f"[ricetta] {descrizione} -> {archivio} ({os.path.getsize(archivio):,} byte)", flush=True)
    for radice, _, files in os.walk(USCITA):
        for f in sorted(files):
            p = os.path.join(radice, f)
            print(f"  {os.path.relpath(p, USCITA)} ({os.path.getsize(p):,} byte)", flush=True)

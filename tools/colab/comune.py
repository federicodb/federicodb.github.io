"""Comune a tutte le ricette tools/colab/. Copia queste righe in testa.

Convenzioni:
- gli argomenti arrivano come lista JSON in ORFINI_ARGS (sys.argv non e' affidabile via exec);
- i file caricati dall'host sono elencati in ORFINI_INPUT (percorsi remoti separati da spazio);
  questo modulo e' il primo elemento: importalo con sys.path.insert(0, '/content');
- ogni output va in /content/uscita/; a fine lavoro fine_lavoro() crea l'archivio che
  invia.sh scarica in colab_uscita/;
- print sempre con flush=True: il timeout di exec e' di inativita'.
"""

import json
import os
import subprocess
import sys
import zipfile

USCITA = "/content/uscita"


def args() -> list:
    return json.loads(os.environ.get("ORFINI_ARGS", "[]"))


def input_files() -> list:
    return os.environ.get("ORFINI_INPUT", "").split() if os.environ.get("ORFINI_INPUT", "").strip() else []


def pip(pacchetti: list) -> None:
    print(f"[ricetta] installo {', '.join(pacchetti)}", flush=True)
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", *pacchetti], check=True)


def gpu_info() -> str:
    try:
        r = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total",
                            "--format=csv,noheader"], capture_output=True, text=True, timeout=30)
        return r.stdout.strip() if r.returncode == 0 else "nessuna GPU"
    except FileNotFoundError:
        return "nessuna GPU"


def fine_lavoro(descrizione: str) -> None:
    """Comprime /content/uscita/ nell'archivio che invia.sh scarica."""
    nome = os.environ["ORFINI_SESSIONE"]
    archivio = f"/content/{nome}-uscita.zip"
    with zipfile.ZipFile(archivio, "w", zipfile.ZIP_DEFLATED) as z:
        for radice, _, files in os.walk(USCITA):
            for f in files:
                p = os.path.join(radice, f)
                z.write(p, os.path.relpath(p, USCITA))
    print(f"[ricetta] {descrizione} -> {archivio}", flush=True)
    for radice, _, files in os.walk(USCITA):
        for f in sorted(files):
            p = os.path.join(radice, f)
            print(f"  {os.path.relpath(p, USCITA)} ({os.path.getsize(p)} byte)", flush=True)

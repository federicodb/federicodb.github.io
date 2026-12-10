"""Render Manim su GPU Colab (T4 o superiore).

Prerequisito: la scena Manim (file .py con la classe della scena) va caricata con
--upload, es.:
  bash tools/colab/invia.sh --gpu T4 --upload mia_scena.py render_manim.py nome_scena
Argomenti: [nome_scena] [opzioni manim...]
  - nome_scena (obbligatorio): classe della scena nel file caricato;
  - opzioni facoltative: passate a manim verbatim (es. --renderer=opengl -qh).
Con --renderer=opengl la GPU T4 accelera le scene WebGL/Cairo sfruttando i shader.
"""

import sys

sys.path.insert(0, "/content")
from comune import USCITA, args, fine_lavoro, gpu_info, input_files, pip  # noqa: E402

import os  # noqa: E402
import shutil  # noqa: E402
import subprocess  # noqa: E402


def main() -> None:
    a = args()
    if not a:
        sys.exit("uso: render_manim.py <nome_scena> [opzioni manim...]")
    scena, extra = a[0], a[1:]
    files = input_files()
    if not files:
        sys.exit("nessuna scena caricata: usa --upload scena.py prima della ricetta")
    file_scena = files[0] if not files[0].endswith("comune.py") else files[1]

    pip(["manim"])

    media = "/content/media"
    comando = ["manim", "--media_dir", media, *extra, file_scena, scena]
    print(f"[ricetta] GPU: {gpu_info()}", flush=True)
    print(f"[ricetta] {shutil.which('manim')} {' '.join(comando)}", flush=True)
    r = subprocess.run(comando)
    if r.returncode != 0:
        sys.exit(f"manim e' uscito con codice {r.returncode}")

    os.makedirs(USCITA, exist_ok=True)
    n = 0
    for radice, _, files_out in os.walk(media):
        for f in files_out:
            if f.endswith((".mp4", ".png", ".svg")):
                p = os.path.join(radice, f)
                # nome univoco: nome_scena + cartella qualita' (480p15, 1080p60...)
                qualita = os.path.basename(os.path.dirname(p))
                dest = os.path.join(USCITA, f"{scena}_{qualita}_{f}" if qualita != f else f"{scena}_{f}")
                shutil.copy2(p, dest)
                n += 1
    if n == 0:
        sys.exit("nessun mp4/png prodotto: controllare nome della scena")
    fine_lavoro(f"{n} render Manim completati")


if __name__ == "__main__":
    main()

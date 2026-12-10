#!/usr/bin/env bash
# invia.sh — ciclo completo Colab per Orfini Math Lab: new → upload → exec → download → stop.
# Uso:
#   bash tools/colab/invia.sh [--gpu T4|L4|G4|H100|A100|CPU] [--high-mem] [--timeout SEC]
#                             [--upload LOCALE:REMOTO]... RICETTA [ARG...]
# RICETTA è il nome di un file in tools/colab/ (es. render_manim.py).
# I restanti ARG vengono passati alla ricetta come lista JSON in ORFINI_ARGS.
# I file caricati con --upload finiscono in /content/ (o al percorso REMOTO
# indicato: la VM non crea directory annidate) e i loro percorsi remoti in
# ORFINI_INPUT (separati da spazio).
# L'archivio dei risultati torna in colab_uscita/<sessione>.zip, già estratto in
# colab_uscita/<sessione>/. La cartella colab_uscita/ è ignorata da Git: i risultati
# entrano nel sito solo dopo i consueti test.
set -euo pipefail

COLAB="${COLAB:-colab}"
command -v "$COLAB" >/dev/null 2>&1 || COLAB="$HOME/.local/bin/colab"
command -v "$COLAB" >/dev/null 2>&1 || { echo "invia.sh: CLI colab non trovata" >&2; exit 1; }

GPU="T4"
HIGH_MEM=""
TIMEOUT="0"
UPLOADS=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --gpu)      GPU="$2"; shift 2 ;;
    --high-mem) HIGH_MEM="--high-mem"; shift ;;
    --timeout)  TIMEOUT="$2"; shift 2 ;;
    --upload)   UPLOADS+=("$2"); shift 2 ;;
    *)          break ;;
  esac
done
[[ $# -ge 1 ]] || { echo "uso: invia.sh [--gpu ...] [--upload L:R]... RICETTA [ARG...]" >&2; exit 1; }
RICETTA="$1"; shift
ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
SCRIPT="$ROOT/tools/colab/$RICETTA"
[[ -f "$SCRIPT" ]] || { echo "invia.sh: ricetta non trovata: $SCRIPT" >&2; exit 1; }

NOME="orfini-$(basename "$RICETTA" .py)-$(date +%Y%m%d-%H%M%S)"
USDITA="$ROOT/colab_uscita/$NOME"
mkdir -p "$ROOT/colab_uscita"

cleanup() { "$COLAB" stop -s "$NOME" >/dev/null 2>&1 || true; }
trap cleanup EXIT

echo "[invia] sessione $NOME (gpu: $GPU)"
if [[ "$GPU" == "CPU" ]]; then
  "$COLAB" new -s "$NOME" $HIGH_MEM
else
  "$COLAB" new -s "$NOME" --gpu "$GPU" $HIGH_MEM
fi

INPUT_REMOTI=("/content/comune.py")
"$COLAB" upload -s "$NOME" "$ROOT/tools/colab/comune.py" "/content/comune.py"
for UP in "${UPLOADS[@]:-}"; do
  [[ -z "$UP" ]] && continue
  LOCALE="${UP%%:*}"
  REMOTO="${UP#*:}"
  [[ "$LOCALE" == "$UP" ]] && REMOTO="/content/$(basename "$LOCALE")"
  "$COLAB" upload -s "$NOME" "$LOCALE" "$REMOTO"
  INPUT_REMOTI+=("$REMOTO")
done

ARGS_JSON="[]"
if [[ $# -gt 0 ]]; then
  ARGS_JSON="$(python3 -c 'import json,sys; print(json.dumps(sys.argv[1:]))' "$@")"
fi

"$COLAB" exec -s "$NOME" --timeout "$TIMEOUT" \
  --env ORFINI_SESSIONE="$NOME" \
  --env ORFINI_INPUT="${INPUT_REMOTI[*]:-}" \
  --env ORFINI_ARGS="$ARGS_JSON" \
  -f "$SCRIPT"

"$COLAB" download -s "$NOME" "/content/$NOME-uscita.zip" "$USDITA.zip"
unzip -o -q "$USDITA.zip" -d "$USDITA"
"$COLAB" stop -s "$NOME"
trap - EXIT

echo "[invia] risultati in colab_uscita/$NOME/"

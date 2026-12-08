#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

MODEL_DIR="$ROOT/backend/voices"
MODEL="$MODEL_DIR/en_US-lessac-medium.onnx"
CONFIG="$MODEL.json"
BASE_URL="https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/medium"

command -v curl >/dev/null 2>&1 || { echo "curl is required."; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "Docker CLI is required. Install Docker Desktop or Colima first."; exit 1; }

if ! docker info >/dev/null 2>&1; then
  if command -v colima >/dev/null 2>&1; then
    echo "Starting Colima..."
    colima start
  else
    echo "Docker is installed but its engine is not running. Start Docker Desktop and rerun."
    exit 1
  fi
fi

docker compose version >/dev/null 2>&1 || {
  echo "Docker Compose v2 is required."
  exit 1
}

mkdir -p "$MODEL_DIR"

if [[ ! -s "$MODEL" ]]; then
  echo "Downloading the default Piper voice model (about 64 MB)..."
  curl --fail --location --retry 3 --output "$MODEL.tmp" "$BASE_URL/en_US-lessac-medium.onnx"
  mv "$MODEL.tmp" "$MODEL"
fi

if [[ ! -s "$CONFIG" ]]; then
  echo "Downloading the matching Piper model configuration..."
  curl --fail --location --retry 3 --output "$CONFIG.tmp" "$BASE_URL/en_US-lessac-medium.onnx.json"
  mv "$CONFIG.tmp" "$CONFIG"
fi

echo "Building and starting Voxate..."
docker compose up --build -d

echo "Waiting for Voxate API..."
for attempt in $(seq 1 60); do
  if curl --fail --silent http://127.0.0.1:8080/api/health > /tmp/voxate-health.json; then
    cat /tmp/voxate-health.json
    echo
    if grep -q '"tts_ready": true' /tmp/voxate-health.json; then
      echo "Voxate is running: http://localhost:8080"
      exit 0
    fi
    echo "The app is running, but TTS is not ready. Check the model path and container logs."
    exit 1
  fi
  sleep 2
done

echo "Voxate did not become healthy. Recent logs:"
docker compose logs --tail=100
exit 1

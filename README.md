# Voxate

Voxate is a self-hosted audio workspace. Speech generation and transcription run on infrastructure you control; the project has no ElevenLabs dependency.

## Included and working
- Text-to-speech through a locally installed Piper voice model.
- Audio/video transcription through faster-whisper.
- Local WAV output storage and a generated-audio library.
- Local Piper voice discovery.
- Responsive React interface for desktop and mobile.
- Docker Compose deployment for a private home network.

Voice cloning, voice conversion, dubbing, prompt-based sound-effect generation, user accounts and multi-user hosting are not implemented. These are not presented as working features.

## Quick start — Docker

Requirements: Docker Desktop with Compose enabled, and a Piper ONNX voice model plus its matching JSON config.

1. Clone this repository.
2. Copy `.env.example` to `.env` and adjust the model filename if needed.
3. Put the Piper `.onnx` model and matching `.onnx.json` file in `backend/voices/`.
4. Start Voxate:

```bash
docker compose up --build -d
```

4. Open `http://localhost:8080` on your Mac. To use it from your iPhone on the same trusted Wi-Fi network, open `http://YOUR-MAC-LAN-IP:8080`.

The default voice path is `/app/voices/en_US-lessac-medium.onnx`. If your model has a different filename, set `VOX_PIPER_MODEL` in a root `.env` file to the matching container path, for example:

```env
VOX_PIPER_MODEL=/app/voices/en_US-amy-medium.onnx
VOXATE_PORT=8080
VOX_WHISPER_MODEL=small
```

Restart after configuration changes with `docker compose up -d`.

The first transcription may take time because faster-whisper downloads its selected model. The default is `small` on CPU with int8 quantization. Change `VOX_WHISPER_MODEL` to `base` for a smaller/faster model or `medium` for higher accuracy if your Mac has sufficient memory.

## Development setup

Backend (Python 3.11+):
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pip install piper-tts faster-whisper
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Set `VOX_PIPER_MODEL` to the absolute path of your local Piper `.onnx` model. Set `VOX_VOICE_DIR` to a directory containing additional Piper models.

Frontend (Node.js 20+), in another terminal:
```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The development server proxies `/api` and `/media` to the backend.

## Configuration and privacy

See `backend/.env.example` for backend settings. Docker Compose stores generated audio in a named Docker volume and mounts voice models read-only. Back up the `voxate-data` volume if you need to preserve generated audio.

The Docker Compose port is reachable by devices on the same LAN. Do not forward it from your router or expose it directly to the public internet: this release has no login or multi-user access control. Use a trusted private network. Public hosting requires authentication, HTTPS, rate limits, quotas, user isolation and additional security review.

## Verification

GitHub Actions builds the production frontend and runs the backend API tests on pushes and pull requests. To run locally:

```bash
cd frontend && npm install && npm run build
cd ../backend && python -m pip install -r requirements.txt && PYTHONPATH=. pytest -q
```

# Voxate

Voxate is a self-hosted audio workspace. It runs speech generation and transcription on infrastructure you control; it does not depend on ElevenLabs.

## Working features
- Text-to-speech through a locally installed Piper voice model.
- Audio/video transcription through faster-whisper.
- Local audio output storage and a project library.
- Voice model discovery from a local voices directory.
- Responsive React interface for desktop and mobile.

Voice cloning, voice conversion, dubbing, sound-effect generation, accounts and multi-user hosting are not implemented in this release. They are not represented as working features.

## Requirements
- Node.js 20+
- Python 3.11+
- A Piper ONNX voice model (plus its matching JSON config) for speech generation.
- faster-whisper and its model download for transcription.

## Setup

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit VOX_PIPER_MODEL to the absolute path of your Piper .onnx file.
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Install optional local model engines:
```bash
pip install piper-tts faster-whisper
```

Place additional Piper `.onnx` models and their matching `.onnx.json` config files in `backend/voices/`.

### Frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal. The frontend proxies `/api` and `/media` to the local backend.

## Configuration
See `backend/.env.example`. Keep the API bound to localhost unless it is behind an authenticated HTTPS reverse proxy. The development server is not safe to expose directly to the public internet. Audio is stored under `VOX_DATA_DIR`; protect and back up that directory yourself.

## Checks
```bash
cd frontend && npm ci && npm run build
cd ../backend && python -m pip install -r requirements.txt && python -m pytest
```

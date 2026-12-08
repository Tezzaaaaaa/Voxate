# VOX Studio
A private, self-hostable audio studio independent of ElevenLabs.

## Stack
- React + Vite + TypeScript
- Tailwind CSS + Radix UI primitives + shadcn/ui-style components
- FastAPI backend
- Local Piper text-to-speech and faster-whisper transcription adapters

## Run
Backend (Python 3.11+):
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Frontend (Node 20+):
```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0
```
Open the Vite address on your Mac or another device on the same trusted network.

Configure `VOX_PIPER_MODEL` with a downloaded Piper `.onnx` voice model to enable TTS. The transcription endpoint uses faster-whisper when installed. See `backend/.env.example`.

## Important
This is a deployable starter, not a completed ElevenLabs-equivalent. Voice cloning, voice conversion, dubbing, and text-prompt sound generation are represented in the UI roadmap but are not enabled yet. Before public deployment, add authentication, HTTPS, reverse proxy, upload quotas, user isolation, job queueing, and secure secrets management. Do not expose the development server directly to the internet.

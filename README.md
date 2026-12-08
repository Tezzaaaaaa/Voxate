# Voxate

Voxate is a self-hosted audio workspace. Speech generation and transcription run on infrastructure you control; the project has no ElevenLabs dependency.

## Open the site

| Where you are running it | Site link |
| --- | --- |
| Docker Compose (default) | http://localhost:8080 |
| Another device on the same Wi-Fi | `http://YOUR-MAC-LAN-IP:8080` (see below) |
| Local development (`npm run dev`) | the Vite URL printed in the terminal (usually http://localhost:5173) |

When you run Voxate inside an Arena conversation, open the **Voxate site** live preview panel in the chat instead of a stored URL. Preview addresses are temporary — they only exist while that sandbox is running, which is why this README does not hardcode one.

## Included and working
- Text-to-speech through a local Piper voice model.
- Audio/video transcription through faster-whisper.
- Local WAV output storage and a generated-audio library.
- Local Piper voice discovery.
- Responsive React interface for desktop and mobile.
- Docker Compose deployment for a private home network.

Voice cloning, voice conversion, dubbing, prompt-based sound-effect generation, user accounts and multi-user hosting are not implemented. These are not presented as working features.

## Quick start — Mac

Requirements: macOS, Docker with Compose v2 (Docker Desktop or Colima), and an internet connection for the initial model downloads.

1. Clone the repository:
   ```bash
   git clone https://github.com/Tezzaaaaaa/Voxate.git
   cd Voxate
   ```
2. Run the setup script:
   ```bash
   bash scripts/setup-mac.sh
   ```

The script starts Colima if Docker is not already running, downloads the default Piper voice model and matching configuration from the official `rhasspy/piper-voices` Hugging Face repository, builds the containers, starts Voxate, and checks the API health endpoint.

When setup reports success, open **http://localhost:8080** on the Mac. The default voice model download is about 64 MB. The first transcription may take additional time because faster-whisper downloads its model on first use.

To stop Voxate:
```bash
docker compose down
```

To start it again later:
```bash
docker compose up -d
```

## Use from iPhone on the same private Wi-Fi

Find your Mac's local network IP address in **System Settings → Network → Wi-Fi → Details**. Then open `http://YOUR-MAC-LAN-IP:8080` on the iPhone. Both devices must be on the same trusted network, and macOS firewall settings must allow the connection.

## Configuration

The default Piper model path inside the container is `/app/voices/en_US-lessac-medium.onnx`. Add further Piper `.onnx` files and their matching `.onnx.json` files to `backend/voices/`; they will be discovered by the API.

Root `.env` settings:
```env
VOXATE_PORT=8080
VOX_PIPER_MODEL=/app/voices/en_US-lessac-medium.onnx
VOX_WHISPER_MODEL=small
VOX_WHISPER_DEVICE=cpu
VOX_WHISPER_COMPUTE=int8
```

Use `base` for a smaller/faster transcription model or `medium` for higher accuracy if the Mac has sufficient memory. Restart after changing settings with `docker compose up -d`.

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

Set `VOX_PIPER_MODEL` to the absolute path of your local Piper `.onnx` model and `VOX_VOICE_DIR` to the directory containing voice models.

Frontend (Node.js 20+), in another terminal:
```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The development server proxies `/api` and `/media` to the backend.

## Configuration and privacy

Docker Compose stores generated audio in the named `voxate-data` volume and mounts voice models read-only. Back up the volume if you need to preserve generated audio.

This release has no login or multi-user access control. Keep it on a trusted private network. Do not forward its port from your router or expose it directly to the public internet. Public hosting requires authentication, HTTPS, rate limits, quotas, user isolation and additional security review.

## Verification

GitHub Actions builds the production frontend and runs the backend API tests on pushes and pull requests. To run locally:
```bash
cd frontend && npm install && npm run build
cd ../backend && python -m pip install -r requirements.txt && PYTHONPATH=. pytest -q
```

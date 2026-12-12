# Voxate

**A self-hosted voice and audio workspace.**

## About Voxate

Voxate is an open-source, self-hosted browser application for generating speech from text and transcribing audio or video. It combines Piper text-to-speech and faster-whisper transcription in a React interface backed by a FastAPI service. Generated WAV files are stored locally, and the application can be run on a Mac or another Docker-capable machine.

- **Application address (after local setup):** http://localhost:8080
- **Source code:** https://github.com/Tezzaaaaaa/Voxate
- **Deployment model:** Self-hosted with Docker Compose
- **Current status:** Functional MVP; see the implemented and not-yet-implemented feature lists below.

The application does not currently have a publicly hosted production website. The localhost address is available only on the machine running Voxate; it is not a public link that other people can open over the internet.

Voxate brings local text-to-speech and audio transcription into one browser-based interface. It uses Piper for speech generation and faster-whisper for transcription, with generated audio stored on your own machine.

> **Project status:** Voxate is an early, functional MVP. This README documents implemented capabilities separately from planned work.

## What works today

- **Text to speech:** Generate speech from text using a locally installed Piper voice model.
- **Voice selection:** Discover available Piper ONNX voice models in the configured voice directory.
- **Audio and video transcription:** Transcribe supported uploads with faster-whisper.
- **Generated audio library:** Browse generated WAV files saved in local application storage.
- **Self-hosted deployment:** Run the frontend and API together using Docker Compose.
- **Local API:** FastAPI endpoints for health, voices, speech generation, transcription and generated audio projects.

### Not implemented yet

Voice cloning, voice conversion, dubbing, prompt-based sound-effect generation, user authentication, multi-user accounts and hosted public access are not currently implemented.

## Technology

| Layer | Technologies |
| --- | --- |
| Web interface | React 18, TypeScript, Vite |
| UI components | Tailwind CSS, Radix UI, Lucide, class-variance-authority |
| API | Python 3.11, FastAPI, Pydantic, Uvicorn |
| Text to speech | Piper TTS |
| Transcription | faster-whisper |
| Media processing | FFmpeg |
| Runtime | Docker, Docker Compose, Nginx |

## Quick start — macOS

### Requirements

- macOS
- Docker Desktop or Colima
- Docker Compose v2
- Git, curl and an internet connection for initial setup

### 1. Clone the repository

~~~bash
git clone https://github.com/Tezzaaaaaa/Voxate.git
cd Voxate
~~~

### 2. Run the setup script

~~~bash
bash scripts/setup-mac.sh
~~~

The script checks Docker and Compose, starts Colima if Docker is not already available, downloads the default Piper voice and matching configuration, builds the containers, starts the application and checks the API health endpoint.

The default voice is **US English — Lessac, medium**. Its model download is approximately 64 MB.

### 3. Open Voxate

When setup reports success, open **http://localhost:8080**.

The first transcription may take longer while faster-whisper downloads its selected model.

## Run and maintain

Start the application:

~~~bash
docker compose up -d
~~~

View service logs:

~~~bash
docker compose logs -f
~~~

Stop the application:

~~~bash
docker compose down
~~~

Stop the application and remove its generated-data volume (this permanently deletes locally stored generated audio):

~~~bash
docker compose down -v
~~~

## Use from another device on your network

To open Voxate on an iPhone, tablet or another computer:

1. Connect both devices to the same trusted private Wi-Fi network.
2. Find the Mac's local IP address in **System Settings → Network → Wi-Fi → Details**.
3. Open http://YOUR-MAC-IP:8080 on the other device.
4. Allow the connection through the macOS firewall if prompted.

Replace YOUR-MAC-IP with the Mac's actual local network address.

## Configuration

Docker Compose reads the following optional environment variables from a root .env file:

| Variable | Default | Purpose |
| --- | --- | --- |
| VOXATE_PORT | 8080 | Host port for the web interface |
| VOX_PIPER_MODEL | /app/voices/en_US-lessac-medium.onnx | Piper model path inside the backend container |
| VOX_WHISPER_MODEL | small | faster-whisper model size or identifier |
| VOX_WHISPER_DEVICE | cpu | Transcription compute device |
| VOX_WHISPER_COMPUTE | int8 | faster-whisper compute type |
| VOX_ALLOWED_ORIGINS | http://localhost:8080 | Allowed browser origins for the API |

Example:

~~~env
VOXATE_PORT=8080
VOX_PIPER_MODEL=/app/voices/en_US-lessac-medium.onnx
VOX_WHISPER_MODEL=small
VOX_WHISPER_DEVICE=cpu
VOX_WHISPER_COMPUTE=int8
VOX_ALLOWED_ORIGINS=http://localhost:8080
~~~

After changing environment variables, recreate the services with docker compose up -d.

### Add Piper voices

Place each Piper voice model and its matching configuration file in backend/voices/:

~~~text
backend/voices/
├── en_US-lessac-medium.onnx
├── en_US-lessac-medium.onnx.json
└── another_voice.onnx
    another_voice.onnx.json
~~~

The backend discovers ONNX models in the configured voice directory. Set VOX_PIPER_MODEL to choose the default model. Additional models can be selected by their discovered voice identifier.

## Development

### Frontend

Requirements: Node.js 20+ and npm.

~~~bash
cd frontend
npm install
npm run dev
~~~

Vite prints the local development URL in the terminal. The development server proxies /api and /media requests to the backend.

Build and type-check the frontend:

~~~bash
npm run build
npm run typecheck
~~~

### Backend

Requirements: Python 3.11+, FFmpeg and the Piper/faster-whisper runtime dependencies.

~~~bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pip install piper-tts faster-whisper
~~~

Configure the model and voice directory paths for your local environment, then start the API:

~~~bash
export VOX_PIPER_MODEL="/absolute/path/to/voice.onnx"
export VOX_VOICE_DIR="/absolute/path/to/voices"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
~~~

Run the frontend in a separate terminal. Its Vite proxy targets the local backend.

## API reference

The FastAPI service exposes interactive API documentation at /docs when the backend is running.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/health | API, TTS model and transcription dependency status |
| GET | /api/voices | List discovered Piper voices |
| POST | /api/tts | Generate a WAV file from text |
| POST | /api/transcribe | Transcribe an uploaded audio or video file |
| GET | /api/projects | List generated WAV files |
| GET | /media/{filename} | Retrieve a generated audio file |

Current API constraints:

- TTS accepts text up to 5,000 characters.
- WAV is the currently supported speech output format.
- Transcription accepts WAV, MP3, M4A, MP4, WEBM, OGG and FLAC uploads.
- Transcription uploads are limited to 50 MB and are deleted after processing.
- Generated WAV files are retained in local application storage.

## Data, privacy and deployment

- Generated WAV files are stored in the Docker named volume voxate-data.
- Uploaded transcription files are held temporarily for processing and removed when the request finishes.
- Piper voice files are mounted into the backend container as read-only.
- The current MVP does not provide login, user accounts or multi-user access controls.

**Keep the service on a trusted private network. Do not expose port 8080 directly to the public internet or forward it through your router.** A public deployment needs authentication, HTTPS, rate limiting, quotas, user isolation and a security review before it is suitable for multiple users.

Back up the Docker volume if you need to preserve generated audio. Removing the volume with docker compose down -v deletes that data.

## Tests and verification

Run the backend API tests:

~~~bash
cd backend
python -m pip install -r requirements.txt
PYTHONPATH=. pytest -q
~~~

Build the frontend:

~~~bash
cd frontend
npm install
npm run build
~~~

The repository's GitHub Actions workflow is intended to verify the frontend build and backend tests on pushes and pull requests.

## Repository

- **Source:** https://github.com/Tezzaaaaaa/Voxate
- **Default branch:** main
- **License:** Refer to the repository's license file.

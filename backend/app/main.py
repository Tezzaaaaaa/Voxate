import os
import uuid
import wave
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

DATA_DIR = Path(os.getenv("VOX_DATA_DIR", "./vox-data")).resolve()
AUDIO_DIR = DATA_DIR / "audio"
UPLOAD_DIR = DATA_DIR / "uploads"
VOICE_DIR = Path(os.getenv("VOX_VOICE_DIR", "./voices")).resolve()
for directory in (AUDIO_DIR, UPLOAD_DIR):
    directory.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Voxate API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[x.strip() for x in os.getenv("VOX_ALLOWED_ORIGINS", "http://localhost:5173").split(",") if x.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
app.mount("/media", StaticFiles(directory=str(AUDIO_DIR)), name="media")


class TTSRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)
    voice_id: str = "default"
    output_format: str = "wav"


@app.get("/")
def root():
    return {
        "name": "Voxate API",
        "version": "1.0.0",
        "health": "/api/health",
        "voices": "/api/voices",
        "docs": "/docs",
    }


@app.get("/api/health")
def health():
    model = os.getenv("VOX_PIPER_MODEL")
    return {
        "status": "ok",
        "product": "Voxate",
        "tts_ready": bool(model and Path(model).is_file()),
        "transcription_ready": _module_available("faster_whisper"),
        "storage": "local",
    }


def _module_available(name: str) -> bool:
    try:
        __import__(name)
        return True
    except ImportError:
        return False


@app.get("/api/voices")
def voices():
    configured = os.getenv("VOX_PIPER_MODEL")
    models = []
    if configured and Path(configured).is_file():
        models.append({"id": "default", "name": Path(configured).stem, "engine": "piper", "ready": True})
    if VOICE_DIR.is_dir():
        configured_resolved = Path(configured).resolve() if configured else None
        for model in sorted(VOICE_DIR.glob("*.onnx")):
            if configured_resolved and model.resolve() == configured_resolved:
                continue
            models.append({"id": model.stem, "name": model.stem.replace("_", " "), "engine": "piper", "ready": True, "path": str(model)})
    if not models:
        models.append({"id": "default", "name": "No voice model configured", "engine": "piper", "ready": False})
    return {"voices": [{k: v for k, v in item.items() if k != "path"} for item in models]}


@app.post("/api/tts")
def text_to_speech(request: TTSRequest):
    if request.output_format != "wav":
        raise HTTPException(400, "Only WAV output is currently supported.")
    model_path = os.getenv("VOX_PIPER_MODEL")
    if request.voice_id != "default":
        if not request.voice_id or Path(request.voice_id).name != request.voice_id:
            raise HTTPException(400, "Invalid voice identifier.")
        candidate = (VOICE_DIR / f"{request.voice_id}.onnx").resolve()
        if candidate.parent != VOICE_DIR.resolve():
            raise HTTPException(400, "Invalid voice identifier.")
        if candidate.is_file():
            model_path = str(candidate)
    if not model_path or not Path(model_path).is_file():
        raise HTTPException(503, "No Piper voice model is configured. Set VOX_PIPER_MODEL or add an ONNX model to VOX_VOICE_DIR.")
    try:
        from piper import PiperVoice
        voice = PiperVoice.load(model_path)
        name = f"{uuid.uuid4().hex}.wav"
        target = AUDIO_DIR / name
        with target.open("wb") as output:
            if hasattr(voice, "synthesize_wav"):
                # piper-tts >= 1.3 writes through a wave.Wave_write handle
                with wave.open(output, "wb") as wav_file:
                    voice.synthesize_wav(request.text, wav_file)
            else:
                # older piper-tts writes WAV bytes to a file object
                voice.synthesize(request.text, output)
    except ImportError:
        raise HTTPException(503, "Piper is not installed. Install the backend voice dependencies.")
    except Exception as exc:
        if "target" in locals():
            target.unlink(missing_ok=True)
        raise HTTPException(500, f"Speech generation failed: {type(exc).__name__}")
    return {"audio_url": f"/media/{name}", "filename": name, "engine": "piper"}


@app.post("/api/transcribe")
async def transcribe(file: UploadFile = File(...)):
    suffix = Path(file.filename or "audio").suffix.lower()
    allowed = {".wav", ".mp3", ".m4a", ".mp4", ".webm", ".ogg", ".flac"}
    if suffix not in allowed:
        raise HTTPException(415, "Unsupported audio format.")
    saved = UPLOAD_DIR / f"{uuid.uuid4().hex}{suffix}"
    try:
        size = 0
        with saved.open("wb") as destination:
            while chunk := await file.read(1024 * 1024):
                size += len(chunk)
                if size > 50 * 1024 * 1024:
                    raise HTTPException(413, "Upload exceeds 50 MB.")
                destination.write(chunk)
        try:
            from faster_whisper import WhisperModel
        except ImportError:
            raise HTTPException(503, "Transcription is unavailable. Install faster-whisper.")
        model = WhisperModel(
            os.getenv("VOX_WHISPER_MODEL", "small"),
            device=os.getenv("VOX_WHISPER_DEVICE", "cpu"),
            compute_type=os.getenv("VOX_WHISPER_COMPUTE", "int8"),
        )
        segments, info = model.transcribe(str(saved))
        transcript = " ".join(segment.text.strip() for segment in segments).strip()
        return {"text": transcript, "language": info.language, "duration": info.duration, "engine": "faster-whisper"}
    finally:
        saved.unlink(missing_ok=True)
        await file.close()


@app.get("/api/projects")
def projects():
    items = []
    for path in sorted(AUDIO_DIR.iterdir(), key=lambda item: item.stat().st_mtime, reverse=True):
        if path.is_file() and path.suffix.lower() == ".wav":
            stat = path.stat()
            items.append({"filename": path.name, "url": f"/media/{path.name}", "size": stat.st_size, "created_at": stat.st_mtime})
    return {"projects": items}

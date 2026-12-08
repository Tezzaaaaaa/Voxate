import os, uuid
from pathlib import Path
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

DATA_DIR=Path(os.getenv('VOX_DATA_DIR','./vox-data')).resolve()
AUDIO_DIR=DATA_DIR/'audio'; UPLOAD_DIR=DATA_DIR/'uploads'
AUDIO_DIR.mkdir(parents=True,exist_ok=True); UPLOAD_DIR.mkdir(parents=True,exist_ok=True)
app=FastAPI(title='VOX Studio API',version='0.1.0')
app.add_middleware(CORSMiddleware,allow_origins=os.getenv('VOX_ALLOWED_ORIGINS','http://localhost:5173').split(','),allow_credentials=True,allow_methods=['GET','POST'],allow_headers=['*'])
app.mount('/media',StaticFiles(directory=str(AUDIO_DIR)),name='media')
class TTSRequest(BaseModel):
 text:str=Field(min_length=1,max_length=5000)
 voice_id:str='default'
 output_format:str='wav'
@app.get('/api/health')
def health(): return {'status':'ok','product':'VOX Studio','storage':'local'}
@app.post('/api/tts')
def text_to_speech(request:TTSRequest):
 try: from piper import PiperVoice
 except ImportError: raise HTTPException(503,'Local TTS engine is not installed. Install Piper and configure VOX_PIPER_MODEL.')
 model_path=os.getenv('VOX_PIPER_MODEL')
 if not model_path or not Path(model_path).is_file(): raise HTTPException(503,'Set VOX_PIPER_MODEL to a downloaded Piper voice model file.')
 if request.output_format!='wav': raise HTTPException(400,'This Piper adapter currently outputs WAV.')
 name=f'{uuid.uuid4().hex}.wav'; target=AUDIO_DIR/name
 try:
  voice=PiperVoice.load(model_path)
  with target.open('wb') as f: voice.synthesize(request.text,f)
 except Exception as exc: raise HTTPException(500,f'TTS generation failed: {type(exc).__name__}')
 return {'audio_url':f'/media/{name}','filename':name,'engine':'piper'}
@app.post('/api/transcribe')
async def transcribe(file:UploadFile=File(...)):
 suffix=Path(file.filename or 'audio').suffix.lower()
 if suffix not in {'.wav','.mp3','.m4a','.mp4','.webm','.ogg','.flac'}: raise HTTPException(415,'Unsupported audio format.')
 data=await file.read(50*1024*1024+1)
 if len(data)>50*1024*1024: raise HTTPException(413,'Upload exceeds 50 MB.')
 saved=UPLOAD_DIR/f'{uuid.uuid4().hex}{suffix}'; saved.write_bytes(data)
 try:
  from faster_whisper import WhisperModel
  model=WhisperModel(os.getenv('VOX_WHISPER_MODEL','small'),device=os.getenv('VOX_WHISPER_DEVICE','cpu'),compute_type=os.getenv('VOX_WHISPER_COMPUTE','int8'))
  segments,info=model.transcribe(str(saved)); transcript=' '.join(s.text.strip() for s in segments).strip()
  return {'text':transcript,'language':info.language,'duration':info.duration,'engine':'faster-whisper'}
 except ImportError: raise HTTPException(503,'Install faster-whisper to enable local transcription.')
 except Exception as exc: raise HTTPException(500,f'Transcription failed: {type(exc).__name__}')
 finally: saved.unlink(missing_ok=True)
@app.get('/api/voices')
def voices(): return {'voices':[{'id':'default','name':'Default local voice','engine':'piper','status':'requires_model_setup'}]}
@app.get('/api/projects')
def projects(): return {'projects':[{'filename':p.name,'url':f'/media/{p.name}','size':p.stat().st_size} for p in AUDIO_DIR.iterdir() if p.is_file()]}

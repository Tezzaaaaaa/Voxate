import { useEffect, useState } from 'react';
import { AudioWaveform, AudioLines, Mic2, Subtitles, Waves, FolderOpen, Settings2, Sparkles, Download, Clock3, ChevronDown, MoreHorizontal, Headphones, Zap, CircleHelp, Languages, WandSparkles, Play, Upload, FileAudio, RefreshCw } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';

const nav = [['Studio', AudioWaveform], ['Voices', Mic2], ['Speech to text', Subtitles], ['Voice changer', WandSparkles], ['Dubbing', Languages], ['Sound effects', Waves], ['Projects', FolderOpen]] as const;
type Voice = { id: string; name: string; engine: string; ready: boolean };
type Project = { filename: string; url: string; size: number; created_at: number };
const API = '';

export default function App() {
  const [active, setActive] = useState('Studio');
  const [script, setScript] = useState('The best stories are the ones that make you feel something. Give your words a voice that brings them to life.');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [audio, setAudio] = useState('');
  const [voiceId, setVoiceId] = useState('default');
  const [voices, setVoices] = useState<Voice[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [transcript, setTranscript] = useState('');
  const [health, setHealth] = useState<{tts_ready:boolean;transcription_ready:boolean}|null>(null);

  async function loadData() {
    try {
      const [h, v, p] = await Promise.all([fetch(API + '/api/health'), fetch(API + '/api/voices'), fetch(API + '/api/projects')]);
      if (h.ok) setHealth(await h.json());
      if (v.ok) setVoices((await v.json()).voices);
      if (p.ok) setProjects((await p.json()).projects);
    } catch { setHealth(null); }
  }
  useEffect(() => { void loadData(); }, []);

  async function generate() {
    setBusy(true); setNotice('Generating speech…'); setAudio('');
    try {
      const response = await fetch(API + '/api/tts', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({text:script, voice_id:voiceId}) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Speech generation failed.');
      setAudio(data.audio_url); setNotice('Speech generated successfully.'); await loadData();
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not reach the Voxate server.'); }
    finally { setBusy(false); }
  }

  async function transcribe(file?: File) {
    if (!file) return;
    setBusy(true); setNotice('Transcribing audio. The first run may download the selected speech model.');
    const body = new FormData(); body.append('file', file);
    try {
      const response = await fetch(API + '/api/transcribe', {method:'POST', body});
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Transcription failed.');
      setTranscript(data.text); setNotice('Transcription complete.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Transcription failed.'); }
    finally { setBusy(false); }
  }

  const title = active === 'Studio' ? 'Text to speech' : active;
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><AudioWaveform size={19}/></span>vox<span className="dot">.</span><small>SELF-HOSTED</small></div>
      <div className="workspace"><b>V</b><span><strong>Personal workspace</strong><small>Local instance</small></span><ChevronDown size={15}/></div>
      <label>WORKSPACE</label>
      <nav>{nav.map(([name, Icon]) => <button key={name} className={active===name?'nav active':'nav'} onClick={()=>setActive(name)}><Icon size={17}/>{name}</button>)}</nav>
      <div className="side-bottom"><div className="local"><span>Local processing</span><em>{health?'Connected':'Offline'}</em><div><i/></div><small>Audio stays on your server</small></div><button className="nav" onClick={()=>setActive('Settings')}><Settings2 size={17}/>Settings</button><div className="account"><b>V</b><span><strong>Personal account</strong><small>Self-hosted instance</small></span><MoreHorizontal size={17}/></div></div>
    </aside>
    <main>
      <header><span>Workspace <i>/</i> <b>{title}</b></span><div className="header-right"><small><i/> {health?'Server connected':'Checking server'}</small><Button variant="outline" onClick={()=>void loadData()}><RefreshCw size={14}/> Refresh</Button></div></header>
      <div className="content">
        <div className="heading"><div><label>VOXATE AUDIO WORKSPACE</label><h1>{active==='Studio'?'Text to speech':active}</h1><p>{active==='Studio'?'Create speech with locally hosted voice models.':active==='Speech to text'?'Convert audio and video recordings into text.':active==='Projects'?'Listen to and download audio generated on this server.':active==='Voices'?'Manage the Piper voice models available to your server.':'This capability is not enabled in this release.'}</p></div><Button variant="outline" onClick={()=>setActive('Projects')}><Clock3 size={14}/> Library</Button></div>
        {active==='Studio' && <div className="grid">
          <section className="left">
            <Card className="editor"><div className="card-head"><div><strong><Sparkles size={15}/> Script</strong><p>Write or paste the words you want to speak.</p></div><Button variant="ghost" onClick={()=>setScript('')}>Clear</Button></div><textarea aria-label="Text to convert to speech" maxLength={5000} value={script} onChange={e=>setScript(e.target.value)} placeholder="Start writing your script…"/><div className="editor-foot"><span>Auto language detection</span><span>{script.length.toLocaleString()} / 5,000 characters</span></div></Card>
            <Card className="voice"><div className="card-head"><div><strong><Mic2 size={15}/> Voice model</strong><p>Choose an installed local Piper model.</p></div><Button variant="ghost" onClick={()=>setActive('Voices')}>Manage voices</Button></div><select aria-label="Voice model" value={voiceId} onChange={e=>setVoiceId(e.target.value)}>{voices.map(v=><option key={v.id} value={v.id} disabled={!v.ready}>{v.name}{v.ready?'':' — not configured'}</option>)}</select></Card>
            <Card className="settings"><strong><Settings2 size={15}/> Output</strong><div className="setting-row format"><span>File format<small>Uncompressed audio</small></span><b>WAV</b></div></Card>
            <div className="generate"><span><Zap size={14}/> Processed on your server</span><Button onClick={()=>void generate()} disabled={busy||!script.trim()||!health?.tts_ready}><Sparkles size={15}/>{busy?'Working…':'Generate speech'}</Button></div>
            {!health?.tts_ready && <div className="notice" role="status">Install Piper and configure VOX_PIPER_MODEL on the backend to enable speech generation.</div>}
            {notice && <div className="notice" role="status">{notice}{audio&&<a href={audio} download><Download size={14}/> Download WAV</a>}</div>}
          </section>
          <aside className="right"><Card className="preview"><div className="preview-title">OUTPUT PREVIEW <MoreHorizontal size={16}/></div><div className="wave"><div><AudioWaveform size={26}/></div><section>{Array.from({length:43},(_,i)=><i key={i} style={{height:`${12+Math.abs(Math.sin(i*2.2)*43)+((i*7)%17)}px`}}/>)}</section></div>{audio?<audio controls src={audio}/>:<div className="empty"><b>Your audio will appear here</b><p>Generate speech to listen and download your WAV file.</p></div>}</Card><Card className="tip"><b><Sparkles size={15}/></b><div><strong>Local by design</strong><p>Speech is generated using your own Piper model. No third-party voice API is called.</p></div></Card><div className="privacy"><Headphones size={16}/><div><strong>Your audio stays on your server</strong><p>Generated files are stored in your configured Voxate data directory.</p></div></div></aside>
        </div>}
        {active==='Speech to text' && <Card className="module"><div className="module-icon"><Subtitles size={23}/></div><h2>Transcribe a recording</h2><p>Upload WAV, MP3, M4A, MP4, WEBM, OGG or FLAC. Maximum 50 MB.</p><label className="upload"><Upload size={17}/> Choose audio or video<input type="file" accept="audio/*,video/mp4,video/webm" onChange={e=>void transcribe(e.target.files?.[0])}/></label>{!health?.transcription_ready&&<p className="hint">Install faster-whisper on the backend to enable transcription.</p>}{transcript&&<><textarea className="transcript" value={transcript} onChange={e=>setTranscript(e.target.value)} aria-label="Transcription result"/><Button onClick={()=>void navigator.clipboard.writeText(transcript)}>Copy transcript</Button></>}{notice&&<p role="status" className="hint">{notice}</p>}</Card>}
        {active==='Voices' && <div className="module-list">{voices.map(v=><Card className="module-row" key={v.id}><Mic2 size={19}/><div><strong>{v.name}</strong><small>Piper · {v.ready?'Ready':'Needs model setup'}</small></div><span>{v.ready?'Available':'Unavailable'}</span></Card>)}<Card className="tip"><strong>Adding voices</strong><p>Place a Piper .onnx model and its matching .onnx.json configuration in backend/voices, then refresh this page.</p></Card></div>}
        {active==='Projects' && <div className="module-list">{projects.length?projects.map(p=><Card className="module-row" key={p.filename}><FileAudio size={19}/><div><strong>{p.filename}</strong><small>{(p.size/1024/1024).toFixed(2)} MB · {new Date(p.created_at*1000).toLocaleString()}</small></div><a href={p.url} download><Download size={16}/> Download</a></Card>):<Card className="module"><FolderOpen size={24}/><h2>No generated audio yet</h2><p>Your generated WAV files will appear here.</p><Button onClick={()=>setActive('Studio')}>Open studio</Button></Card>}</div>}
        {['Voice changer','Dubbing','Sound effects','Settings'].includes(active) && <Card className="roadmap"><div><Waves size={24}/></div><h2>{active}</h2><p>{active==='Settings'?'Configure server-side model paths and storage in backend/.env.': 'This feature is not implemented yet. Voxate does not currently claim to provide voice conversion, dubbing or prompt-based sound generation.'}</p><Button variant="outline" onClick={()=>setActive('Studio')}>Back to studio</Button></Card>}
        <footer>Voxate · Self-hosted audio workspace <span>Local models · No ElevenLabs dependency</span></footer>
      </div>
    </main>
  </div>;
}

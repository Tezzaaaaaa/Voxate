import { useRef, useState } from 'react';
import { Check, Copy, Download, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Textarea } from '../components/ui/textarea';
import { errorMessage, transcribeFile, type Health, type TranscribeResult } from '../lib/api';
import { cn } from '../lib/utils';

type TranscribeViewProps = {
  health: Health | null;
};

export function TranscribeView({ health }: TranscribeViewProps) {
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState<TranscribeResult | null>(null);
  const [transcript, setTranscript] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const transcriptionReady = health?.transcription_ready ?? false;

  async function handleFile(file: File) {
    if (busy) return;
    setBusy(true);
    setFileName(file.name);
    setResult(null);
    setTranscript('');
    try {
      const data = await transcribeFile(file);
      setResult(data);
      setTranscript(data.text);
      toast.success('Transcription complete', {
        description: `Detected language: ${data.language} · ${data.duration.toFixed(1)}s of audio.`,
      });
    } catch (error) {
      toast.error('Transcription failed', { description: errorMessage(error) });
      setFileName('');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function downloadTranscript() {
    const blob = new Blob([transcript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName ? `${fileName.replace(/\.[^.]+$/, '')}.txt` : 'transcript.txt';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid max-w-5xl gap-5">
      {!health ? (
        <Alert variant="destructive">
          <AlertTitle>Server unreachable</AlertTitle>
          <AlertDescription>
            Could not reach the Voxate backend. Check that the API is running, then refresh.
          </AlertDescription>
        </Alert>
      ) : (
        !transcriptionReady && (
          <Alert variant="destructive">
            <AlertTitle>Transcription is not available</AlertTitle>
            <AlertDescription>
              Install <code className="font-mono">faster-whisper</code> on the backend to enable speech
              to text.
            </AlertDescription>
          </Alert>
        )
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Upload className="size-4 text-primary" />
            Transcribe a recording
          </CardTitle>
          <CardDescription>
            Upload WAV, MP3, M4A, MP4, WEBM, OGG or FLAC. Maximum 50 MB.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <label
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const file = event.dataTransfer.files?.[0];
              if (file) void handleFile(file);
            }}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-12 text-center transition-colors hover:border-primary/60 hover:bg-accent/30',
              dragging && 'border-primary bg-accent/40',
              busy && 'pointer-events-none opacity-70'
            )}
          >
            <input
              ref={inputRef}
              type="file"
              className="sr-only"
              accept="audio/*,video/mp4,video/webm"
              disabled={busy || !transcriptionReady}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
            <span className="grid size-12 place-items-center rounded-full border bg-muted">
              {busy ? <Loader2 className="size-5 animate-spin text-primary" /> : <Upload className="size-5 text-primary" />}
            </span>
            {busy ? (
              <>
                <p className="text-sm font-medium">Transcribing {fileName}…</p>
                <p className="text-xs text-muted-foreground">
                  The first run may download the selected speech model.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium">
                  Drop a recording here or{' '}
                  <span className="text-primary underline underline-offset-2">browse files</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Processed locally with faster-whisper · nothing is uploaded off this server
                </p>
              </>
            )}
          </label>
        </CardContent>
      </Card>

      {result && (
        <Card className="animate-fade-up">
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="size-4 text-primary" />
                Transcript
              </CardTitle>
              <CardDescription className="mt-1.5">{fileName}</CardDescription>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Badge variant="success">Language · {result.language}</Badge>
              <Badge variant="muted">{result.duration.toFixed(1)}s audio</Badge>
              <Badge variant="outline">{result.engine}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              aria-label="Transcription result"
              value={transcript}
              onChange={(event) => setTranscript(event.target.value)}
              className="min-h-[220px] resize-y leading-7"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void navigator.clipboard.writeText(transcript).then(
                    () => toast.success('Transcript copied to clipboard'),
                    () => toast.error('Could not copy to clipboard')
                  );
                }}
              >
                <Copy />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={downloadTranscript}>
                <Download />
                Download .txt
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setResult(null);
                  setTranscript('');
                  setFileName('');
                }}
              >
                <Trash2 />
                Clear
              </Button>
              <span className="ml-auto flex items-center gap-1.5 self-center text-xs text-muted-foreground">
                <Check className="size-3.5 text-primary" />
                Editable before export
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import {
  Download,
  Headphones,
  Loader2,
  Mic2,
  Sparkles,
  Wand2,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Skeleton } from '../components/ui/skeleton';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  errorMessage,
  generateSpeech,
  type Health,
  type TtsResult,
  type Voice,
} from '../lib/api';
import { cn } from '../lib/utils';
import type { ViewId } from '../lib/views';

const WAVE_BARS = Array.from({ length: 44 }, (_, i) =>
  Math.round(16 + Math.abs(Math.sin(i * 1.9)) * 44 + ((i * 13) % 17))
);

type StudioViewProps = {
  health: Health | null;
  voices: Voice[];
  voicesLoading: boolean;
  onNavigate: (view: ViewId) => void;
  onGenerated: () => Promise<void>;
};

export function StudioView({ health, voices, voicesLoading, onNavigate, onGenerated }: StudioViewProps) {
  const [script, setScript] = useState(
    'The best stories are the ones that make you feel something. Give your words a voice that brings them to life.'
  );
  const [voiceId, setVoiceId] = useState('default');
  const [busy, setBusy] = useState(false);
  const [audio, setAudio] = useState<TtsResult | null>(null);
  const ttsReady = health?.tts_ready ?? false;

  async function generate() {
    if (busy || !script.trim()) return;
    setBusy(true);
    try {
      const result = await generateSpeech(script, voiceId);
      setAudio(result);
      toast.success('Speech generated', { description: 'Your WAV file is ready to play and download.' });
      await onGenerated();
    } catch (error) {
      toast.error('Speech generation failed', { description: errorMessage(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        {!health ? (
          <Alert variant="destructive">
            <AlertTitle>Server unreachable</AlertTitle>
            <AlertDescription>
              Could not reach the Voxate backend. Check that the API is running, then refresh.
            </AlertDescription>
          </Alert>
        ) : (
          !ttsReady && (
            <Alert variant="destructive">
              <AlertTitle>Speech generation is not configured</AlertTitle>
              <AlertDescription>
                Install Piper and set <code className="font-mono">VOX_PIPER_MODEL</code> on the backend to
                enable text to speech.
              </AlertDescription>
            </Alert>
          )
        )}

        <Card>
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="size-4 text-primary" />
                <Label htmlFor="studio-script" className="cursor-pointer font-semibold">
                  Script
                </Label>
              </CardTitle>
              <CardDescription className="mt-1.5">Write or paste the words you want to speak.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setScript('')} disabled={!script}>
              Clear
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              id="studio-script"
              aria-label="Text to convert to speech"
              value={script}
              maxLength={5000}
              onChange={(event) => setScript(event.target.value)}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') void generate();
              }}
              placeholder="Start writing your script…"
              className="min-h-[220px] resize-y leading-7"
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <Badge variant="muted">WAV output</Badge>
                Press <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px]">⌘</kbd>
                <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px]">↵</kbd> to generate
              </span>
              <span className={cn(script.length > 4800 && 'text-destructive')}>
                {script.length.toLocaleString()} / 5,000 characters
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Mic2 className="size-4 text-primary" />
                <Label htmlFor="studio-voice" className="cursor-pointer font-semibold">
                  Voice model
                </Label>
              </CardTitle>
              <CardDescription className="mt-1.5">Choose an installed local Piper model.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('voices')}>
              Manage voices
            </Button>
          </CardHeader>
          <CardContent>
            {voicesLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select value={voiceId} onValueChange={setVoiceId}>
                <SelectTrigger id="studio-voice" aria-label="Voice model" className="w-full">
                  <SelectValue placeholder="Select a voice" />
                </SelectTrigger>
                <SelectContent>
                  {voices.map((voice) => (
                    <SelectItem key={voice.id} value={voice.id} disabled={!voice.ready}>
                      {voice.name}
                      {!voice.ready && ' — not configured'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="success">Piper engine</Badge>
              <span>Single-language model · runs fully offline</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Wand2 className="size-4 text-primary" />
              Output
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">File format</span>
              <Badge variant="outline">WAV · uncompressed</Badge>
            </div>
            <Separator />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Storage</span>
              <span className="font-medium">Local server directory</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Character limit</span>
              <span className="font-medium">5,000 per request</span>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-accent text-primary">
              <Zap className="size-4" />
            </span>
            <div>
              <p className="text-sm font-medium">Processed on your server</p>
              <p className="text-xs text-muted-foreground">No third-party voice API is called.</p>
            </div>
          </div>
          <Button size="lg" onClick={() => void generate()} disabled={busy || !script.trim() || !ttsReady}>
            {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {busy ? 'Generating…' : 'Generate speech'}
          </Button>
        </div>
      </div>

      <div className="space-y-5">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Output preview
            </CardTitle>
            <Badge variant="muted">WAV</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex h-36 items-center justify-center gap-[3px] overflow-hidden rounded-lg border bg-gradient-to-b from-accent/60 to-muted/50 px-4">
              {WAVE_BARS.map((height, index) => (
                <span
                  key={index}
                  className={cn('w-1 shrink-0 rounded-full bg-primary/75', audio && 'wave-bar')}
                  style={{ height, animationDelay: `${(index % 9) * 0.1}s` }}
                />
              ))}
            </div>
            {audio ? (
              <div className="space-y-3">
                <audio controls src={audio.audio_url} className="w-full" />
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <a href={audio.audio_url} download={audio.filename}>
                    <Download />
                    Download WAV
                  </a>
                </Button>
              </div>
            ) : (
              <div className="pb-2 text-center">
                <p className="text-sm font-medium">Your audio will appear here</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Generate speech to listen and download your WAV file.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Alert variant="info">
          <Headphones />
          <AlertTitle>Local by design</AlertTitle>
          <AlertDescription>
            Speech is generated with your own Piper model and stored in your configured Voxate data
            directory.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}

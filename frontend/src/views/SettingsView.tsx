import { CheckCircle2, HardDrive, Info, RefreshCw, Server, XCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { Skeleton } from '../components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import type { Health } from '../lib/api';

type SettingsViewProps = {
  health: Health | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
};

const ENV_EXAMPLE = `VOXATE_PORT=8080
VOX_PIPER_MODEL=/app/voices/en_US-lessac-medium.onnx
VOX_WHISPER_MODEL=small
VOX_WHISPER_DEVICE=cpu
VOX_WHISPER_COMPUTE=int8`;

function CheckRow({ label, detail, ready }: { label: string; detail: string; ready: boolean | null }) {
  return (
    <div className="flex items-start gap-3 py-3">
      {ready === null ? (
        <Info className="mt-0.5 size-4 text-muted-foreground" />
      ) : ready ? (
        <CheckCircle2 className="mt-0.5 size-4 text-primary" />
      ) : (
        <XCircle className="mt-0.5 size-4 text-destructive" />
      )}
      <div className="flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      <Badge variant={ready === null ? 'muted' : ready ? 'success' : 'destructive'}>
        {ready === null ? 'Checking' : ready ? 'Ready' : 'Not ready'}
      </Badge>
    </div>
  );
}

export function SettingsView({ health, loading, onRefresh }: SettingsViewProps) {
  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Configuration lives in <code className="font-mono">backend/.env</code> and Docker Compose.
        </p>
        <Button variant="outline" size="sm" onClick={() => void onRefresh()} disabled={loading}>
          <RefreshCw className={loading ? 'animate-spin' : undefined} />
          Refresh status
        </Button>
      </div>

      {loading && !health ? (
        <Card>
          <CardContent className="space-y-3 p-6">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="storage">Storage</TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Server className="size-4 text-primary" />
                  Server status
                </CardTitle>
                <CardDescription>Live checks reported by the Voxate API.</CardDescription>
              </CardHeader>
              <CardContent className="divide-y">
                {!health ? (
                  <Alert variant="destructive">
                    <AlertTitle>Server unreachable</AlertTitle>
                    <AlertDescription>
                      Could not reach the Voxate backend. Check that the API is running, then refresh.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <>
                    <CheckRow label="API" detail={`Responding · product ${health.product}`} ready />
                    <CheckRow
                      label="Text to speech"
                      detail="Piper voice model configured and loadable"
                      ready={health.tts_ready}
                    />
                    <CheckRow
                      label="Speech to text"
                      detail="faster-whisper installed on the backend"
                      ready={health.transcription_ready}
                    />
                    <CheckRow
                      label="Storage"
                      detail={`Audio kept on this server (${health.storage})`}
                      ready
                    />
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="storage">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <HardDrive className="size-4 text-primary" />
                  Local storage
                </CardTitle>
                <CardDescription>How generated audio and uploads are handled.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <ul className="space-y-2.5 text-muted-foreground">
                  <li className="flex gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    Generated WAV files are written to the server data directory and listed in the
                    library.
                  </li>
                  <li className="flex gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    Transcription uploads are deleted from disk as soon as the transcript returns.
                  </li>
                  <li className="flex gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    Docker Compose persists audio in the <code className="font-mono">voxate-data</code>{' '}
                    volume; voice models are mounted read-only.
                  </li>
                  <li className="flex gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    No cloud storage or third-party API is used.
                  </li>
                </ul>
                <Separator />
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Root .env settings
                  </p>
                  <pre className="overflow-x-auto rounded-lg border bg-muted/40 p-4 font-mono text-xs leading-relaxed">
                    {ENV_EXAMPLE}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="about">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Info className="size-4 text-primary" />
                  About this instance
                </CardTitle>
                <CardDescription>Voxate — self-hosted audio workspace.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border p-4">
                    <p className="text-xs text-muted-foreground">Version</p>
                    <p className="mt-1 font-medium">1.0.0</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="text-xs text-muted-foreground">Engines</p>
                    <p className="mt-1 font-medium">Piper TTS · faster-whisper</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="text-xs text-muted-foreground">Dependencies</p>
                    <p className="mt-1 font-medium">No ElevenLabs dependency</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="text-xs text-muted-foreground">Access control</p>
                    <p className="mt-1 font-medium">None — trusted network only</p>
                  </div>
                </div>
                <Alert variant="muted">
                  <Info />
                  <AlertDescription>
                    This release has no login or multi-user access control. Keep Voxate on a trusted
                    private network and do not expose its port to the public internet.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

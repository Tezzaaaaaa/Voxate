import { Mic2, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import type { Health, Voice } from '../lib/api';

type VoicesViewProps = {
  health: Health | null;
  voices: Voice[];
  loading: boolean;
  onRefresh: () => Promise<void>;
};

export function VoicesView({ health, voices, loading, onRefresh }: VoicesViewProps) {
  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {loading ? 'Discovering installed models…' : `${voices.length} voice model${voices.length === 1 ? '' : 's'} available`}
        </p>
        <Button variant="outline" size="sm" onClick={() => void onRefresh()} disabled={loading}>
          <RefreshCw className={loading ? 'animate-spin' : undefined} />
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((index) => (
            <Card key={index}>
              <CardContent className="flex items-center gap-4 p-5">
                <Skeleton className="size-11 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-6 w-16 rounded-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : voices.length === 0 ? (
        <Card className="text-center">
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <Mic2 className="size-9 text-muted-foreground/50" />
            <div>
              <p className="font-medium">No voice models found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add a Piper model to get started with speech generation.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => void onRefresh()}>
              <RefreshCw />
              Scan again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {voices.map((voice) => (
            <Card key={voice.id} className="animate-fade-up">
              <CardContent className="flex items-center gap-4 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg border bg-muted">
                  <Mic2 className="size-5 text-primary" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{voice.name}</p>
                  <p className="truncate font-mono text-xs text-muted-foreground">{voice.id}</p>
                </div>
                <Badge variant={voice.ready ? 'success' : 'destructive'}>
                  {voice.ready ? 'Ready' : 'Unavailable'}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Alert variant="info">
        <Mic2 />
        <AlertTitle>Adding voices</AlertTitle>
        <AlertDescription>
          Place a Piper <code className="font-mono">.onnx</code> model and its matching{' '}
          <code className="font-mono">.onnx.json</code> configuration in{' '}
          <code className="font-mono">backend/voices/</code>, then refresh. The default model is set
          with <code className="font-mono">VOX_PIPER_MODEL</code>.
        </AlertDescription>
      </Alert>

      {health === null && (
        <Alert variant="destructive">
          <AlertTitle>Server unreachable</AlertTitle>
          <AlertDescription>
            Could not reach the Voxate backend. Check that the API is running, then refresh.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

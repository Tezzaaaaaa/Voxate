import { ArrowLeft, Construction } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import type { ViewId, ViewMeta } from '../lib/views';

type PlannedViewProps = {
  meta: ViewMeta;
  onNavigate: (view: ViewId) => void;
};

/**
 * Honest placeholder for capabilities Voxate does not implement yet.
 * These are never presented as working features.
 */
export function PlannedView({ meta, onNavigate }: PlannedViewProps) {
  return (
    <div className="max-w-2xl">
      <Card className="text-center">
        <CardContent className="flex flex-col items-center gap-4 px-6 py-14">
          <span className="grid size-14 place-items-center rounded-full border bg-muted">
            <Construction className="size-6 text-muted-foreground/70" />
          </span>
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2">
              <h2 className="text-xl font-semibold">{meta.title}</h2>
              <Badge variant="muted">Not in this release</Badge>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{meta.description}</p>
          </div>
          <Alert variant="muted" className="max-w-md text-left">
            <AlertTitle>Why it is listed</AlertTitle>
            <AlertDescription>
              Voxate does not currently provide voice conversion, dubbing or prompt-based sound
              generation, and this screen will not pretend otherwise.
            </AlertDescription>
          </Alert>
          <Button variant="outline" onClick={() => onNavigate('studio')}>
            <ArrowLeft />
            Back to studio
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

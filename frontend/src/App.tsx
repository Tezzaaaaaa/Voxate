import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Sidebar } from './components/shell/Sidebar';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from './components/ui/tooltip';
import {
  errorMessage,
  fetchHealth,
  fetchProjects,
  fetchVoices,
  type Health,
  type Project,
  type Voice,
} from './lib/api';
import { cn } from './lib/utils';
import { allNavItems, navClass, viewMeta, type ViewId } from './lib/views';
import { LibraryView } from './views/LibraryView';
import { PlannedView } from './views/PlannedView';
import { SettingsView } from './views/SettingsView';
import { StudioView } from './views/StudioView';
import { TranscribeView } from './views/TranscribeView';
import { VoicesView } from './views/VoicesView';

const PLANNED_VIEWS: ViewId[] = ['voice-changer', 'dubbing', 'sfx'];
const STATIC_PREVIEW = import.meta.env.PROD && window.location.hostname.endsWith('github.io');

export default function App() {
  const [view, setView] = useState<ViewId>('studio');
  const [health, setHealth] = useState<Health | null>(null);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (STATIC_PREVIEW) {
      setLoading(false);
      setHealth(null);
      return;
    }
    try {
      const [nextHealth, nextVoices, nextProjects] = await Promise.all([
        fetchHealth(),
        fetchVoices(),
        fetchProjects(),
      ]);
      setHealth(nextHealth);
      setVoices(nextVoices);
      setProjects(nextProjects);
    } catch (error) {
      setHealth(null);
      if (loading) console.warn(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [loading]);

  useEffect(() => {
    void loadData();
    // Only on mount: subsequent refreshes are explicit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadData();
    } finally {
      setRefreshing(false);
    }
  }, [loadData]);

  const meta = viewMeta[view];
  const connected = health !== null;
  const isPlanned = PLANNED_VIEWS.includes(view);

  function renderView() {
    if (isPlanned) return <PlannedView meta={meta} onNavigate={setView} />;
    switch (view) {
      case 'studio':
        return (
          <StudioView
            health={health}
            voices={voices}
            voicesLoading={loading}
            onNavigate={setView}
            onGenerated={refresh}
          />
        );
      case 'transcribe':
        return <TranscribeView health={health} />;
      case 'library':
        return (
          <LibraryView projects={projects} loading={loading} onRefresh={refresh} onNavigate={setView} />
        );
      case 'voices':
        return (
          <VoicesView health={health} voices={voices} loading={loading} onRefresh={refresh} />
        );
      case 'settings':
        return <SettingsView health={health} loading={loading} onRefresh={refresh} />;
      default:
        return null;
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar view={view} health={health} onNavigate={setView} />

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground lg:hidden">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4" />
                </svg>
              </span>
              <span className="hidden truncate font-display text-base font-bold lg:hidden">
                vox<span className="text-primary">.</span>
              </span>
              <span className="truncate text-sm text-muted-foreground">
                Workspace <span className="mx-1 text-border">/</span>
                <span className="font-medium text-foreground">{meta.title}</span>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Badge variant={connected ? 'success' : 'muted'} className="hidden gap-1.5 sm:inline-flex">
                <i className={cn('size-1.5 rounded-full', connected ? 'bg-primary' : 'bg-muted-foreground')} />
                {STATIC_PREVIEW ? 'Backend unavailable' : connected ? 'Server connected' : 'Checking server'}
              </Badge>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={refreshing}>
                    <RefreshCw className={cn(refreshing && 'animate-spin')} />
                    Refresh
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Reload voices, library and server status</TooltipContent>
              </Tooltip>
            </div>
          </div>

          {/* Mobile navigation */}
          <nav className="flex gap-1 overflow-x-auto border-t px-3 py-2 lg:hidden">
            {allNavItems.map((item) => {
              const isActive = view === item.id;
              return (
                <Button
                  key={item.id}
                  variant="ghost"
                  size="sm"
                  aria-current={isActive ? 'page' : undefined}
                  className={cn('h-8 shrink-0 gap-2 px-3 text-xs', navClass(isActive))}
                  onClick={() => setView(item.id)}
                >
                  <item.icon className={cn('size-3.5', isActive && 'text-primary')} />
                  {item.label}
                  {item.planned && !isActive && (
                    <span className="text-[9px] uppercase text-muted-foreground/70">· planned</span>
                  )}
                </Button>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10 pt-7 sm:px-6 lg:px-8">
          {STATIC_PREVIEW && (
            <section role="status" className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm">
              <p className="font-semibold text-foreground">Frontend preview — backend not hosted</p>
              <p className="mt-1 text-muted-foreground">This public preview is static. Text-to-speech, voice discovery, audio transcription, and the generated-audio library are unavailable because the Python, Piper, and Whisper services are not running on GitHub Pages.</p>
            </section>
          )}
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                Voxate audio workspace
              </p>
              <h1 className="mt-2 text-3xl font-semibold">{meta.title}</h1>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">{meta.description}</p>
            </div>
            {view !== 'library' && (
              <Button variant="outline" size="sm" onClick={() => setView('library')}>
                Open library
              </Button>
            )}
          </div>

          <div key={view} className="animate-fade-up">
            {renderView()}
          </div>

          <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t pt-5 text-xs text-muted-foreground">
            <span>Voxate · Self-hosted audio workspace</span>
            <span>Local models · No ElevenLabs dependency</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

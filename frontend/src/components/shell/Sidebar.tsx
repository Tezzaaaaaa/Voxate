import { ChevronDown, MoreHorizontal } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import type { Health } from '../../lib/api';
import { cn } from '../../lib/utils';
import { navClass, navGroups, type ViewId } from '../../lib/views';

type SidebarProps = {
  view: ViewId;
  health: Health | null;
  onNavigate: (view: ViewId) => void;
};

export function Sidebar({ view, health, onNavigate }: SidebarProps) {
  const connected = health !== null;

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-card/40 lg:flex">
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
        <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4" />
          </svg>
        </span>
        <span className="font-display text-xl font-bold tracking-tight">
          vox<span className="text-primary">.</span>
        </span>
        <Badge variant="muted" className="ml-auto text-[9px] tracking-wider">
          SELF-HOSTED
        </Badge>
      </div>

      <div className="mx-4 mb-6 flex items-center gap-3 rounded-lg border bg-card p-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-sm font-semibold text-primary">
          V
        </span>
        <span className="min-w-0 flex-1">
          <strong className="block truncate text-xs font-semibold">Personal workspace</strong>
          <small className="block truncate text-[11px] text-muted-foreground">Local instance</small>
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = view === item.id;
                return (
                  <Button
                    key={item.id}
                    variant="ghost"
                    size="sm"
                    aria-current={isActive ? 'page' : undefined}
                    className={cn('h-9 w-full justify-start gap-3 px-3 text-[13px]', navClass(isActive))}
                    onClick={() => onNavigate(item.id)}
                  >
                    <item.icon className={cn('size-4', isActive && 'text-primary')} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.planned && (
                      <span className="rounded-full border border-border px-1.5 py-px text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
                        planned
                      </span>
                    )}
                  </Button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t px-4 py-4">
        <div className="rounded-lg border bg-card p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium">Local processing</span>
            <span className={cn('flex items-center gap-1.5 font-semibold', connected ? 'text-primary' : 'text-muted-foreground')}>
              <i className={cn('size-1.5 rounded-full', connected ? 'bg-primary' : 'bg-muted-foreground')} />
              {connected ? 'Connected' : 'Offline'}
            </span>
          </div>
          <Separator className="my-2.5" />
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Audio stays on your server — no third-party voice API is called.
          </p>
        </div>

        <div className="flex items-center gap-3 px-1">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-primary">
            V
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block truncate text-xs font-semibold">Personal account</strong>
            <small className="block truncate text-[11px] text-muted-foreground">Self-hosted instance</small>
          </span>
          <MoreHorizontal className="size-4 text-muted-foreground" />
        </div>
      </div>
    </aside>
  );
}

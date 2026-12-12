import { useState } from 'react';
import { FileAudio, FolderOpen, Link2, MoreHorizontal, Play, RefreshCw, Download, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { Skeleton } from '../components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import type { Project } from '../lib/api';
import type { ViewId } from '../lib/views';

type LibraryViewProps = {
  projects: Project[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNavigate: (view: ViewId) => void;
};

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function LibraryView({ projects, loading, onRefresh, onNavigate }: LibraryViewProps) {
  const [preview, setPreview] = useState<Project | null>(null);
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = normalizedQuery
    ? projects.filter((project) => project.filename.toLowerCase().includes(normalizedQuery))
    : projects;

  function download(project: Project) {
    const anchor = document.createElement('a');
    anchor.href = project.url;
    anchor.download = project.filename;
    anchor.click();
  }

  async function copyLink(project: Project) {
    const url = new URL(project.url, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied', { description: url });
    } catch {
      toast.error('Could not copy the link');
    }
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {loading
            ? 'Loading generated audio…'
            : `${projects.length} file${projects.length === 1 ? '' : 's'} stored on this server`}
        </p>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search files…"
              aria-label="Search generated audio"
              className="h-9 w-44 pl-9 pr-8"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => void onRefresh()} disabled={loading}>
            <RefreshCw className={loading ? 'animate-spin' : undefined} />
            Refresh
          </Button>
        </div>
      </div>

      {loading ? (
        <Card>
          <CardContent className="space-y-3 p-5">
            {[0, 1, 2].map((index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="size-9 rounded-md" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : projects.length === 0 ? (
        <Card className="text-center">
          <CardContent className="flex flex-col items-center gap-4 py-14">
            <span className="grid size-14 place-items-center rounded-full border bg-muted">
              <FolderOpen className="size-6 text-muted-foreground/60" />
            </span>
            <div>
              <p className="font-medium">No generated audio yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your generated WAV files will appear here.
              </p>
            </div>
            <Button onClick={() => onNavigate('studio')}>Open studio</Button>
          </CardContent>
        </Card>
      ) : visibleProjects.length === 0 ? (
        <Card className="text-center">
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <Search className="size-8 text-muted-foreground/50" />
            <div>
              <p className="font-medium">No files match “{query.trim()}”</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try another name, or clear the search to see all {projects.length} files.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setQuery('')}>
              Clear search
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="animate-fade-up">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead className="hidden sm:table-cell">Size</TableHead>
                <TableHead className="hidden md:table-cell">Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleProjects.map((project) => (
                <TableRow key={project.filename}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-md border bg-muted">
                        <FileAudio className="size-4 text-primary" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{project.filename}</p>
                        <p className="text-xs text-muted-foreground sm:hidden">
                          {formatSize(project.size)} · {formatDate(project.created_at)}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                    {formatSize(project.size)}
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-muted-foreground md:table-cell">
                    {formatDate(project.created_at)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" aria-label="Preview" onClick={() => setPreview(project)}>
                        <Play />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label="More actions">
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => setPreview(project)}>
                            <Play />
                            Preview
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => download(project)}>
                            <Download />
                            Download
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => void copyLink(project)}>
                            <Link2 />
                            Copy link
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="break-all pr-6">{preview?.filename}</DialogTitle>
            <DialogDescription>
              {preview ? `${formatSize(preview.size)} · created ${formatDate(preview.created_at)}` : ''}
            </DialogDescription>
          </DialogHeader>
          {preview && (
            <div className="rounded-lg border bg-muted/40 p-4">
              <audio controls autoPlay src={preview.url} className="w-full" />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => preview && setPreview(null)}>
              Close
            </Button>
            {preview && (
              <Button onClick={() => download(preview)}>
                <Download />
                Download WAV
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

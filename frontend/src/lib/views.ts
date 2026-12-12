import {
  AudioWaveform,
  FolderOpen,
  Languages,
  Mic2,
  Settings2,
  Subtitles,
  Waves,
  WandSparkles,
  type LucideIcon,
} from 'lucide-react';

export type ViewId =
  | 'studio'
  | 'transcribe'
  | 'library'
  | 'voices'
  | 'settings'
  | 'voice-changer'
  | 'dubbing'
  | 'sfx';

export type NavItem = {
  id: ViewId;
  label: string;
  icon: LucideIcon;
  planned?: boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const navGroups: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { id: 'studio', label: 'Studio', icon: AudioWaveform },
      { id: 'transcribe', label: 'Speech to text', icon: Subtitles },
      { id: 'library', label: 'Library', icon: FolderOpen },
    ],
  },
  {
    label: 'Resources',
    items: [
      { id: 'voices', label: 'Voices', icon: Mic2 },
      { id: 'settings', label: 'Settings', icon: Settings2 },
    ],
  },
  {
    label: 'Planned',
    items: [
      { id: 'voice-changer', label: 'Voice changer', icon: WandSparkles, planned: true },
      { id: 'dubbing', label: 'Dubbing', icon: Languages, planned: true },
      { id: 'sfx', label: 'Sound effects', icon: Waves, planned: true },
    ],
  },
];

export const allNavItems: NavItem[] = navGroups.flatMap((group) => group.items);

export type ViewMeta = {
  title: string;
  description: string;
};

export const viewMeta: Record<ViewId, ViewMeta> = {
  studio: {
    title: 'Text to speech',
    description: 'Create speech with locally hosted Piper voice models.',
  },
  transcribe: {
    title: 'Speech to text',
    description: 'Convert audio and video recordings into text with faster-whisper.',
  },
  library: {
    title: 'Library',
    description: 'Listen to and download audio generated on this server.',
  },
  voices: {
    title: 'Voices',
    description: 'Manage the Piper voice models available to your server.',
  },
  settings: {
    title: 'Settings',
    description: 'Server status, storage details and information about this instance.',
  },
  'voice-changer': {
    title: 'Voice changer',
    description: 'Voice conversion is planned but not implemented in this release.',
  },
  dubbing: {
    title: 'Dubbing',
    description: 'Dubbing is planned but not implemented in this release.',
  },
  sfx: {
    title: 'Sound effects',
    description: 'Prompt-based sound generation is planned but not implemented in this release.',
  },
};

/** Shared active/inactive classes for navigation buttons. */
export function navClass(isActive: boolean): string {
  return isActive
    ? 'bg-accent text-accent-foreground font-semibold hover:bg-accent hover:text-accent-foreground'
    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground';
}

/**
 * Typed client for the local Voxate API.
 * Every call talks to the same origin; the dev server and nginx proxy
 * `/api` and `/media` to the FastAPI backend.
 */

const BASE = '';

export type Health = {
  status: string;
  product: string;
  tts_ready: boolean;
  transcription_ready: boolean;
  storage: string;
};

export type Voice = {
  id: string;
  name: string;
  engine: string;
  ready: boolean;
};

export type Project = {
  filename: string;
  url: string;
  size: number;
  created_at: number;
};

export type TtsResult = {
  audio_url: string;
  filename: string;
  engine: string;
};

export type TranscribeResult = {
  text: string;
  language: string;
  duration: number;
  engine: string;
};

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof data.detail === 'string' ? data.detail : null;
    throw new ApiError(detail ?? `Request failed (${response.status}).`, response.status);
  }
  return data;
}

export async function fetchHealth(): Promise<Health> {
  return (await readJson(await fetch(`${BASE}/api/health`))) as Health;
}

export async function fetchVoices(): Promise<Voice[]> {
  const data = await readJson(await fetch(`${BASE}/api/voices`));
  return (data.voices as Voice[]) ?? [];
}

export async function fetchProjects(): Promise<Project[]> {
  const data = await readJson(await fetch(`${BASE}/api/projects`));
  return (data.projects as Project[]) ?? [];
}

export async function generateSpeech(text: string, voiceId: string): Promise<TtsResult> {
  const response = await fetch(`${BASE}/api/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice_id: voiceId, output_format: 'wav' }),
  });
  return (await readJson(response)) as TtsResult;
}

export async function transcribeFile(file: File): Promise<TranscribeResult> {
  const body = new FormData();
  body.append('file', file);
  const response = await fetch(`${BASE}/api/transcribe`, { method: 'POST', body });
  return (await readJson(response)) as TranscribeResult;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return 'Could not reach the Voxate server.';
}

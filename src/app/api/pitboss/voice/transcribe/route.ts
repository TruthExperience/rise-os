import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { createAdminClient } from '@/lib/supabase/server';

export const maxDuration = 60;

const GROQ_TRANSCRIBE_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';

// Stop a stalled Groq request well before the route limit.
const GROQ_TIMEOUT_MS = 25_000;

// A short spoken command is a few hundred KB at most. Cap uploads so a
// signed-in account can't push huge files through the Groq key.
const MAX_AUDIO_BYTES = 5 * 1024 * 1024;

// Best-effort per-user limit (in memory, so per server instance). Stops a loop
// from one signed-in account running up the Groq bill; not a hard cap.
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_CALLS = 15;
const hits = new Map<string, number[]>();
function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_CALLS) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export async function POST(req: NextRequest) {
  // Require a signed-in user, or a valid engineer share link from the mic
  // button on a shared session page. Without this the route was open to
  // anyone and billed every request to GROQ_API_KEY.
  const session = await getSession();
  const shareToken = req.nextUrl.searchParams.get('share_token');
  let shareKey: string | null = null;
  if (shareToken) {
    const admin = createAdminClient();
    const { data: link } = await admin
      .schema('pitboss')
      .from('telemetry_share_links')
      .select('token')
      .eq('token', shareToken)
      .maybeSingle();
    if (link) shareKey = `share:${shareToken}`;
  }
  if (!session && !shareKey) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rateKey = session ? session.user.userId : shareKey!;
  if (rateLimited(rateKey)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GROQ_API_KEY is not configured on the server' },
      { status: 500 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
  }

  const audio = formData.get('audio') as File | null;
  if (!audio) {
    return NextResponse.json({ error: 'audio file is required' }, { status: 400 });
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: 'audio file too large' }, { status: 413 });
  }

  const groqForm = new FormData();
  groqForm.append('file', audio, audio.name || 'command.webm');
  groqForm.append('model', 'whisper-large-v3-turbo');
  groqForm.append('response_format', 'json');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(GROQ_TRANSCRIBE_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: groqForm,
      signal: controller.signal,
    });
  } catch (err) {
    const aborted = err instanceof Error && err.name === 'AbortError';
    console.error('[voice/transcribe]', aborted ? 'Groq timeout' : err);
    return NextResponse.json(
      {
        error: aborted
          ? 'Transcription timed out. Please try again.'
          : 'Transcription service did not answer. Please try again.',
      },
      { status: aborted ? 504 : 502 }
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    const errText = await res.text();
    console.error('[voice/transcribe]', res.status, errText);
    return NextResponse.json(
      { error: `Transcription failed (${res.status})` },
      { status: 502 }
    );
  }

  const data = await res.json();
  return NextResponse.json({ text: data.text ?? '' });
}

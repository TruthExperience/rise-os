import { NextRequest, NextResponse } from 'next/server';
import { getAuthedDriver } from '@/lib/getSupabaseUserId';
import { pbInfer } from '@/lib/pitboss-llm';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const MAX_TRANSCRIPT_LENGTH = 2000;

// Turns spoken words (a rough Whisper transcript) into one clean feedback
// prompt for the setup generator feedback box. The driver can read and edit it
// before sending, so the feedback analysis gets clear words and the driver
// keeps control of what is sent.
const SYSTEM = `You turn a driver's spoken words (a rough voice transcript) into one short, clear setup-feedback prompt for an F1 setup feedback box.
Rules:
1. Keep only what the driver actually said. Do not add a symptom, corner, speed, phase or condition the driver did not say.
2. Fix speech-to-text errors and remove filler words, repeats and false starts.
3. Name the part of the corner only when the driver said it (for example "when I get on the throttle" becomes "on exit").
4. Write it as the driver's own feedback, ready to paste in the feedback box, under 60 words.
5. If the words are too vague to name a driving problem, clean them up without adding detail.
Return only the rewritten feedback text. No quotes, labels or explanation.`;

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver();
  if (!driver) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { transcript?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const transcript = typeof body?.transcript === 'string' ? body.transcript.trim() : '';
  if (!transcript) {
    return NextResponse.json({ error: 'transcript is required' }, { status: 400 });
  }
  if (transcript.length > MAX_TRANSCRIPT_LENGTH) {
    return NextResponse.json(
      { error: `transcript must be ${MAX_TRANSCRIPT_LENGTH} characters or fewer` },
      { status: 400 }
    );
  }

  try {
    const data = await pbInfer({
      system: SYSTEM,
      prompt: `SPOKEN WORDS: "${transcript}"`,
      mode: 'primary',
      max_tokens: 250,
      temperature: 0.1,
      timeoutMs: 20_000,
    });
    const prompt = String(data?.response ?? '')
      .replace(/^```(?:\w+)?\s*/i, '')
      .replace(/\s*```$/, '')
      .replace(/^["'\u201c\u201d]+|["'\u201c\u201d]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!prompt) {
      return NextResponse.json({ error: 'The prompt service returned no text' }, { status: 502 });
    }
    return NextResponse.json({ prompt, transcript });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not rewrite the speech' },
      { status: 502 }
    );
  }
}

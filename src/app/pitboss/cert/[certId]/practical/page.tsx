'use client'

// Phase 4 — practical incident scenario step. Reached after a written pass
// for steward and BSAC exams. The server grades the answer and issues the
// token and licence only on a pass.
import { useCallback, useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'

interface PracticalState {
  certification_id: string
  role_code: string
  status: string
  score: number | null
  pass_mark: number
  practical_status: string
  practical_prompt: string | null
  practical_score: number | null
  practical_feedback: string | null
  locked_until: string | null
  token: string | null
}

interface PracticalResult {
  passed: boolean
  practical_score: number
  practical_feedback: string
  locked_until?: string
  licence_number?: string | null
}

export default function PracticalPage() {
  const router = useRouter()
  const { certId } = useParams<{ certId: string }>()
  const [state, setState] = useState<PracticalState | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [answer, setAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<PracticalResult | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/pitboss/cert/practical?certification_id=${certId}`, {
        cache: 'no-store',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json?.error ?? 'Could not load the practical scenario')
      } else {
        setState(json)
      }
    } catch {
      setError('Network error — try again')
    } finally {
      setLoading(false)
    }
  }, [certId])

  useEffect(() => {
    if (certId) load()
  }, [certId, load])

  async function submit() {
    if (!state || submitting) return
    setSubmitting(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch('/api/pitboss/cert/practical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certification_id: certId, answer }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json?.error ?? 'Could not submit the practical')
        return
      }
      setResult(json)
      await load()
    } catch {
      setError('Network error — try again')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-rise-red border-t-transparent" />
      </main>
    )
  }

  if (error && !state) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-rise-black px-4">
        <p className="text-sm text-rise-red">{error}</p>
        <button
          onClick={() => router.push('/pitboss/cert')}
          className="rounded-xl bg-rise-red px-6 py-3 text-sm font-bold text-white"
        >
          Back to Certification
        </button>
      </main>
    )
  }

  if (!state) return null

  const passed = state.status === 'passed'
  const locked = !!state.locked_until && new Date(state.locked_until).getTime() > Date.now()
  const failed = state.practical_status === 'failed' || state.status === 'failed'
  const retrying = state.status === 'practical_pending' && state.practical_status === 'failed' && !locked
  const pending = state.status === 'practical_pending' && !locked

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <button
          onClick={() => router.push('/pitboss/cert')}
          className="mb-6 flex items-center gap-2 text-sm text-white/40"
        >
          ← Certification
        </button>

        <h1 className="text-2xl font-black text-white">
          Practical <span className="text-rise-red">Scenario</span>
        </h1>
        <p className="mt-1 text-xs uppercase tracking-widest text-white/30">
          {state.role_code} · mandatory for steward exams
        </p>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-widest text-white/30">Written score</p>
          <p className="mt-1 text-lg font-bold text-white">
            {state.score ?? 0}%{' '}
            <span className="text-xs font-normal text-white/40">
              (pass mark {state.pass_mark}%)
            </span>
          </p>
        </div>

        {passed && (
          <div className="mt-4 rounded-2xl border border-green-500/30 bg-green-500/10 p-5">
            <p className="text-lg font-black text-green-400">Certified</p>
            <p className="mt-1 text-sm text-white/60">
              Written exam and practical scenario passed. Your certification token and licence are issued.
            </p>
            {state.practical_score !== null && (
              <p className="mt-2 text-xs text-white/50">Practical score: {state.practical_score}%</p>
            )}
            {state.practical_feedback && (
              <p className="mt-2 text-xs text-white/50">{state.practical_feedback}</p>
            )}
            <button
              onClick={() => router.push('/pitboss/cert')}
              className="mt-4 w-full rounded-xl bg-rise-red py-3 text-sm font-bold text-white"
            >
              Back to Certification
            </button>
          </div>
        )}

        {failed && locked && (
          <div className="mt-4 rounded-2xl border border-rise-red/30 bg-rise-red/10 p-5">
            <p className="text-lg font-black text-rise-red">Practical Not Passed</p>
            <p className="mt-1 text-sm text-white/60">
              Your written pass is kept. You only need to retry the practical scenario.
            </p>
            {result?.practical_feedback || state.practical_feedback ? (
              <p className="mt-2 text-xs text-white/60">
                {result?.practical_feedback ?? state.practical_feedback}
              </p>
            ) : null}
            {state.locked_until && (
              <p className="mt-3 text-sm text-yellow-300">
                Retry available after {new Date(state.locked_until).toLocaleString()}.
              </p>
            )}
            <button
              onClick={() => router.push('/pitboss/cert')}
              className="mt-4 w-full rounded-xl border border-white/10 py-3 text-sm font-bold text-white/60"
            >
              Back to Certification
            </button>
          </div>
        )}

        {pending && (
          <>
            {retrying && (
              <div className="mt-4 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-5">
                <p className="text-sm font-bold text-yellow-300">Retry the practical</p>
                <p className="mt-1 text-xs text-white/60">
                  Your written pass is kept. Fix the points below and submit again.
                </p>
                {state.practical_feedback && (
                  <p className="mt-2 text-xs text-white/60">{state.practical_feedback}</p>
                )}
              </div>
            )}

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5">
              <h2 className="text-sm font-bold text-white">Your scenario</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-white/70">
                {state.practical_prompt}
              </p>
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-xs uppercase tracking-widest text-white/40">
                Your ruling
              </label>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={10}
                maxLength={5000}
                placeholder="Write your ruling, rule reference, penalty, evidence and next steps…"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
              />
              <p className="mt-1 text-right text-[11px] text-white/30">{answer.length} / 5000</p>
            </div>

            {error && <p className="mt-2 text-xs text-rise-red">{error}</p>}

            <button
              onClick={submit}
              disabled={submitting || answer.trim().length < 80}
              className="mt-4 w-full rounded-xl bg-rise-red py-3 text-sm font-bold text-white disabled:opacity-40"
            >
              {submitting ? 'Grading…' : retrying ? 'Retry Practical' : 'Submit Practical'}
            </button>
          </>
        )}
      </div>
    </main>
  )
}

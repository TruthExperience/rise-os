// Phase 4 certification practical incident scenario helpers (pure, testable).
// Practical scenarios are mandatory for steward and BSAC exams.
//
// Scoring is deliberately stricter than keyword matching:
// - keywords must appear inside substantive sentences (6+ words),
// - the answer needs enough content words, enough unique words, a minimum
//   lexical diversity, and at least two substantive sentences,
// - repeating keywords or writing a keyword list does not pass.

export const PRACTICAL_ROLES = ['STW', 'BSAC'] as const
export const PRACTICAL_PASS_MARK = 80
export const PRACTICAL_MIN_ANSWER_LENGTH = 80

export const MIN_SENTENCE_WORDS = 6
export const MIN_SUBSTANTIVE_SENTENCES = 2
export const MIN_CONTENT_WORDS = 30
export const MIN_UNIQUE_CONTENT_WORDS = 18
export const MIN_LEXICAL_DIVERSITY = 0.35

export interface PracticalCriterion {
  label: string
  keywords: string[]
}

export interface PracticalScenario {
  id: string
  roleCode: string
  title: string
  prompt: string
  criteria: PracticalCriterion[]
}

export function practicalRequiredFor(
  roleCode: string | null | undefined,
  configured?: boolean | null
): boolean {
  if (configured === true) return true
  if (configured === false) return false
  const code = String(roleCode ?? '').trim().toUpperCase()
  return (PRACTICAL_ROLES as readonly string[]).includes(code)
}

const STEWARD_CRITERIA: PracticalCriterion[] = [
  {
    label: 'fault and incident classification',
    keywords: [
      'at fault',
      'fault',
      'illegal',
      'avoidable',
      'divebomb',
      'causing',
      'responsible',
      'responsibility',
      'racing incident',
    ],
  },
  {
    label: 'rule or article reference',
    keywords: ['rule', 'article', 'regulation', 'section', 'appendix', 'clause'],
  },
  {
    label: 'penalty or sanction',
    keywords: [
      'penalty',
      'penalties',
      'points',
      'pp',
      'time penalty',
      'reprimand',
      'warning',
      'drive-through',
      'grid',
      'ban',
    ],
  },
  {
    label: 'evidence and reasoning',
    keywords: [
      'because',
      'evidence',
      'telemetry',
      'replay',
      'angle',
      'braking',
      'track position',
      'gap',
      'speed',
    ],
  },
  {
    label: 'process and next steps',
    keywords: [
      'report',
      'review',
      'appeal',
      'hearing',
      'investigation',
      'steward',
      'notify',
      'notified',
      'record',
      'recorded',
    ],
  },
]

const BSAC_CRITERIA: PracticalCriterion[] = [
  {
    label: 'finding and rule reference',
    keywords: ['rule', 'article', 'regulation', 'bylaw', 'section', 'breach', 'violation'],
  },
  {
    label: 'financial figures or cap analysis',
    keywords: ['cap', 'salary', 'wallet', 'excess', 'luxury tax', 'balance', 'amount', '$'],
  },
  {
    label: 'sanction or corrective action',
    keywords: [
      'sanction',
      'penalty',
      'fine',
      'deduction',
      'freeze',
      'cap reduction',
      'revoke',
      'ban',
      'corrective',
    ],
  },
  {
    label: 'evidence and reasoning',
    keywords: ['because', 'evidence', 'audit', 'ledger', 'contract', 'payment', 'record', 'documents'],
  },
  {
    label: 'process, notice and appeal',
    keywords: ['notice', 'hearing', 'appeal', 'board', 'timeline', 'response', 'opportunity'],
  },
]

export function criteriaForRole(roleCode: string | null | undefined): PracticalCriterion[] {
  const code = String(roleCode ?? '').trim().toUpperCase()
  return code === 'BSAC' ? BSAC_CRITERIA : STEWARD_CRITERIA
}

export function practicalScenarioFor(roleCode: string | null | undefined): PracticalScenario {
  const code = String(roleCode ?? '').trim().toUpperCase() || 'STW'
  if (code === 'BSAC') {
    return {
      id: 'bsac_cap_audit',
      roleCode: 'BSAC',
      title: 'Practical incident scenario — cap audit',
      prompt:
        'A post-season financial audit finds a team exceeded the soft cap by $12,000,000 ' +
        'through a development contract signed after the transfer window closed. The team says ' +
        'the payment was a delayed bonus for last season. As a BSAC officer, write your ruling. ' +
        'Include the rule or article breached, the financial analysis, the sanction or corrective ' +
        'action, the evidence you rely on, and the process (notice, hearing, appeal).',
      criteria: BSAC_CRITERIA,
    }
  }
  return {
    id: 'steward_lap14_turn3',
    roleCode: 'STW',
    title: 'Practical incident scenario — lap 14 contact',
    prompt:
      'On lap 14 at Turn 3, Car A dives inside Car B from two car lengths back, locks its front ' +
      'wheels, makes contact with Car B and sends Car B off track. Car B loses four places and ' +
      'rejoins safely. You are the steward. Write your ruling. Include who was at fault and the ' +
      'incident classification, the rule or article reference, the penalty or sanction, the ' +
      'evidence and reasoning you rely on, and the process or next steps.',
    criteria: STEWARD_CRITERIA,
  }
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'have', 'has', 'was', 'were', 'are',
  'not', 'but', 'you', 'your', 'its', 'their', 'they', 'a', 'an', 'to', 'of', 'in', 'on',
  'at', 'by', 'is', 'it', 'as', 'be', 'or', 'if', 'we', 'he', 'she', 'his', 'her', 'our',
  'can', 'will', 'would', 'should', 'could', 'must', 'may', 'been', 'being', 'than', 'then',
  'there', 'which', 'who', 'what', 'when', 'where', 'how', 'also', 'into', 'over', 'after',
  'before', 'under', 'about', 'more', 'most', 'some', 'any', 'all', 'each', 'such', 'only',
  'just', 'very', 'had', 'does', 'did', 'so', 'no', 'yes', 'am',
])

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9$]+(?:[-'][a-z0-9]+)*/g) ?? []).filter(Boolean)
}

function normalizeWord(word: string): string {
  let w = word.toLowerCase()
  if (w.endsWith('ies') && w.length > 4) return `${w.slice(0, -3)}y`
  if (w.endsWith('es') && w.length > 4 && !w.endsWith('ses')) return w.slice(0, -2)
  if (w.endsWith('s') && w.length > 3 && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

function normalizedTokens(text: string): string[] {
  return tokenize(text).map(normalizeWord)
}

function containsPhrase(haystack: string[], phrase: string): boolean {
  if (phrase === '$') {
    return haystack.some((t) => t.includes('$'))
  }
  const needle = normalizedTokens(phrase)
  if (needle.length === 0) return false
  for (let i = 0; i <= haystack.length - needle.length; i++) {
    let ok = true
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) {
        ok = false
        break
      }
    }
    if (ok) return true
  }
  return false
}

function splitSentences(text: string): string[] {
  return text
    .split(/[.!?;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function scorePracticalAnswer(
  answer: unknown,
  criteria: PracticalCriterion[]
): { score: number; passed: boolean; met: string[]; missed: string[]; feedback: string } {
  const text = typeof answer === 'string' ? answer.trim() : ''
  const allTokens = tokenize(text)
  const contentTokens = allTokens.filter(
    (t) => t.length >= 3 && !STOP_WORDS.has(t) && /[a-z0-9]/.test(t)
  )
  const uniqueContent = new Set(contentTokens.map(normalizeWord))
  const diversity =
    contentTokens.length === 0 ? 0 : uniqueContent.size / contentTokens.length

  const sentences = splitSentences(text)
  const substantiveSentences = sentences.filter((s) => tokenize(s).length >= MIN_SENTENCE_WORDS)
  const sentenceTokens = substantiveSentences.map(normalizedTokens)

  const met: string[] = []
  const missed: string[] = []
  for (const criterion of criteria) {
    const found = sentenceTokens.some((tokens) =>
      criterion.keywords.some((keyword) => containsPhrase(tokens, keyword))
    )
    if (found) met.push(criterion.label)
    else missed.push(criterion.label)
  }

  const total = criteria.length || 1
  const score = Math.round((met.length / total) * 100 * 100) / 100

  const issues: string[] = []
  if (contentTokens.length < MIN_CONTENT_WORDS) {
    issues.push(
      `Write at least ${MIN_CONTENT_WORDS} substantive words (you used ${contentTokens.length}).`
    )
  }
  if (uniqueContent.size < MIN_UNIQUE_CONTENT_WORDS) {
    issues.push(
      `Use at least ${MIN_UNIQUE_CONTENT_WORDS} different substantive words (you used ${uniqueContent.size}).`
    )
  }
  if (diversity < MIN_LEXICAL_DIVERSITY) {
    issues.push('The answer repeats too many words. Write full points in your own words.')
  }
  if (substantiveSentences.length < MIN_SUBSTANTIVE_SENTENCES) {
    issues.push(
      `Write at least ${MIN_SUBSTANTIVE_SENTENCES} full sentences of ${MIN_SENTENCE_WORDS}+ words.`
    )
  }
  if (missed.length > 0) {
    issues.push(`Missing required points: ${missed.join(', ')}.`)
  }

  const passed = issues.length === 0 && score >= PRACTICAL_PASS_MARK
  const feedbackParts = [
    met.length > 0 ? `Covered: ${met.join(', ')}.` : 'No required points were covered.',
    ...issues,
  ]
  return { score, passed, met, missed, feedback: feedbackParts.join(' ') }
}

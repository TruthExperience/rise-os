// src/lib/rulebookPdf.ts
//
// Builds a simple, printable PDF for one governance packet document from the
// rule articles saved in pitboss.rule_articles. No PDF library needed: the
// documents use the two built-in Helvetica fonts and plain text streams.
//
// Used by /api/league/[id]/rules/pdf so a packet document can be opened and
// downloaded even when no PDF file was uploaded to storage.

export interface RulebookPdfArticle {
  article_number: string
  title: string
  category?: string | null
  body: string
}

export interface RulebookPdfExtraSection {
  heading: string
  body: string
}

export interface RulebookPdfInput {
  leagueName: string
  title: string
  code: string
  tagline?: string | null
  version?: string | null
  /** Text shown on page 1 before the articles (e.g. purpose and authority). */
  intro?: string | null
  /** Short note shown before the articles (e.g. no bylaw article exists). */
  note?: string | null
  extraSections?: RulebookPdfExtraSection[]
  articles: RulebookPdfArticle[]
}

const PAGE_W = 595.28
const PAGE_H = 841.89
const LEFT = 52
const RIGHT = 52
const CONTENT_W = PAGE_W - LEFT - RIGHT
const TOP_Y = 772
const BOTTOM_Y = 58

function clean(value: string | null | undefined): string {
  return (value ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .split('')
    .map((ch) => (ch.charCodeAt(0) <= 255 ? ch : '?'))
    .join('')
}

function escapePdf(value: string): string {
  return clean(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

// Conservative line wrap: Helvetica averages about 0.5em per character.
function wrapLine(text: string, size: number, maxWidth = CONTENT_W): string[] {
  const maxChars = Math.max(20, Math.floor(maxWidth / (size * 0.5)))
  const out: string[] = []
  for (const paragraph of clean(text).split('\n')) {
    if (paragraph.trim() === '') {
      out.push('')
      continue
    }
    let line = ''
    for (const word of paragraph.split(/\s+/)) {
      let w = word
      while (w.length > maxChars) {
        if (line) {
          out.push(line)
          line = ''
        }
        out.push(w.slice(0, maxChars))
        w = w.slice(maxChars)
      }
      if (!line) line = w
      else if (line.length + 1 + w.length <= maxChars) line += ` ${w}`
      else {
        out.push(line)
        line = w
      }
    }
    if (line) out.push(line)
  }
  return out
}

export function buildRulebookPdf(input: RulebookPdfInput): Uint8Array {
  const pages: string[][] = []
  let ops: string[] = []
  let y = TOP_Y
  let pageNumber = 0

  const textOp = (x: number, atY: number, text: string, size: number, bold: boolean, gray: number) =>
    `BT ${gray} g /${bold ? 'F2' : 'F1'} ${size} Tf ${x.toFixed(2)} ${atY.toFixed(2)} Td (${escapePdf(text)}) Tj ET\n`

  function closePage() {
    if (ops.length === 0) return
    pageNumber += 1
    // Footer with page number, then the running header.
    ops.push(textOp(LEFT, 30, `${input.leagueName} - ${input.title} (${input.code})`, 8, false, 0.55))
    ops.push(textOp(410, 30, `Page ${pageNumber}`, 8, false, 0.55))
    ops.push(textOp(410, 806, `${input.leagueName.toUpperCase()}  |  ${(input.version ?? '').toUpperCase()}`, 8, true, 0.55))
    pages.push(ops)
    ops = []
  }

  function addPage() {
    closePage()
    y = TOP_Y
  }

  function ensureSpace(height: number) {
    if (y - height < BOTTOM_Y) addPage()
  }

  function addLines(
    text: string,
    opts: { size?: number; bold?: boolean; gray?: number; lineHeight?: number; gapAfter?: number } = {},
  ) {
    const size = opts.size ?? 10
    const lineHeight = opts.lineHeight ?? size * 1.35
    const bold = opts.bold ?? false
    const gray = opts.gray ?? 0.12
    for (const line of wrapLine(text, size, CONTENT_W)) {
      ensureSpace(lineHeight)
      y -= lineHeight
      if (line !== '') ops.push(textOp(LEFT, y, line, size, bold, gray))
    }
    if (opts.gapAfter) y -= opts.gapAfter
  }

  // Cover block.
  addLines(input.leagueName, { size: 21, bold: true, lineHeight: 26, gray: 0.06 })
  addLines(`${input.title} - ${input.code}`, { size: 15, bold: true, lineHeight: 20, gray: 0.06 })
  if (input.tagline) addLines(`${input.tagline}${input.version ? `   |   Version ${input.version}` : ''}`, { size: 10, lineHeight: 14, gray: 0.4, gapAfter: 6 })

  if (input.intro) {
    addLines('Purpose, review and endorsement', { size: 12.5, bold: true, lineHeight: 18, gray: 0.06 })
    addLines(input.intro, { size: 10, lineHeight: 14, gapAfter: 8 })
  }
  if (input.note) {
    addLines(input.note, { size: 10, lineHeight: 14, gray: 0.25, gapAfter: 8 })
  }
  for (const section of input.extraSections ?? []) {
    addLines(section.heading, { size: 12, bold: true, lineHeight: 17, gray: 0.06 })
    addLines(section.body, { size: 10, lineHeight: 14, gapAfter: 8 })
  }

  for (const article of input.articles) {
    ensureSpace(60)
    addLines(`Article ${article.article_number} - ${article.title}`, { size: 12.5, bold: true, lineHeight: 18, gray: 0.06 })
    if (article.category) addLines(String(article.category), { size: 9, lineHeight: 13, gray: 0.5, gapAfter: 2 })
    addLines(article.body, { size: 10, lineHeight: 14, gapAfter: 10 })
  }

  // A document with no articles still gets one page with its cover text.
  if (ops.length === 0) {
    ensureSpace(1)
  }
  closePage()

  // Assemble PDF objects.
  const pageCount = pages.length
  const firstPageObj = 5
  const kids = pages.map((_, i) => `${firstPageObj + i * 2} 0 R`).join(' ')
  const objects: string[] = []
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[2] = `<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>`
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'
  pages.forEach((pageOps, i) => {
    const pageObj = firstPageObj + i * 2
    const contentObj = pageObj + 1
    const content = pageOps.join('')
    objects[pageObj] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObj} 0 R >>`
    objects[contentObj] = `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}endstream`
  })

  const chunks: Buffer[] = []
  let length = 0
  const push = (value: string | Buffer) => {
    const buf = typeof value === 'string' ? Buffer.from(value, 'latin1') : value
    chunks.push(buf)
    length += buf.length
  }
  push('%PDF-1.4\n')
  const offsets: number[] = []
  for (let i = 1; i < objects.length; i++) {
    offsets[i] = length
    push(`${i} 0 obj\n${objects[i]}\nendobj\n`)
  }
  const xrefAt = length
  const count = objects.length
  let xref = `xref\n0 ${count}\n0000000000 65535 f \n`
  for (let i = 1; i < count; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  push(xref)
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`)
  return new Uint8Array(Buffer.concat(chunks))
}

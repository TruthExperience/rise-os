// src/app/api/league/[id]/rules/pdf/route.ts
// GET /api/league/[id]/rules/pdf?code=SPORT
//
// Serves one governance packet document as a PDF built from the rule articles
// saved for that document. This lets a packet slot open without a PDF file in
// storage. The articles are copied from the league's rulebook import.

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { buildRulebookPdf, type RulebookPdfArticle, type RulebookPdfExtraSection } from '@/lib/rulebookPdf'

export const dynamic = 'force-dynamic'

const CONST_INTRO = `Rush Racing Official Rule Book SEASON 12

This document will outline the rules & expectations all members of Rush Racing are required to adhere to. It will explain both off and on track standards, outline the stewarding process & provide drivers / team principals a reference point for rules. Further to this if you dont understand any of this Rulebook then reach out to a member of the Moderation Team or the Head Steward direct and they will help with any questions you have.

This document has been reviewed by the league owner, Moderators & Head Steward. The contents are endorsed by these people.

Roles - Please refer to Discord thread Points of contact.

Note: Any incident reported that involves any member of the stewarding team will exclude that person from any involvement beyond that of a normal reporting driver.

This document is searchable for any specific word.`

const BYLAW_NOTE =
  'No separate bylaw or amendment procedure is set out in the Season 12 Rule Book. The Rule Book text below covers who endorses this Rule Book and who may override standard rules or procedures.'

function pitboss() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { db: { schema: 'pitboss' }, global: { fetch: (url, options = {}) => fetch(url, { ...options, cache: 'no-store' }) } },
  )
}

function riseOs() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { db: { schema: 'rise_os' }, global: { fetch: (url, options = {}) => fetch(url, { ...options, cache: 'no-store' }) } },
  )
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const code = (req.nextUrl.searchParams.get('code') ?? '').trim().toUpperCase()
  if (!/^[A-Z0-9]{2,12}$/.test(code)) {
    return NextResponse.json({ error: 'A document code is required' }, { status: 400 })
  }

  const pb = pitboss()
  const { data: book, error: bookError } = await pb
    .from('rule_books')
    .select('id, title, document_code, tagline, version, document_filename')
    .eq('league_id', params.id)
    .eq('document_code', code)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (bookError) return NextResponse.json({ error: bookError.message }, { status: 500 })
  if (!book) return NextResponse.json({ error: 'Document not found' }, { status: 404 })

  const [{ data: articles, error: articlesError }, { data: league }] = await Promise.all([
    pb
      .from('rule_articles')
      .select('article_number, title, category, body')
      .eq('league_id', params.id)
      .eq('rule_book_id', book.id)
      .eq('active', true)
      .order('sort_order', { ascending: true }),
    riseOs().from('leagues').select('name, slug').eq('id', params.id).maybeSingle(),
  ])

  if (articlesError) return NextResponse.json({ error: articlesError.message }, { status: 500 })

  // The imported Season 12 rulebook belongs to Rush Racing. Its front matter
  // and bylaw note only apply to that league; other leagues use their own
  // saved articles as-is.
  const isRushRacing = league?.slug === 'rush-racing'

  const extraSections: RulebookPdfExtraSection[] = []
  if (isRushRacing && code === 'BYLAW') {
    extraSections.push({
      heading: 'Review and endorsement (Rule Book introduction)',
      body: 'This document has been reviewed by the league owner, Moderators & Head Steward. The contents are endorsed by these people.',
    })
    const { data: generalRules } = await pb
      .from('rule_articles')
      .select('body')
      .eq('league_id', params.id)
      .eq('article_number', '1')
      .eq('active', true)
      .limit(1)
      .maybeSingle()
    const match = (generalRules?.body ?? '').match(/1\.3a\s[\s\S]*?(?=\n?\s*1\.4\b)/)
    if (match) {
      extraSections.push({
        heading: 'Rule 1.3a - Override of standard rules or procedures',
        body: match[0].trim(),
      })
    }
  }

  const bytes = buildRulebookPdf({
    leagueName: league?.name ?? 'League',
    title: book.title,
    code: book.document_code,
    tagline: book.tagline,
    version: book.version,
    intro: isRushRacing && code === 'CONST' ? CONST_INTRO : null,
    note: isRushRacing && code === 'BYLAW' ? BYLAW_NOTE : null,
    extraSections,
    articles: (articles ?? []) as RulebookPdfArticle[],
  })

  const filename = `${book.document_code}-${book.version ?? 'S12'}.pdf`
  return new NextResponse(bytes as unknown as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  })
}

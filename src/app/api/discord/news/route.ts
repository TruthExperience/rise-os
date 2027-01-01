// POST /api/discord/news
//
// The league news webhook. The bot posts the item to the league's news channel
// (rise_os.leagues.discord_news_channel_id) under the league's bot name.
//
// Auth: the league's webhook token, as
//   Authorization: Bearer <token>
//   X-Webhook-Token: <token>
//   or ?token=<token>
// The setup dashboard shows the full URL with the token.
//
// Body (JSON):
//   { "title": "Optional title",
//     "message": "The news text",   // or "content"
//     "url": "https://...",         // optional link on the title
//     "image_url": "https://...",   // optional image
//     "source": "Optional source",
//     "division": "T2" }           // optional: post to that division's news channel
//
// curl example:
//   curl -X POST https://<domain>/api/discord/news \
//     -H "Authorization: Bearer <token>" \
//     -H "Content-Type: application/json" \
//     -d '{"title":"Trading news","message":"Driver X joins Team Y for next season."}'

import { NextRequest, NextResponse } from "next/server";
import { isNewsWebhookToken } from "@/lib/discord/news-tools";
import { postLeagueNews } from "@/lib/discord/news";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

export async function POST(req: NextRequest) {
  const auth = req.headers.get("authorization") ?? "";
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  const token = (
    bearer ||
    req.headers.get("x-webhook-token") ||
    req.nextUrl.searchParams.get("token") ||
    ""
  ).trim();

  if (!isNewsWebhookToken(token)) {
    return NextResponse.json(
      { ok: false, error: "Missing or invalid news webhook token" },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const result = await postLeagueNews(token, {
    title: body.title,
    content: body.content,
    message: body.message,
    body: body.body,
    url: body.url,
    image_url: body.image_url,
    imageUrl: body.imageUrl,
    source: body.source,
    division: body.division,
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    leagueId: result.leagueId,
    leagueName: result.leagueName,
    channelId: result.channelId,
    messageId: result.messageId,
  });
}

export async function GET() {
  return NextResponse.json(
    {
      ok: false,
      error: "Use POST with a JSON body and a valid news webhook token",
    },
    { status: 405 }
  );
}

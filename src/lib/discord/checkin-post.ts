// FILE: src/lib/discord/checkin-post.ts
//
// Posting the attendance card as a plain image attachment.
//
// Discord draws every embed inside a box (rounded container with a coloured
// bar), and embed.image put the card inside that box. The card is now fetched
// from the signed card route and uploaded as a file, with the hint text and
// links as the message content, so the card is just an image in the channel.
//
// The PNG is fetched over HTTP from our own card route: that route already
// reads the round, the roster and every logo, so this keeps one source for the
// picture and leaves the rendering where it was.

export const CARD_FILENAME = "checkin.png";

/** Downloads the rendered card. Null means "post the text card instead". */
export async function fetchCardPng(
  cardUrl: string | null | undefined
): Promise<Buffer | null> {
  if (!cardUrl) return null;
  try {
    const res = await fetch(cardUrl, { cache: "no-store" });
    if (!res.ok) {
      console.error("[checkin] card fetch failed:", res.status);
      return null;
    }
    return Buffer.from(await res.arrayBuffer());
  } catch (err) {
    console.error("[checkin] card fetch threw:", err);
    return null;
  }
}

/**
 * Multipart body for a POST or PATCH: the card image plus the buttons, with no
 * embed. `embeds: []` is sent on an edit too, so a message that used to carry
 * the boxed embed loses it.
 */
export function checkinForm(args: {
  png: Buffer;
  content: string;
  components: unknown[];
  allowedMentions?: Record<string, unknown>;
  /** Optional embed kept next to the image (the text card, when used). */
  embed?: unknown;
}): FormData {
  const form = new FormData();
  form.set(
    "payload_json",
    JSON.stringify({
      content: args.content,
      components: args.components,
      embeds: args.embed ? [args.embed] : [],
      attachments: [{ id: "0", filename: CARD_FILENAME }],
      ...(args.allowedMentions ? { allowed_mentions: args.allowedMentions } : {}),
    })
  );
  form.set(
    "files[0]",
    new Blob([new Uint8Array(args.png)], { type: "image/png" }),
    CARD_FILENAME
  );
  return form;
}

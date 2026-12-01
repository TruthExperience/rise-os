// src/lib/discord/picture.ts
//
// Reading a picture a commissioner attached to a command.
//
// Discord hands a handler the attachment's URL through
// `ctx.resolvedAttachments` (see registry.ts); the reading itself goes through
// the vision gateway `/steward` already uses. One place knows how to fetch a
// screenshot, what a screenshot may be, and how to get JSON back out of a
// model's answer, so the command that reads bowls, the one that records scores
// and the one that adds fixtures only own their prompt and their parser.

import { pbInfer } from "@/lib/pitboss-llm";

const PICTURE_MAX_BYTES = 8 * 1024 * 1024;
const PICTURE_TYPE = /^image\/(png|jpe?g|webp)$/i;
/** Only fetch attachments from Discord's own CDN. */
const PICTURE_FETCH_HOSTS = new Set(["cdn.discordapp.com", "media.discordapp.net"]);

export type PictureResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

/** The attachment as a data URL a vision call can carry, or why it can't be one. */
export async function pictureAsDataUrl(attachment: {
  url: string;
  filename?: string;
  contentType?: string;
}): Promise<PictureResult> {
  let host: string;
  try {
    host = new URL(attachment.url).hostname;
  } catch {
    return { ok: false, error: "Couldn't read that attachment's address." };
  }
  if (!PICTURE_FETCH_HOSTS.has(host)) {
    return { ok: false, error: "Attachments can only be read from Discord." };
  }

  // Discord normally sends a content type; the extension covers a missing one so
  // a perfectly good screenshot isn't rejected over it.
  const declared = (attachment.contentType ?? "").split(";")[0].trim();
  const extension = attachment.filename?.split(".").pop()?.toLowerCase();
  const type = PICTURE_TYPE.test(declared)
    ? declared
    : extension === "png"
      ? "image/png"
      : extension === "jpg" || extension === "jpeg"
        ? "image/jpeg"
        : extension === "webp"
          ? "image/webp"
          : "";
  if (!type) {
    return { ok: false, error: "That file isn't a picture — attach a png, jpg or webp screenshot." };
  }

  let res: Response;
  try {
    res = await fetch(attachment.url);
  } catch {
    return { ok: false, error: "Couldn't download the picture from Discord." };
  }
  if (!res.ok) return { ok: false, error: "Couldn't download the picture from Discord." };

  if (Number(res.headers.get("content-length") ?? 0) > PICTURE_MAX_BYTES) {
    return { ok: false, error: "That picture is over 8 MB — attach a smaller screenshot." };
  }
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.byteLength > PICTURE_MAX_BYTES) {
    return { ok: false, error: "That picture is over 8 MB — attach a smaller screenshot." };
  }

  return { ok: true, value: `data:${type};base64,${bytes.toString("base64")}` };
}

/**
 * How many tokens a read's answer may take.
 *
 * The answer is a short JSON object per line, but there are a lot of lines: the
 * bowl week is 37 games, and a picture of a whole season's schedule is several
 * hundred. At 800 the answer ran out mid-object, and a truncated object parses
 * as nothing — which the commands report as "the picture didn't say", the one
 * thing it did do. This is a ceiling, not a target: a short answer still stops
 * when it's done, so the only cost is room for the long ones.
 */
export const PICTURE_MAX_TOKENS = 4000;

/** The finish reasons a provider gives when the token cap ended the answer. */
const CUT_OFF_FINISH_REASONS = new Set(["length", "max_tokens"]);

export interface PictureReadOptions {
  /** Token ceiling for the answer. The default suits a week, not a season. */
  maxTokens?: number;
  /**
   * What the commissioner should do about it. The reader doesn't know which
   * command is asking, and "run `/week scores week:…`" is useless advice from
   * the schedule reader, so the caller says what its own smaller step is.
   */
  cutOffHint: string;
}

/** The model's answer about the picture, or the reason there isn't one. */
export async function readPicture(
  prompt: string,
  image: string,
  options: PictureReadOptions
): Promise<PictureResult> {
  const maxTokens = options.maxTokens ?? PICTURE_MAX_TOKENS;
  try {
    const read = await pbInfer({
      mode: "vision",
      temperature: 0,
      max_tokens: maxTokens,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: image } },
          ],
        },
      ],
    });

    const answer = (read.response ?? "").trim();
    if (answer === "") return { ok: false, error: "The picture came back empty." };

    // A cut-off answer is the one failure that looks like a success: the model
    // stopped mid-object, so the text is there but the JSON isn't, and every
    // parser below would say the picture gave nothing. Say what happened
    // instead — unless what came back still parses, in which case it's complete
    // enough to use whatever the provider reported.
    const cutOff = CUT_OFF_FINISH_REASONS.has(String(read.finish_reason ?? ""));
    if (cutOff && jsonFromAnswer(answer) === null) {
      return {
        ok: false,
        error: `That picture held more than one reading can carry: the answer was cut off at ${maxTokens} tokens before it finished, so nothing was saved. ${options.cutOffHint}`,
      };
    }

    return { ok: true, value: answer };
  } catch (error) {
    console.error("[picture] vision read failed:", error);
    return {
      ok: false,
      error: "Couldn't read the picture — the vision model isn't answering on this deployment.",
    };
  }
}

/**
 * The JSON object in a model's answer.
 *
 * Models wrap it in prose or a code fence often enough that parsing the whole
 * string would throw away half the answers, so the first `{` to the last `}` is
 * what gets parsed. Anything that still isn't JSON comes back as null.
 */
export function jsonFromAnswer(raw: string): unknown {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
}

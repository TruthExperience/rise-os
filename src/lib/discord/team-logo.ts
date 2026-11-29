// Team logos for the Discord check-in (the card board and the team-line emoji).
//
// Two problems made a logo look detached from its team name:
//   - satori cannot decode webp, and every logo on media.formula1.com and
//     Cloudinary is one. Both hosts serve a PNG variant when the path extension
//     is swapped (checked against live F1 and F2 URLs), so ask for that.
//   - those PNGs are squares with transparent padding (Alpine 200x100, Aston
//     Martin 200x46 of visible pixels, Mercedes 150x150), so a logo drawn in a
//     square box only filled part of it. Cloudinary's e_trim crops the padding;
//     hosts that don't take the transform get the plain URL.
//
// The returned w/h are the cropped pixel size, so callers can draw the logo at
// a fixed height with the width its own aspect ratio makes it.

export type TeamLogoImage = { src: string; w: number; h: number };

// Intrinsic pixel size of a PNG, GIF or JPEG, read from its header.
function imageSize(buf: Buffer): { w: number; h: number } | null {
  if (buf.length > 24 && buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf.length > 10 && buf.toString("ascii", 0, 3) === "GIF") {
    return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let o = 2;
    while (o + 9 < buf.length) {
      if (buf[o] !== 0xff) {
        o += 1;
        continue;
      }
      const marker = buf[o + 1];
      const len = buf.readUInt16BE(o + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { w: buf.readUInt16BE(o + 7), h: buf.readUInt16BE(o + 5) };
      }
      o += 2 + len;
    }
  }
  return null;
}

/** Fetch a logo as a data URI with its transparent padding removed. */
export async function fetchTeamLogo(url?: string | null): Promise<TeamLogoImage | null> {
  if (!url || !/^https?:\/\//.test(url)) return null;
  const png = url.replace(/\.webp(\?.*)?$/i, ".png$1");

  // Franchise rows point at the white-on-transparent variant, which was right
  // for the dark card but flat in a message on either theme. The same host
  // serves the full-colour logo at the same path without "white", and that one
  // is preferred; the stored URL is the fallback for hosts without it.
  const colored = /logowhite/i.test(png) ? png.replace(/logowhite/gi, "logo") : null;

  const candidates: string[] = [];
  for (const base of colored ? [colored, png] : [png]) {
    const trimmed = /\/image\/upload\/[^/]*[a-z]_[^/]*\//.test(base)
      ? base.replace(/\/image\/upload\/([^/]+)\//, "/image/upload/$1,e_trim/")
      : null;
    if (trimmed) candidates.push(trimmed);
    candidates.push(base);
  }

  for (const src of candidates) {
    try {
      const res = await fetch(src, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) continue;
      const type = (res.headers.get("content-type") ?? "").split(";")[0];
      if (!/^image\/(png|jpe?g|gif)$/.test(type)) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 1_500_000) continue;
      const size = imageSize(buf);
      if (!size?.w || !size?.h) continue;
      return {
        src: `data:${type};base64,${buf.toString("base64")}`,
        w: size.w,
        h: size.h,
      };
    } catch {
      // try the next URL
    }
  }
  return null;
}

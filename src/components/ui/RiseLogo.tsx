// Rise OS brand mark. One component for every screen so the black rounded
// tile with the white RISE wordmark and the "Rise OS" label look the same
// across the app, public pages and section headers. The tile uses the same
// app icon file as the home screen icon (/icon-192x192.png).
type RiseLogoSize = "xs" | "sm" | "md" | "lg";

const BOX: Record<RiseLogoSize, string> = {
  xs: "h-6 w-6 rounded-[6px]",
  sm: "h-8 w-8 rounded-lg",
  md: "h-10 w-10 rounded-xl",
  lg: "h-16 w-16 rounded-2xl",
};

const WORD: Record<RiseLogoSize, string> = {
  xs: "text-sm",
  sm: "text-base",
  md: "text-xl",
  lg: "text-3xl",
};

export function RiseLogo({
  size = "md",
  stacked = false,
  markOnly = false,
  className = "",
}: {
  size?: RiseLogoSize;
  stacked?: boolean;
  markOnly?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center ${
        stacked ? "flex-col gap-2" : "gap-2.5"
      } ${className}`}
    >
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden bg-black ${BOX[size]}`}
        aria-hidden
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icon-192x192.png"
          alt=""
          className="h-full w-full object-contain"
        />
      </span>
      {!markOnly && (
        <span
          className={`font-black leading-none tracking-tight text-white ${WORD[size]}`}
        >
          Rise <span className="text-rise-red">OS</span>
        </span>
      )}
    </span>
  );
}

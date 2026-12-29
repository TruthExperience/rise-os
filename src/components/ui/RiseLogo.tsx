// Rise OS brand mark. One component for every screen so the red "R" tile and
// the "Rise OS" wordmark look the same across the app, public pages and
// section headers.
type RiseLogoSize = "xs" | "sm" | "md" | "lg";

const BOX: Record<RiseLogoSize, string> = {
  xs: "h-6 w-6 rounded-md text-xs",
  sm: "h-8 w-8 rounded-lg text-base",
  md: "h-10 w-10 rounded-xl text-lg",
  lg: "h-16 w-16 rounded-2xl text-3xl",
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
        className={`flex shrink-0 items-center justify-center bg-rise-red font-black text-white ${BOX[size]}`}
        aria-hidden
      >
        R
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
